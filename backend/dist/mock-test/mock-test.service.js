"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.MockTestService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma.service");
const ai_service_1 = require("../ai/ai.service");
let MockTestService = class MockTestService {
    prisma;
    aiService;
    generationTracker = new Map();
    constructor(prisma, aiService) {
        this.prisma = prisma;
        this.aiService = aiService;
    }
    getCapByDuration(durationMinutes) {
        if (durationMinutes <= 10)
            return 30;
        if (durationMinutes <= 20)
            return 60;
        if (durationMinutes <= 30)
            return 90;
        return 120;
    }
    getOrCreateAttemptTracker(userId, durationMinutes) {
        const now = Date.now();
        const existing = this.generationTracker.get(userId);
        if (existing && existing.expiresAt > now) {
            return existing;
        }
        const cap = this.getCapByDuration(durationMinutes);
        const expiresAt = now + (durationMinutes + 5) * 60 * 1000;
        const created = { generated: 0, cap, expiresAt };
        this.generationTracker.set(userId, created);
        return created;
    }
    async generateTest(userId, topic, difficulty, count, durationMinutes) {
        const user = await this.prisma.user.findUnique({
            where: { id: userId },
        });
        if (!user) {
            throw new common_1.BadRequestException('User profile not found. Please complete setup.');
        }
        let diagnosticTest = await this.prisma.mockTest.findFirst({
            where: { category: 'AI Diagnostic' },
        });
        if (!diagnosticTest) {
            diagnosticTest = await this.prisma.mockTest.create({
                data: {
                    title: topic ? `Diagnostic: ${topic}` : 'AI Skill Diagnostic',
                    category: 'AI Diagnostic',
                    description: `Assessment for ${topic || 'General Skillset'}`,
                },
            });
        }
        const userContext = `Target: ${user.targetExam || 'N/A'}, Career: ${user.careerGoal || 'N/A'}, Level: ${user.currentClass || 'N/A'}`;
        const requestedCount = Number.isFinite(count)
            ? Math.min(Math.max(Math.floor(count), 1), 20)
            : 5;
        const selectedDuration = Number.isFinite(durationMinutes)
            ? Math.min(Math.max(Math.floor(durationMinutes), 5), 60)
            : 10;
        const tracker = this.getOrCreateAttemptTracker(userId, selectedDuration);
        const remaining = Math.max(tracker.cap - tracker.generated, 0);
        const actualCount = Math.min(requestedCount, remaining);
        if (actualCount <= 0) {
            return {
                testId: diagnosticTest.id,
                questions: [],
                capReached: true,
                cap: tracker.cap,
                generated: tracker.generated,
                remaining: 0,
            };
        }
        let generatedQuestions = [];
        try {
            console.log('[MockTest] Starting AI question generation...');
            generatedQuestions = await this.aiService.generateMockTest(topic || user['targetExam'] || 'General Intelligence', difficulty || 'Medium', actualCount, userContext);
            console.log(`[MockTest] ✓ AI generated ${generatedQuestions.length} questions`);
        }
        catch (e) {
            console.error('[MockTest] ✗ AI Generation error:', e.message);
            console.error('[MockTest] Full error:', e);
            generatedQuestions = [];
        }
        if (generatedQuestions.length === 0) {
            console.warn('[MockTest] No questions generated from AI, check API key and connection');
        }
        const savedQuestions = [];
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
                    difficulty: (difficulty || 'MEDIUM').toUpperCase(),
                },
            });
            savedQuestions.push(savedQ);
        }
        console.log(`[MockTest] Saved ${savedQuestions.length} questions to database`);
        tracker.generated += savedQuestions.length;
        const remainingAfter = Math.max(tracker.cap - tracker.generated, 0);
        return {
            testId: diagnosticTest.id,
            questions: savedQuestions.map((q) => ({
                id: q.id,
                question: q.text,
                options: q.options,
            })),
            capReached: remainingAfter <= 0,
            cap: tracker.cap,
            generated: tracker.generated,
            remaining: remainingAfter,
        };
    }
    async submitTest(userId, testId, answers) {
        this.generationTracker.delete(userId);
        const user = await this.prisma.user.findUnique({ where: { id: userId } });
        const test = await this.prisma.mockTest.findUnique({
            where: { id: testId },
        });
        if (!test)
            throw new common_1.BadRequestException('Test not found');
        let score = 0;
        const totalQuestions = answers.length;
        const details = [];
        for (const ans of answers) {
            const question = await this.prisma.question.findUnique({
                where: { id: ans.questionId },
            });
            if (!question)
                continue;
            const isCorrect = question.correctAnswer === ans.userAnswer;
            if (isCorrect)
                score++;
            details.push({
                question,
                userAnswer: ans.userAnswer,
                isCorrect,
                timeTaken: ans.timeTaken ?? 0,
            });
        }
        const finalScore = totalQuestions > 0 ? (score / totalQuestions) * 100 : 0;
        const courses = await this.prisma.course.findMany({
            select: { id: true, title: true },
            take: 20,
        });
        const courseTitles = courses.map((c) => c.title);
        const diagnosisResult = await this.aiService.runDiagnosticPipeline({
            testTitle: test.title,
            score: Math.round(finalScore),
            total: 100,
            questionDetails: details.map((d) => ({
                question: d.question.text ?? '',
                topic: d.question.topic ?? 'General',
                isCorrect: d.isCorrect,
                timeTaken: d.timeTaken,
            })),
        }, courseTitles);
        const matchedCourse = courses.find((c) => c.title === diagnosisResult.suggestedCourse);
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
    async getUserHistory(userId) {
        const results = await this.prisma.testResult.findMany({
            where: { userId },
            include: {
                test: true,
                suggestedCourse: true,
                details: {
                    include: { question: true }
                }
            },
            orderBy: { createdAt: 'desc' }
        });
        return results.map((result) => ({
            ...result,
            analysisData: result.metadata,
        }));
    }
    async getAllResults() {
        return this.prisma.testResult.findMany({
            include: {
                user: true,
                test: true,
                suggestedCourse: true,
            },
            orderBy: { createdAt: 'desc' },
        });
    }
    async updateRecommendation(resultId, data) {
        return this.prisma.testResult.update({
            where: { id: resultId },
            data: {
                recommendationStatus: data.status,
                suggestedCourseId: data.courseId,
                adminNote: data.adminNote,
            },
        });
    }
    async getTestAnalytics() {
        const totalTests = await this.prisma.testResult.count();
        const avgScore = await this.prisma.testResult.aggregate({
            _avg: { score: true },
        });
        const topicMastery = await this.prisma.userTopicMastery.findMany({
            select: {
                topic: true,
                masteryLevel: true,
                questionsAttempted: true,
                correctAttempts: true,
            },
        });
        const topicStats = {};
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
            .map((stat) => ({
            topic: stat.topic,
            avgMastery: Math.round(stat.avgMastery / stat.studentsCount),
            successRate: stat.totalAttempts > 0
                ? Math.round((stat.totalCorrect / stat.totalAttempts) * 100)
                : 0,
            studentsAttempted: stat.studentsCount,
            totalQuestions: stat.totalAttempts,
        }))
            .sort((a, b) => a.avgMastery - b.avgMastery);
        const testResults = await this.prisma.testResult.findMany({
            select: {
                score: true,
                total: true,
                createdAt: true,
            },
        });
        const scoreDistribution = {
            'Excellent (80-100)': 0,
            'Good (60-79)': 0,
            'Average (40-59)': 0,
            'Poor (0-39)': 0,
        };
        testResults.forEach((result) => {
            const percentage = (result.score / result.total) * 100;
            if (percentage >= 80)
                scoreDistribution['Excellent (80-100)']++;
            else if (percentage >= 60)
                scoreDistribution['Good (60-79)']++;
            else if (percentage >= 40)
                scoreDistribution['Average (40-59)']++;
            else
                scoreDistribution['Poor (0-39)']++;
        });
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
            averageScore: user.testResults.length > 0
                ? Math.round(user.testResults.reduce((sum, t) => sum + (t.score / t.total) * 100, 0) / user.testResults.length)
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
            scoreDistribution: Object.entries(scoreDistribution).map(([name, value]) => ({ name, value })),
            topicAnalytics: topicAnalytics,
            topPerformers: topPerformers,
        };
    }
    async getQuestionEffectiveness() {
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
        const questionMetrics = questions.map((question) => {
            const attempts = question.resultDetails;
            const totalAttempts = attempts.length;
            const correctAttempts = attempts.filter((a) => a.isCorrect).length;
            const incorrectAttempts = totalAttempts - correctAttempts;
            const successRate = totalAttempts > 0 ? (correctAttempts / totalAttempts) * 100 : 0;
            let discriminationIndex = 0;
            if (attempts.length > 0) {
                const avgScoreWhenCorrect = attempts
                    .filter((a) => a.isCorrect)
                    .reduce((sum, a) => sum + (a.result.score / a.result.total) * 100, 0) / (correctAttempts || 1);
                const avgScoreWhenIncorrect = attempts
                    .filter((a) => !a.isCorrect)
                    .reduce((sum, a) => sum + (a.result.score / a.result.total) * 100, 0) / (incorrectAttempts || 1);
                discriminationIndex = avgScoreWhenCorrect - avgScoreWhenIncorrect;
            }
            let difficultyRating = 'Easy';
            if (successRate >= 80)
                difficultyRating = 'Easy';
            else if (successRate >= 60)
                difficultyRating = 'Medium';
            else if (successRate >= 40)
                difficultyRating = 'Hard';
            else
                difficultyRating = 'Very Hard';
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
                effectiveness: discriminationIndex >= 0.3
                    ? 'Good'
                    : discriminationIndex >= 0
                        ? 'Fair'
                        : 'Poor',
            };
        });
        const totalQuestions = questionMetrics.length;
        const avgSuccessRate = totalQuestions > 0
            ? questionMetrics.reduce((sum, q) => sum + q.successRate, 0) /
                totalQuestions
            : 0;
        const topicDifficulty = questionMetrics
            .reduce((acc, q) => {
            const existing = acc.find((t) => t.topic === q.topic);
            if (existing) {
                existing.questions++;
                existing.avgSuccessRate += q.successRate;
                existing.avgDiscrimination += q.discriminationIndex;
            }
            else {
                acc.push({
                    topic: q.topic,
                    questions: 1,
                    avgSuccessRate: q.successRate,
                    avgDiscrimination: q.discriminationIndex,
                });
            }
            return acc;
        }, [])
            .map((t) => ({
            topic: t.topic,
            totalQuestions: t.questions,
            avgSuccessRate: Math.round((t.avgSuccessRate / t.questions) * 100) / 100,
            avgDiscrimination: Math.round((t.avgDiscrimination / t.questions) * 100) / 100,
        }));
        const difficultQuestions = questionMetrics
            .sort((a, b) => a.successRate - b.successRate)
            .slice(0, 10);
        const easyQuestions = questionMetrics
            .sort((a, b) => b.successRate - a.successRate)
            .slice(0, 10);
        const poorDiscriminationQuestions = questionMetrics
            .filter((q) => q.discriminationIndex < 0)
            .sort((a, b) => a.discriminationIndex - b.discriminationIndex)
            .slice(0, 10);
        return {
            summary: {
                totalQuestions,
                avgSuccessRate: Math.round(avgSuccessRate * 100) / 100,
                totalAttempts: questionMetrics.reduce((sum, q) => sum + q.totalAttempts, 0),
                averageDiscrimination: Math.round((questionMetrics.reduce((sum, q) => sum + q.discriminationIndex, 0) /
                    totalQuestions) *
                    100) / 100,
            },
            questionMetrics,
            topicDifficulty,
            difficultQuestions,
            easyQuestions,
            poorDiscriminationQuestions,
        };
    }
    async getUserHolisticAnalysis(userId) {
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
            throw new common_1.BadRequestException('Insufficient test data for holistic analysis');
        }
        const historyData = user.testResults.map((r) => ({
            testTitle: r.test.title,
            score: r.score,
            total: r.total,
            createdAt: r.createdAt,
            weakAreas: r.metadata?.weakAreas || [],
            strongAreas: r.metadata?.strongAreas || [],
        }));
        return this.aiService.runHolisticJourneyAnalysis(user.name || user.email || 'Unknown User', historyData);
    }
};
exports.MockTestService = MockTestService;
exports.MockTestService = MockTestService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        ai_service_1.AiService])
], MockTestService);
//# sourceMappingURL=mock-test.service.js.map