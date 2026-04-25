import { Injectable, BadRequestException, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { AiService } from '../ai/ai.service';

@Injectable()
export class MockTestService {
  private readonly logger = new Logger(MockTestService.name);

  private readonly generationTracker = new Map<
    string,
    { generated: number; cap: number; expiresAt: number }
  >();

  constructor(
    private prisma: PrismaService,
    private aiService: AiService,
  ) {}

  private getCapByDuration(durationMinutes: number): number {
    if (durationMinutes <= 10) return 30;
    if (durationMinutes <= 20) return 60;
    if (durationMinutes <= 30) return 90;
    return 120;
  }

  private getOrCreateAttemptTracker(userId: string, durationMinutes: number) {
    const now = Date.now();
    const existing = this.generationTracker.get(userId);

    if (existing && existing.expiresAt > now) {
      return existing;
    }

    const cap = this.getCapByDuration(durationMinutes);
    // Auto-expire active attempt buffer slightly after selected duration
    const expiresAt = now + (durationMinutes + 5) * 60 * 1000;
    const created = { generated: 0, cap, expiresAt };
    this.generationTracker.set(userId, created);
    return created;
  }

  async generateTest(
    userId: string,
    topic?: string,
    difficulty?: string,
    count?: number,
    durationMinutes?: number,
    metadata?: {
      className?: string;
      board?: string;
      subject?: string;
      chapters?: string;
    },
  ) {
    // Fetch user profiling data
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    console.log(
      `[MockTest] generateTest request for user ${userId}. Credits: ${user?.credits}`,
    );

    if (!user) {
      throw new BadRequestException(
        'User profile not found. Please complete setup.',
      );
    }

    // Check for credits (Cost per test: 7 credits)
    const testCost = 7;
    if (user.credits < testCost) {
      this.logger.warn(`[MockTest] User ${userId} has insufficient credits: ${user.credits} < ${testCost}`);
      return {
        success: false,
        message: 'Insufficient Credits. You need at least 7 credits to generate a test.',
        code: 'INSUFFICIENT_CREDITS',
        required: testCost,
        current: user.credits,
      };
    }

    // Determine the subject/topic
    const finalSubject = metadata?.subject || topic || user['targetExam'] || 'General Intelligence';
    const testTitle = metadata?.chapters 
      ? `Assessment: ${metadata.chapters.split(',')[0]}...` 
      : `Diagnostic: ${finalSubject}`;

    // Create a NEW MockTest entry for this specific attempt to avoid ID collisions and category confusion
    const diagnosticTest = await this.prisma.mockTest.create({
      data: {
        title: testTitle,
        category: 'AI Diagnostic',
        description: `Assessment for ${finalSubject} | ${metadata?.className || 'General'} | ${metadata?.board || 'Standard'}`,
      },
    });

    const userContext = `Class: ${metadata?.className || user.currentClass || 'N/A'}, Board: ${metadata?.board || 'Standard'}, Subject: ${finalSubject}, Chapters: ${metadata?.chapters || 'All'}`;

    // Generate questions using AI (bounded per request to control latency/cost)
    const requestedCount = Number.isFinite(count)
      ? Math.min(Math.max(Math.floor(count as number), 1), 20)
      : 5;
    const selectedDuration = Number.isFinite(durationMinutes)
      ? Math.min(Math.max(Math.floor(durationMinutes as number), 5), 60)
      : 10;
    
    // We remove the session-based tracker for now to allow multiple generations if needed, 
    // or we can keep it but it should be per-testId.
    const actualCount = requestedCount;

    // Generate questions using AI
    let generatedQuestions: any[] = [];
    try {
      const aiTopic = metadata?.subject 
        ? `${metadata.subject}${metadata.chapters ? `: ${metadata.chapters}` : ''}`
        : (topic || user['targetExam'] || 'General Intelligence');

      // Load relevant syllabus data if competitive
      let contextualSyllabus = '';
      if (metadata?.className === 'NEET 2026') {
        try {
          const fs = require('fs');
          const path = require('path');
          const possiblePaths = [
            path.join(process.cwd(), 'constants/syllabus.json'),
            path.join(process.cwd(), 'frontend/constants/syllabus.json'),
            path.join(process.cwd(), '../frontend/constants/syllabus.json'),
          ];
          const syllabusPath = possiblePaths.find(p => fs.existsSync(p));
          if (syllabusPath) {
            const fullSyllabus = JSON.parse(fs.readFileSync(syllabusPath, 'utf8'));
            const subjectData = metadata.subject === 'Physics' ? fullSyllabus.Physics :
                               metadata.subject === 'Biology' ? fullSyllabus.Biology :
                               fullSyllabus.Chemistry?.[metadata.subject || ''] || fullSyllabus.Chemistry;
            
            // Filter only selected chapters to save tokens
            const selectedChapters = metadata.chapters?.split(',').map(c => c.trim()) || [];
            const filteredData: Record<string, any> = {};
            selectedChapters.forEach(chapter => {
              if (subjectData && subjectData[chapter]) {
                filteredData[chapter] = subjectData[chapter];
              }
            });
            
            contextualSyllabus = `EXAM: NEET 2026 | SYLLABUS: ${JSON.stringify(filteredData)}`;
          }
        } catch (err) {
          console.error('[MockTest] Error loading syllabus for context:', err);
        }
      }

      console.log(`[MockTest] Starting AI question generation for topic: ${aiTopic}...`);
      const aiResponse = await this.aiService.generateMockTest(
        aiTopic,
        difficulty || 'Medium',
        actualCount,
        contextualSyllabus || userContext,
      );
      
      // Ensure response is an array
      if (Array.isArray(aiResponse)) {
        generatedQuestions = aiResponse;
      } else if (aiResponse && typeof aiResponse === 'object') {
        // Handle case where response is wrapped in an object
        const responseObj = aiResponse as any;
        if (Array.isArray(responseObj.questions)) {
          generatedQuestions = responseObj.questions;
        } else if (Array.isArray(responseObj.items)) {
          generatedQuestions = responseObj.items;
        } else if (Array.isArray(responseObj.data)) {
          generatedQuestions = responseObj.data;
        } else {
          console.warn('[MockTest] AI response is not array-like:', aiResponse);
          generatedQuestions = [];
        }
      } else {
        console.warn('[MockTest] Unexpected AI response type:', typeof aiResponse);
        generatedQuestions = [];
      }
      
      console.log(
        `[MockTest] ✓ AI generated ${generatedQuestions.length} questions`,
      );
    } catch (err) {
      this.logger.error(`[MockTest] AI Generation Error for user ${userId}:`, err);
      return {
        success: false,
        message: `AI Generation Failed: ${err.message || 'Unknown error'}. Please try again later.`,
      };
    }

    // If AI fails, log warning
    if (!Array.isArray(generatedQuestions) || generatedQuestions.length === 0) {
      console.warn(
        '[MockTest] No questions generated from AI, check API key and connection',
      );
      generatedQuestions = []; // Ensure it's an empty array
    }

    // Save questions to DB
    const savedQuestions: any[] = [];
    for (const q of generatedQuestions) {
      const savedQ = await this.prisma.question.create({
        data: {
          testId: diagnosticTest.id,
          text: q.text,
          type: 'MCQ',
          options: q.options,
          correctAnswer: q.options[q.correctOption],
          explanation: q.explanation,
          topic: q.topic || topic || 'General',
          difficulty: q.difficulty || (difficulty || 'MEDIUM').toUpperCase(),
        },
      });
      savedQuestions.push(savedQ);
    }

    console.log(
      `[MockTest] Saved ${savedQuestions.length} questions to database`,
    );

    // Deduct credits (Cost per test: 7 credits)
    await this.prisma.user.update({
      where: { id: userId },
      data: { credits: { decrement: 7 } },
    });

    return {
      success: true,
      testId: diagnosticTest.id,
      questions: savedQuestions.map((q) => ({
        id: q.id,
        question: q.text,
        options: q.options,
        // Do not send correctAnswer to client
      })),
    };
  }

  async submitTest(
    userId: string,
    testId: string,
    answers: { questionId: string; userAnswer: string; timeTaken: number }[],
  ) {
    // Close active generation window after submission.
    this.generationTracker.delete(userId);

    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    const test = await this.prisma.mockTest.findUnique({
      where: { id: testId },
    });

    if (!test) throw new BadRequestException('Test not found');

    // Calculate Score & Per-Question Details
    let score = 0;
    const totalQuestions = answers.length;
    const details: any[] = [];

    for (const ans of answers) {
      const question = await this.prisma.question.findUnique({
        where: { id: ans.questionId },
      });
      if (!question) continue;

      const isCorrect = question.correctAnswer === ans.userAnswer;
      if (isCorrect) score++;

      details.push({
        question,
        userAnswer: ans.userAnswer,
        isCorrect,
        timeTaken: ans.timeTaken ?? 0,
      });
    }

    const finalScore = totalQuestions > 0 ? (score / totalQuestions) * 100 : 0;

    // Fetch available courses (limit context window)
    const courses = await this.prisma.course.findMany({
      select: { id: true, title: true },
      take: 20,
    });
    const courseTitles = courses.map((c) => c.title);

    // ── Unified DiagnosticPipeline: analysis + recommendation in ONE AI call ──
    const diagnosisResult = await this.aiService.runDiagnosticPipeline(
      {
        testTitle: test.title,
        score: Math.round(finalScore),
        total: 100,
        questionDetails: details.map((d) => ({
          question: d.question.text ?? '',
          topic: d.question.topic ?? 'General',
          isCorrect: d.isCorrect,
          timeTaken: d.timeTaken,
        })),
      },
      courseTitles,
    );

    // Match the suggested course title to a DB record for the FK
    const matchedCourse = courses.find(
      (c) => c.title === diagnosisResult.suggestedCourse,
    );

    // Persist result
    const savedResult = await this.prisma.testResult.create({
      data: {
        userId,
        testId,
        score: Math.round(finalScore),
        total: 100,
        analysis: diagnosisResult.recommendation,
        suggestedCourseId: matchedCourse?.id,
        metadata: {
          summary: diagnosisResult.summary,
          weakAreas: diagnosisResult.weakAreas,
          strongAreas: diagnosisResult.strongAreas,
          learningStyle: diagnosisResult.learningStyle,
          suggestedCourse: diagnosisResult.suggestedCourse,
          courseReason: diagnosisResult.courseReason,
          operationalInsights: diagnosisResult.operationalInsights,
        },
        details: {
          create: details.map((d) => ({
            questionId: d.question.id,
            userAnswer: d.userAnswer,
            isCorrect: d.isCorrect,
            timeTaken: d.timeTaken,
          })),
        },
      },
    });

    // Update Topic Mastery
    for (const d of details) {
      if (d.question.topic) {
        const change = d.isCorrect ? 10 : -2;
        await this.prisma.userTopicMastery.upsert({
          where: { userId_topic: { userId, topic: d.question.topic } },
          update: {
            masteryLevel: { increment: change },
            questionsAttempted: { increment: 1 },
            correctAttempts: { increment: d.isCorrect ? 1 : 0 },
            lastUpdated: new Date(),
          },
          create: {
            userId,
            topic: d.question.topic,
            masteryLevel: d.isCorrect ? 50 : 20,
            questionsAttempted: 1,
            correctAttempts: d.isCorrect ? 1 : 0,
          },
        });
      }
    }

    return {
      ...savedResult,
      analysis: diagnosisResult,
    };
  }

  async getUserHistory(userId: string) {
    const results = await (this.prisma.testResult as any).findMany({
      where: { userId },
      include: {
        test: true,
        suggestedCourse: true,
        details: {
          include: { question: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    // Enrich with metadata analysis
    return results.map((result) => ({
      ...result,
      analysisData: result.metadata,
    }));
  }

  async getResultById(resultId: string) {
    const result = await (this.prisma.testResult as any).findUnique({
      where: { id: resultId },
      include: {
        test: true,
        suggestedCourse: true,
        details: {
          include: { question: true },
        },
      },
    });

    if (!result) throw new BadRequestException('Result not found');

    return {
      ...result,
      analysisData: result.metadata,
    };
  }

  async getAllResults() {
    return (this.prisma.testResult as any).findMany({
      include: {
        user: true,
        test: true,
        suggestedCourse: true,
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async updateRecommendation(
    resultId: string,
    data: { status: string; courseId?: string; adminNote?: string },
  ) {
    return (this.prisma.testResult as any).update({
      where: { id: resultId },
      data: {
        recommendationStatus: data.status,
        suggestedCourseId: data.courseId,
        adminNote: data.adminNote,
      },
    });
  }

  async getTestAnalytics() {
    // Overall test statistics
    const totalTests = await this.prisma.testResult.count();
    const avgScore = await this.prisma.testResult.aggregate({
      _avg: { score: true },
    });

    // Topic mastery analysis
    const topicMastery = await this.prisma.userTopicMastery.findMany({
      select: {
        topic: true,
        masteryLevel: true,
        questionsAttempted: true,
        correctAttempts: true,
      },
    });

    // Group topics and calculate stats
    const topicStats: Record<string, any> = {};
    topicMastery.forEach((tm) => {
      if (!topicStats[tm.topic]) {
        topicStats[tm.topic] = {
          topic: tm.topic,
          avgMastery: 0,
          totalAttempts: 0,
          totalCorrect: 0,
          successRate: 0,
          studentsCount: 0,
        };
      }
      topicStats[tm.topic].avgMastery += tm.masteryLevel;
      topicStats[tm.topic].totalAttempts += tm.questionsAttempted;
      topicStats[tm.topic].totalCorrect += tm.correctAttempts;
      topicStats[tm.topic].studentsCount += 1;
    });

    const topicAnalytics = Object.values(topicStats)
      .map((stat: any) => ({
        topic: stat.topic,
        avgMastery: Math.round(stat.avgMastery / stat.studentsCount),
        successRate:
          stat.totalAttempts > 0
            ? Math.round((stat.totalCorrect / stat.totalAttempts) * 100)
            : 0,
        studentsAttempted: stat.studentsCount,
        totalQuestions: stat.totalAttempts,
      }))
      .sort((a: any, b: any) => a.avgMastery - b.avgMastery);

    // Test results by difficulty
    const testResults = await this.prisma.testResult.findMany({
      select: {
        score: true,
        total: true,
        createdAt: true,
      },
    });

    const scoreDistribution: Record<string, number> = {
      'Excellent (80-100)': 0,
      'Good (60-79)': 0,
      'Average (40-59)': 0,
      'Poor (0-39)': 0,
    };

    testResults.forEach((result) => {
      const percentage = (result.score / result.total) * 100;
      if (percentage >= 80) scoreDistribution['Excellent (80-100)']++;
      else if (percentage >= 60) scoreDistribution['Good (60-79)']++;
      else if (percentage >= 40) scoreDistribution['Average (40-59)']++;
      else scoreDistribution['Poor (0-39)']++;
    });

    // User performance insights
    const userStats = await this.prisma.user.findMany({
      select: {
        id: true,
        name: true,
        email: true,
        testResults: { select: { score: true, total: true, createdAt: true } },
      },
    });

    const topPerformers = userStats
      .map((user) => ({
        name: user.name || user.email || 'Unknown',
        email: user.email,
        testsAttempted: user.testResults.length,
        averageScore:
          user.testResults.length > 0
            ? Math.round(
                user.testResults.reduce(
                  (sum, t) => sum + (t.score / t.total) * 100,
                  0,
                ) / user.testResults.length,
              )
            : 0,
      }))
      .filter((u) => u.testsAttempted > 0)
      .sort((a, b) => b.averageScore - a.averageScore)
      .slice(0, 10);

    return {
      summary: {
        totalTestsTaken: totalTests,
        averageScore: Math.round(avgScore._avg.score || 0),
        totalTopics: Object.keys(topicStats).length,
        totalStudentsTested: userStats.filter((u) => u.testResults.length > 0)
          .length,
      },
      scoreDistribution: Object.entries(scoreDistribution).map(
        ([name, value]) => ({ name, value }),
      ),
      topicAnalytics: topicAnalytics,
      topPerformers: topPerformers,
    };
  }

  async getQuestionEffectiveness() {
    // Fetch all questions with their attempt data
    const questions = await this.prisma.question.findMany({
      select: {
        id: true,
        text: true,
        topic: true,
        difficulty: true,
        resultDetails: {
          select: {
            isCorrect: true,
            userAnswer: true,
            result: {
              select: {
                score: true,
                total: true,
              },
            },
          },
        },
      },
    });

    // Calculate effectiveness metrics for each question
    const questionMetrics = questions.map((question) => {
      const attempts = question.resultDetails;
      const totalAttempts = attempts.length;
      const correctAttempts = attempts.filter((a) => a.isCorrect).length;
      const incorrectAttempts = totalAttempts - correctAttempts;

      // Success rate (percentage of students who answered correctly)
      const successRate =
        totalAttempts > 0 ? (correctAttempts / totalAttempts) * 100 : 0;

      // Discrimination index (correlation between question performance and test performance)
      let discriminationIndex = 0;
      if (attempts.length > 0) {
        const avgScoreWhenCorrect =
          attempts
            .filter((a) => a.isCorrect)
            .reduce(
              (sum, a) => sum + (a.result.score / a.result.total) * 100,
              0,
            ) / (correctAttempts || 1);

        const avgScoreWhenIncorrect =
          attempts
            .filter((a) => !a.isCorrect)
            .reduce(
              (sum, a) => sum + (a.result.score / a.result.total) * 100,
              0,
            ) / (incorrectAttempts || 1);

        discriminationIndex = avgScoreWhenCorrect - avgScoreWhenIncorrect;
      }

      // Difficulty rating based on success rate
      let difficultyRating = 'Easy';
      if (successRate >= 80) difficultyRating = 'Easy';
      else if (successRate >= 60) difficultyRating = 'Medium';
      else if (successRate >= 40) difficultyRating = 'Hard';
      else difficultyRating = 'Very Hard';

      return {
        id: question.id,
        text: question.text,
        topic: question.topic,
        difficulty: question.difficulty,
        totalAttempts,
        correctAttempts,
        incorrectAttempts,
        successRate: Math.round(successRate * 100) / 100,
        discriminationIndex: Math.round(discriminationIndex * 100) / 100,
        difficultyRating,
        effectiveness:
          discriminationIndex >= 0.3
            ? 'Good'
            : discriminationIndex >= 0
              ? 'Fair'
              : 'Poor',
      };
    });

    // Summary statistics
    const totalQuestions = questionMetrics.length;
    const avgSuccessRate =
      totalQuestions > 0
        ? questionMetrics.reduce((sum, q) => sum + q.successRate, 0) /
          totalQuestions
        : 0;

    // Topics with average difficulty
    const topicDifficulty = questionMetrics
      .reduce(
        (
          acc: Array<{
            topic: string | null;
            questions: number;
            avgSuccessRate: number;
            avgDiscrimination: number;
          }>,
          q,
        ) => {
          const existing = acc.find((t) => t.topic === q.topic);
          if (existing) {
            existing.questions++;
            existing.avgSuccessRate += q.successRate;
            existing.avgDiscrimination += q.discriminationIndex;
          } else {
            acc.push({
              topic: q.topic,
              questions: 1,
              avgSuccessRate: q.successRate,
              avgDiscrimination: q.discriminationIndex,
            });
          }
          return acc;
        },
        [],
      )
      .map((t) => ({
        topic: t.topic,
        totalQuestions: t.questions,
        avgSuccessRate:
          Math.round((t.avgSuccessRate / t.questions) * 100) / 100,
        avgDiscrimination:
          Math.round((t.avgDiscrimination / t.questions) * 100) / 100,
      }));

    // Most difficult and easiest questions
    const difficultQuestions = questionMetrics
      .sort((a, b) => a.successRate - b.successRate)
      .slice(0, 10);

    const easyQuestions = questionMetrics
      .sort((a, b) => b.successRate - a.successRate)
      .slice(0, 10);

    // Questions with poor discrimination (not differentiating between high and low performers)
    const poorDiscriminationQuestions = questionMetrics
      .filter((q) => q.discriminationIndex < 0)
      .sort((a, b) => a.discriminationIndex - b.discriminationIndex)
      .slice(0, 10);

    return {
      summary: {
        totalQuestions,
        avgSuccessRate: Math.round(avgSuccessRate * 100) / 100,
        totalAttempts: questionMetrics.reduce(
          (sum, q) => sum + q.totalAttempts,
          0,
        ),
        averageDiscrimination:
          Math.round(
            (questionMetrics.reduce(
              (sum, q) => sum + q.discriminationIndex,
              0,
            ) /
              totalQuestions) *
              100,
          ) / 100,
      },
      questionMetrics,
      topicDifficulty,
      difficultQuestions,
      easyQuestions,
      poorDiscriminationQuestions,
    };
  }
  async getUserHolisticAnalysis(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: {
        testResults: {
          include: { test: true },
          orderBy: { createdAt: 'desc' },
          take: 5,
        },
      },
    });

    if (!user || user.testResults.length === 0) {
      throw new BadRequestException(
        'Insufficient test data for holistic analysis',
      );
    }

    const historyData = user.testResults.map((r) => ({
      testTitle: r.test.title,
      score: r.score,
      total: r.total,
      createdAt: r.createdAt,
      weakAreas: (r.metadata as any)?.weakAreas || [],
      strongAreas: (r.metadata as any)?.strongAreas || [],
    }));

    return this.aiService.runHolisticJourneyAnalysis(
      user.name || user.email || 'Unknown User',
      historyData,
    );
  }
}
