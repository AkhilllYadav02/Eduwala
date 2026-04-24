import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../prisma.service';
import { AiConfigService } from '../ai-config/ai-config.service';
import { OpenRouterService } from './openrouter.service';
import { z } from 'zod';

// ─── Zod Schemas ────────────────────────────────────────────────────────────

const QuestionSchema = z.array(
  z.object({
    text: z.string().describe('The question text'),
    options: z.array(z.string()).describe('Exactly 4 answer options'),
    correctOption: z
      .number()
      .int()
      .min(0)
      .max(3)
      .describe('Index of the correct option (0-3)'),
    explanation: z.string().describe('Explanation for the correct answer'),
    topic: z.string().describe('Sub-topic or concept being tested'),
  }),
);

const DiagnosticSchema = z.object({
  summary: z.string().describe('Overall performance summary in 2-3 sentences'),
  weakAreas: z.array(z.string()).describe('Topics where the student struggled'),
  strongAreas: z
    .array(z.string())
    .describe('Topics where the student excelled'),
  learningStyle: z
    .string()
    .describe(
      'Inferred learning style (e.g. Visual, Conceptual, Practice-based)',
    ),
  recommendation: z
    .string()
    .describe('Specific, actionable advice to improve next'),
  suggestedCourse: z
    .string()
    .describe(
      'Exact title of ONE course from the provided list that best addresses weak areas',
    ),
  operationalInsights: z
    .string()
    .describe(
      'Analysis of test-taking behavior: speed vs accuracy, time management efficiency, and consistency.',
    ),
  courseReason: z
    .string()
    .describe('Why this specific course is the best fit for this student'),
});

const RecommendationSchema = z.object({
  recommendedCourse: z
    .string()
    .describe('Exact name of the recommended course from the provided list'),
  reason: z
    .string()
    .describe('Why this course is a great fit for the user profile'),
});

// ─── Fallback Questions ──────────────────────────────────────────────────────

const FALLBACK_QUESTIONS = [
  {
    text: 'Which of these is the largest planet in our solar system?',
    options: ['Earth', 'Saturn', 'Jupiter', 'Neptune'],
    correctOption: 2,
    explanation:
      'Jupiter is the largest planet, with a mass greater than all other planets combined.',
    topic: 'General Knowledge',
  },
  {
    text: 'What is 15% of 200?',
    options: ['25', '30', '35', '40'],
    correctOption: 1,
    explanation: '15% of 200 = (15/100) × 200 = 30.',
    topic: 'Quantitative Aptitude',
  },
  {
    text: 'Find the odd one out: Apple, Mango, Potato, Banana',
    options: ['Apple', 'Mango', 'Potato', 'Banana'],
    correctOption: 2,
    explanation: 'Potato is a vegetable, while the others are fruits.',
    topic: 'Logical Reasoning',
  },
  {
    text: 'If A is the brother of B and B is the sister of C, how is A related to C?',
    options: ['Brother', 'Sister', 'Cousin', 'Cannot be determined'],
    correctOption: 3,
    explanation:
      "We know A is male (brother of B), but C's gender is unknown, so the exact relationship cannot be determined.",
    topic: 'Verbal Reasoning',
  },
  {
    text: 'A train travels 120 km in 2 hours. What is its speed?',
    options: ['40 km/h', '50 km/h', '60 km/h', '80 km/h'],
    correctOption: 2,
    explanation: 'Speed = Distance / Time = 120 / 2 = 60 km/h.',
    topic: 'Quantitative Aptitude',
  },
];

// ─── Service ─────────────────────────────────────────────────────────────────

@Injectable()
export class AiService {
  private logger = new Logger(AiService.name);

  constructor(
    private configService: ConfigService,
    private aiConfigService: AiConfigService,
    private prisma: PrismaService,
    private openRouter: OpenRouterService,
  ) {}

  // ─── 1. Mock Test Generation ────────────────────────────────────────────────

  /**
   * Generates adaptive mock test questions using OpenRouter SDK.
   * Falls back to pre-built questions if AI fails.
   */
  async generateMockTest(
    topic: string,
    difficulty: string,
    count: number = 5,
    userContext?: string,
  ): Promise<any[]> {
    const isMixed = difficulty?.toLowerCase().includes('mix');
    const difficultyInstruction = isMixed
      ? "Create a balanced mix of EASY, INTERMEDIATE, and HARD questions. For example, if generating 10 questions, provide 3 easy, 4 medium, and 3 hard."
      : `Generate exactly ${difficulty} level questions.`;

    const contextInstruction = userContext
      ? `Tailor these questions for a student with the following profile: ${userContext}. Ensure the difficulty and complexity align with their career goals.`
      : '';

    const isCompetitive = userContext?.includes("JEE") || userContext?.includes("NEET");
    
    let prompt = "";
    if (isCompetitive) {
      const examName = "NEET";
      prompt = `You are a NEET mock test generation engine.

IMPORTANT:
The provided syllabus JSON was extracted from an official NEET syllabus PDF. Even if variable names or labels mention "JEE", you MUST treat all data as NEET syllabus.

Generate a NEET-level mock test with exactly ${count} questions strictly aligned with the provided syllabus JSON.

Input:
* Subject/Category: ${topic}
* Selected Chapters: ${topic}
* Syllabus Context: ${userContext} (Use ONLY provided JSON units/topics)

🎯 QUESTION TYPE STRATEGY (NEET LEVEL):
1. Physics: 70–80% NUMERICAL, 20–30% CONCEPTUAL. Moderate difficulty.
2. Biology: 100% THEORY. NCERT-focused. Use Statement/Assertion-based questions.
3. Physical Chemistry: 60–70% NUMERICAL, 30–40% CONCEPTUAL.
4. Organic Chemistry: 80–90% CONCEPTUAL. Focus on reactions + products.
5. Inorganic Chemistry: 90–100% THEORY. NCERT-based facts + trends.

🔥 CORE RULES:
* Match NEET exam level (avoid JEE-level complexity).
* Be conceptually clear but slightly tricky.
* Each question MUST map to subject, chapter, topic, and subtopic from the JSON.
* Assign "difficulty": "EASY" or "MEDIUM" (Match ${difficulty}).
* Identify correctOption (0-indexed).
* Return ONLY valid JSON.

Output format:
{
  "questions": [
    {
      "text": "Question text",
      "options": ["A", "B", "C", "D"],
      "correctOption": 0,
      "difficulty": "EASY|MEDIUM",
      "explanation": "NCERT-aligned logical breakdown",
      "subject": "${topic}",
      "chapter": "Chapter Name",
      "topic": "Topic Name",
      "subtopic": "Subtopic Name",
      "type": "Numerical|Conceptual|Theory"
    }
  ]
}`;
    } else {
      prompt = `You are an elite academic assessment designer. Generate a high-fidelity mock test with exactly ${count} questions about "${topic}".

${difficultyInstruction}
${contextInstruction}

Strict Requirements:
1. Each question must target deep conceptual understanding, not just rote memorization.
2. Provide exactly 4 options. Options should be plausible distractors.
3. Identify the correctOption as a 0-indexed integer (0-3).
4. Assign a "difficulty" to each question: "EASY", "MEDIUM", or "HARD".
5. Provide a "Neural Explanation": A 2-3 sentence logical breakdown of why the answer is correct and why other options are incorrect.
6. Return ONLY a valid JSON object with a "questions" key containing the array. No conversational text, no markdown blocks.

JSON Schema:
{
  "questions": [
    {
      "text": "The comprehensive question text...",
      "options": ["Option A", "Option B", "Option C", "Option D"],
      "correctOption": 0,
      "difficulty": "EASY|MEDIUM|HARD",
      "explanation": "Neural explanation text...",
      "topic": "The specific sub-concept"
    }
  ]
}`;
    }

    try {
      this.logger.log(
        `[MockTestGen] Generating ${count} ${difficulty} questions on "${topic}"...`,
      );

      const result = await this.openRouter.generateJsonCompletion(prompt, {
        type: 'object',
        properties: {
          questions: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                text: { type: 'string' },
                options: { type: 'array', items: { type: 'string' } },
                correctOption: { type: 'number' },
                difficulty: { type: 'string', enum: ['EASY', 'MEDIUM', 'HARD'] },
                explanation: { type: 'string' },
                subject: { type: 'string' },
                chapter: { type: 'string' },
                topic: { type: 'string' },
                subtopic: { type: 'string' },
                type: { type: 'string' },
              },
            },
          },
        },
      });

      // Robustly extract array from various possible response formats
      let candidateArray: any[] = [];
      if (Array.isArray(result)) {
        candidateArray = result;
        this.logger.debug('[MockTestGen] Result is direct array');
      } else if (result && typeof result === 'object') {
        if (Array.isArray((result as any).questions)) {
          candidateArray = (result as any).questions;
          this.logger.debug('[MockTestGen] Result extracted from .questions');
        } else if (Array.isArray((result as any).items)) {
          candidateArray = (result as any).items;
          this.logger.debug('[MockTestGen] Result extracted from .items');
        } else if (Array.isArray((result as any).data)) {
          candidateArray = (result as any).data;
          this.logger.debug('[MockTestGen] Result extracted from .data');
        } else {
          this.logger.warn('[MockTestGen] Response object has no recognized array property', result);
          candidateArray = [];
        }
      } else {
        this.logger.warn('[MockTestGen] Unexpected result type:', typeof result);
        candidateArray = [];
      }

      const sanitized = candidateArray
        .filter(
          (q: any) =>
            q && typeof q.text === 'string' && Array.isArray(q.options),
        )
        .map((q: any) => {
          const options = (q.options as any[])
            .map((opt) => String(opt))
            .slice(0, 4);
          const paddedOptions = [...options];
          while (paddedOptions.length < 4) {
            paddedOptions.push(
              `Option ${String.fromCharCode(65 + paddedOptions.length)}`,
            );
          }
          const parsedCorrect = Number.isInteger(q.correctOption)
            ? q.correctOption
            : 0;
          const boundedCorrect = Math.min(Math.max(parsedCorrect, 0), 3);

          return {
            text: String(q.text),
            options: paddedOptions,
            correctOption: boundedCorrect,
            explanation: String(q.explanation ?? 'No explanation provided'),
            subject: String(q.subject ?? topic),
            chapter: String(q.chapter ?? 'General'),
            topic: String(q.topic ?? topic),
            subtopic: String(q.subtopic ?? 'General'),
            type: String(q.type ?? 'Conceptual'),
            difficulty: String(q.difficulty ?? 'MEDIUM').toUpperCase(),
          };
        })
        .slice(0, count);

      if (sanitized.length === 0) {
        throw new Error('AI returned no usable questions');
      }

      this.logger.log(`[MockTestGen] Generated ${sanitized.length} questions`);
      return sanitized;
    } catch (error) {
      this.logger.warn(
        `[MockTestGen] AI failed, using fallback questions. Error: ${error.message}`,
      );
      return FALLBACK_QUESTIONS.slice(0, count);
    }
  }

  // 2. Diagnostic Pipeline

  /**
   * Runs a unified diagnostic pipeline: analyzes test performance AND recommends
   * the best course in a single LLM call using OpenRouter.
   */
  async runDiagnosticPipeline(
    testDetails: {
      testTitle: string;
      score: number;
      total: number;
      questionDetails: {
        question: string;
        topic: string;
        isCorrect: boolean;
        timeTaken: number;
      }[];
    },
    availableCourses: string[],
  ): Promise<z.infer<typeof DiagnosticSchema>> {
    const { score, total } = testDetails;
    const percentage = total > 0 ? Math.round((score / total) * 100) : 0;
    const questionBreakdown = testDetails.questionDetails
      .map(
        (d, i) =>
          `Q${i + 1}: "${d.question}" | Topic: ${d.topic} | Correct: ${d.isCorrect} | Time: ${d.timeTaken}s`,
      )
      .join('\n');

    const coursesStr =
      availableCourses.length > 0
        ? availableCourses.join('\n- ')
        : 'General Learning Guidance';

    const prompt = `You are EduWala's expert AI educational analyst. Perform a comprehensive analysis of this student's mock test and recommend the best course for them.

Test: ${testDetails.testTitle}
Score: ${score}/${total} (${percentage}%)

Question-by-Question Breakdown:
${questionBreakdown}

Available Courses to Recommend From:
- ${coursesStr}

Your Analysis Must Include:
1. A concise overall summary (2-3 sentences)
2. Weak areas (topics the student struggles with) - array of strings
3. Strong areas (where they excel) - array of strings
4. Learning style inference based on accuracy and time patterns
5. A specific, personalized recommendation for improvement
6. Select EXACTLY ONE course from the Available Courses list
7. Explain clearly why this course suits this student's weak areas
8. Provide operational insights: Analyze if they rushed through hard questions or spent too much time on easy ones. Compare their speed to their accuracy.

Return ONLY valid JSON with no markdown:
{
  "summary": "string",
  "weakAreas": ["area1", "area2"],
  "strongAreas": ["area1", "area2"],
  "learningStyle": "string",
  "recommendation": "string",
  "suggestedCourse": "exact course name from list",
  "courseReason": "why this course matches weak areas",
  "operationalInsights": "behavior analysis"
}`;

    try {
      this.logger.log(
        `[DiagnosticPipeline] Analyzing test "${testDetails.testTitle}" (score: ${score}/${total})...`,
      );

      const result = await this.openRouter.generateJsonCompletion(prompt, {
        summary: 'string',
        weakAreas: { type: 'array', items: 'string' },
        strongAreas: { type: 'array', items: 'string' },
        learningStyle: 'string',
        recommendation: 'string',
        suggestedCourse: 'string',
        courseReason: 'string',
        operationalInsights: 'string',
      });

      this.logger.log(
        `[DiagnosticPipeline] ✓ Completed. Recommended: "${result.suggestedCourse}"`,
      );
      return result;
    } catch (error) {
      this.logger.error(`[DiagnosticPipeline] Failed: ${error.message}`);

      // Generate intelligent fallback based on actual test performance
      const weakAreas: string[] = [];
      const strongAreas: string[] = [];
      let avgTimePerQuestion = 0;
      let correctCount = 0;

      testDetails.questionDetails.forEach((q) => {
        if (q.isCorrect) correctCount++;
        avgTimePerQuestion += q.timeTaken;
      });

      avgTimePerQuestion /= testDetails.questionDetails.length || 1;

      // Group by topic
      const topicStats: Record<
        string,
        { correct: number; total: number; avgTime: number }
      > = {};
      testDetails.questionDetails.forEach((q) => {
        if (!topicStats[q.topic]) {
          topicStats[q.topic] = { correct: 0, total: 0, avgTime: 0 };
        }
        topicStats[q.topic].correct += q.isCorrect ? 1 : 0;
        topicStats[q.topic].total += 1;
        topicStats[q.topic].avgTime += q.timeTaken;
      });

      // Calculate weak and strong areas
      Object.entries(topicStats).forEach(([topic, stats]) => {
        const accuracy = (stats.correct / stats.total) * 100;
        if (accuracy < 50) {
          weakAreas.push(`${topic} (${Math.round(accuracy)}% accuracy)`);
        } else if (accuracy >= 80) {
          strongAreas.push(`${topic} (${Math.round(accuracy)}% accuracy)`);
        }
      });

      // Infer learning style
      let learningStyle = 'Analytical';
      if (correctCount / testDetails.questionDetails.length > 0.7) {
        learningStyle =
          avgTimePerQuestion < 30
            ? 'Fast Learner - Conceptual'
            : 'Thoughtful - Systematic';
      } else {
        learningStyle =
          avgTimePerQuestion > 60
            ? 'Reflective Learner'
            : 'Practice-Based Learner';
      }

      // Fallback if no weak areas identified
      if (weakAreas.length === 0) {
        const failedTopics = Object.entries(topicStats)
          .filter(([, stats]) => stats.correct < stats.total)
          .map(([topic]) => `${topic}`);
        weakAreas.push(
          ...(failedTopics.length > 0
            ? failedTopics
            : ['General Concept Clarity']),
        );
      }

      if (strongAreas.length === 0) {
        strongAreas.push('Foundation Building');
      }

      return {
        summary: `You scored ${score}/${total} (${percentage}%) on this test. Your performance indicates opportunities for growth, particularly in specific topic areas.`,
        weakAreas:
          weakAreas.length > 0 ? weakAreas : ['Topic areas needing practice'],
        strongAreas:
          strongAreas.length > 0 ? strongAreas : ['Foundational understanding'],
        learningStyle,
        recommendation: `Focus on structured practice in your weaker areas. Review the topics where you scored lower and consider remedial study sessions.`,
        suggestedCourse: availableCourses[0] ?? 'Foundational Course',
        courseReason: `This course will help strengthen your fundamental understanding and fill knowledge gaps identified in your test performance.`,
        operationalInsights: `Average time per question: ${avgTimePerQuestion.toFixed(1)}s. You completed ${correctCount}/${testDetails.questionDetails.length} questions correctly. ${avgTimePerQuestion > 60 ? 'Consider improving your speed while maintaining accuracy.' : 'Good pace maintained.'}`,
      };
    }
  }

  // ─── 3. Course Recommendation ──────────────────────────────────────────────

  /**
   * Recommends a single course based on a user profile string.
   */
  async recommendCourses(
    userProfile: string,
    availableCourses: string[],
  ): Promise<z.infer<typeof RecommendationSchema>> {
    const prompt = `Analyze this student profile and recommend the single best course for them.

Student Profile:
${userProfile}

Available Courses:
- ${availableCourses.join('\n- ')}

Return ONLY valid JSON with no markdown:
{
  "recommendedCourse": "exact course name from the list",
  "reason": "why this course is the best fit"
}`;

    try {
      this.logger.log(
        `[RecommendationChain] Recommending course for profile...`,
      );

      const result = await this.openRouter.generateJsonCompletion(prompt, {
        recommendedCourse: 'string',
        reason: 'string',
      });

      this.logger.log(
        `[RecommendationChain] ✓ Recommended: "${result.recommendedCourse}"`,
      );
      return result;
    } catch (error) {
      this.logger.error(`[RecommendationChain] Failed: ${error.message}`);
      return {
        recommendedCourse: availableCourses[0] ?? 'General Course',
        reason: 'Popular choice for students with a similar profile.',
      };
    }
  }

  // ─── 4. Holistic Journey Analysis ──────────────────────────────────────────

  /**
   * Analyzes multiple test results over time to provide a high-level educational
   * strategy and growth trajectory using OpenRouter.
   */
  async runHolisticJourneyAnalysis(
    userName: string,
    history: {
      testTitle: string;
      score: number;
      total: number;
      createdAt: Date;
      weakAreas: string[];
      strongAreas: string[];
    }[],
  ): Promise<string> {
    const historyStr = history
      .map(
        (h) =>
          `- ${h.createdAt.toLocaleDateString()}: "${h.testTitle}" | Score: ${h.score}/${h.total} | Strong: ${h.strongAreas.join(', ')} | Weak: ${h.weakAreas.join(', ')}`,
      )
      .join('\n');

    const prompt = `You are EduWala's Chief Academic Strategist. Analyze ${userName}'s learning journey based on ${history.length} previous diagnostic tests and provide a long-term growth strategy.

Learning History:
${historyStr}

Your Analysis Strategy:
1. Identify the "Critical Pivot": What is the single biggest hurdle preventing them from moving to the next level?
2. Growth Trajectory: Are they improving, plateauing, or declining in core concepts?
3. Strategic Roadmap: Provide 3 high-level milestones for their next 3 months of study.
4. Motivation Profile: How should an instructor best encourage this student?

Format the response in beautiful Markdown with clear headings and bullet points.`;

    try {
      this.logger.log(
        `[HolisticJourney] Analyzing trajectory for ${userName}...`,
      );
      const response = await this.openRouter.generateCompletion(prompt, {
        temperature: 0.7,
        maxTokens: 2048,
      });
      return response;
    } catch (error) {
      this.logger.error(`[HolisticJourney] Failed: ${error.message}`);
      return 'Unable to synthesize your journey at this time. Keep taking tests to build a clearer profile!';
    }
  }

  // ─── 5. AI Tutor Chat ──────────────────────────────────────────────────────

  /**
   * Conversational AI tutor with persistent session and chat history.
   * Uses OpenRouter for real-time responses.
   */
  async chatWithAi(
    message: string,
    history: { role: 'user' | 'ai'; content: string }[] = [],
    userId?: string,
    sessionId?: string,
    ipAddress?: string,
    userAgent?: string,
  ): Promise<{ response: string; sessionId: string }> {
    // 1. Ensure/Retrieve session
    let session;
    if (sessionId) {
      session = await this.prisma.chatSession.findUnique({
        where: { id: sessionId },
      });
    }

    if (!session) {
      session = await this.prisma.chatSession.create({
        data: {
          userId: userId || null,
          metadata:
            ipAddress || userAgent
              ? {
                  ipAddress: ipAddress || null,
                  userAgent: userAgent || null,
                }
              : undefined,
        },
      });
    } else if (userId && !session.userId) {
      await this.prisma.chatSession.update({
        where: { id: session.id },
        data: { userId },
      });
    } else if (ipAddress || userAgent) {
      const metadata =
        session.metadata && typeof session.metadata === 'object'
          ? (session.metadata as Record<string, unknown>)
          : {};
      const nextMetadata = {
        ...metadata,
        ...(ipAddress ? { ipAddress } : {}),
        ...(userAgent ? { userAgent } : {}),
      };
      await this.prisma.chatSession.update({
        where: { id: session.id },
        data: { metadata: nextMetadata },
      });
    }

    // 2. Save User Message
    await this.prisma.chatMessage.create({
      data: {
        sessionId: session.id,
        role: 'user',
        content: message,
      },
    });

    // Load dynamic config from DB
    const [sysConfig, kbConfig] = await Promise.all([
      this.aiConfigService.findOne('ai_system_instruction'),
      this.aiConfigService.findOne('ai_knowledge_base'),
    ]);

    const systemInstruction =
      sysConfig?.value ??
      "You are EduWala's AI Assistant — a helpful, encouraging, and expert educational tutor. Always answer clearly and concisely.";
    const knowledgeBase = kbConfig?.value ?? '';

    // Build message history for OpenRouter
    const messages: Array<{
      role: 'user' | 'assistant' | 'system';
      content: string;
    }> = [
      {
        role: 'system',
        content: `${systemInstruction}\n\nKnowledge Base:\n${knowledgeBase}`,
      },
    ];

    // Add last 6 turns of history
    const recentHistory = history.slice(-6);
    for (const msg of recentHistory) {
      messages.push({
        role: msg.role === 'user' ? 'user' : 'assistant',
        content: msg.content,
      });
    }

    // Add current user message
    messages.push({
      role: 'user',
      content: message,
    });

    try {
      this.logger.log(
        `[TutorChain] Processing message: "${message.slice(0, 60)}..."`,
      );

      const response = await this.openRouter.chat(messages, {
        temperature: 0.7,
        maxTokens: 2048,
      });

      // 3. Save AI Response
      await this.prisma.chatMessage.create({
        data: {
          sessionId: session.id,
          role: 'ai',
          content: response,
        },
      });

      return { response, sessionId: session.id };
    } catch (error) {
      this.logger.error(`[TutorChain] Failed: ${error.message}`);
      throw error;
    }
  }

  // ─── Admin Methods ────────────────────────────────────────────────────────

  /**
   * List all chat sessions with pagination for the admin panel.
   */
  async listChatSessions(page: number = 1, limit: number = 10) {
    const skip = (page - 1) * limit;
    const [sessions, total] = await Promise.all([
      this.prisma.chatSession.findMany({
        skip,
        take: limit,
        orderBy: { updatedAt: 'desc' },
        include: {
          user: {
            select: {
              name: true,
              email: true,
            },
          },
          _count: {
            select: { messages: true },
          },
        },
      }),
      this.prisma.chatSession.count(),
    ]);

    return {
      sessions,
      total,
      pages: Math.ceil(total / limit),
    };
  }

  /**
   * Get full details of a chat session including all messages.
   */
  async getChatSession(id: string) {
    return this.prisma.chatSession.findUnique({
      where: { id },
      include: {
        user: {
          select: {
            name: true,
            email: true,
          },
        },
        messages: {
          orderBy: { createdAt: 'asc' },
        },
      },
    });
  }

  /**
   * Returns sessions that share the same source IP as the given session.
   */
  async getSessionsBySameIp(sessionId: string, limit: number = 20) {
    const current = await this.prisma.chatSession.findUnique({
      where: { id: sessionId },
      select: { id: true, metadata: true },
    });

    if (!current?.metadata || typeof current.metadata !== 'object') {
      return { ipAddress: null, sessions: [] };
    }

    const ipAddress = (current.metadata as Record<string, unknown>)
      .ipAddress as string | undefined;

    if (!ipAddress) {
      return { ipAddress: null, sessions: [] };
    }

    const sessions = await this.prisma.chatSession.findMany({
      where: {
        id: { not: sessionId },
        metadata: {
          path: ['ipAddress'],
          equals: ipAddress,
        },
      },
      orderBy: { updatedAt: 'desc' },
      take: limit,
      include: {
        user: {
          select: {
            name: true,
            email: true,
          },
        },
        _count: {
          select: { messages: true },
        },
      },
    });

    return { ipAddress, sessions };
  }

  // ─── Legacy Compatibility ──────────────────────────────────────────────────

  /** @deprecated Use runDiagnosticPipeline instead */
  async analyzeTestResults(
    testDetails: any,
    availableCourses: string[] = [],
  ): Promise<any> {
    const details = testDetails.details ?? [];
    return this.runDiagnosticPipeline(
      {
        testTitle: testDetails.test?.title ?? 'Mock Test',
        score: testDetails.score ?? 0,
        total: testDetails.total ?? 100,
        questionDetails: details.map((d: any) => ({
          question: d.question?.text ?? '',
          topic: d.question?.topic ?? 'General',
          isCorrect: d.isCorrect,
          timeTaken: d.timeTaken ?? 0,
        })),
      },
      availableCourses,
    );
  }

  /** Simple completion using OpenRouter */
  async generateCompletion(prompt: string): Promise<string> {
    try {
      return await this.openRouter.generateCompletion(prompt, {
        temperature: 0.7,
        maxTokens: 2048,
      });
    } catch (error) {
      this.logger.error('Error generating completion:', error);
      throw error;
    }
  }
}
