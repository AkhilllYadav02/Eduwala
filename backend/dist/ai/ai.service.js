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
var AiService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.AiService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const prisma_service_1 = require("../prisma.service");
const ai_config_service_1 = require("../ai-config/ai-config.service");
const openrouter_service_1 = require("./openrouter.service");
const zod_1 = require("zod");
const QuestionSchema = zod_1.z.array(zod_1.z.object({
    text: zod_1.z.string().describe('The question text'),
    options: zod_1.z.array(zod_1.z.string()).describe('Exactly 4 answer options'),
    correctOption: zod_1.z
        .number()
        .int()
        .min(0)
        .max(3)
        .describe('Index of the correct option (0-3)'),
    explanation: zod_1.z.string().describe('Explanation for the correct answer'),
    topic: zod_1.z.string().describe('Sub-topic or concept being tested'),
}));
const DiagnosticSchema = zod_1.z.object({
    summary: zod_1.z.string().describe('Overall performance summary in 2-3 sentences'),
    weakAreas: zod_1.z.array(zod_1.z.string()).describe('Topics where the student struggled'),
    strongAreas: zod_1.z
        .array(zod_1.z.string())
        .describe('Topics where the student excelled'),
    learningStyle: zod_1.z
        .string()
        .describe('Inferred learning style (e.g. Visual, Conceptual, Practice-based)'),
    recommendation: zod_1.z
        .string()
        .describe('Specific, actionable advice to improve next'),
    suggestedCourse: zod_1.z
        .string()
        .describe('Exact title of ONE course from the provided list that best addresses weak areas'),
    operationalInsights: zod_1.z
        .string()
        .describe('Analysis of test-taking behavior: speed vs accuracy, time management efficiency, and consistency.'),
    courseReason: zod_1.z
        .string()
        .describe('Why this specific course is the best fit for this student'),
});
const RecommendationSchema = zod_1.z.object({
    recommendedCourse: zod_1.z
        .string()
        .describe('Exact name of the recommended course from the provided list'),
    reason: zod_1.z
        .string()
        .describe('Why this course is a great fit for the user profile'),
});
const FALLBACK_QUESTIONS = [
    {
        text: 'Which of these is the largest planet in our solar system?',
        options: ['Earth', 'Saturn', 'Jupiter', 'Neptune'],
        correctOption: 2,
        explanation: 'Jupiter is the largest planet, with a mass greater than all other planets combined.',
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
        explanation: "We know A is male (brother of B), but C's gender is unknown, so the exact relationship cannot be determined.",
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
let AiService = AiService_1 = class AiService {
    configService;
    aiConfigService;
    prisma;
    openRouter;
    logger = new common_1.Logger(AiService_1.name);
    constructor(configService, aiConfigService, prisma, openRouter) {
        this.configService = configService;
        this.aiConfigService = aiConfigService;
        this.prisma = prisma;
        this.openRouter = openRouter;
    }
    async generateMockTest(topic, difficulty, count = 5, userContext) {
        const contextInstruction = userContext
            ? `Tailor these questions for a student with the following profile: ${userContext}. Ensure the difficulty and complexity align with their career goals.`
            : '';
        const prompt = `You are an expert exam question creator. Generate a ${difficulty} level mock test with exactly ${count} questions about "${topic}".

${contextInstruction}

Rules:
- Each question must have exactly 4 options labeled a, b, c, d
- Questions must test deep conceptual understanding
- Mix question types: factual, analytical, application-based
- Return ONLY valid JSON array with no markdown, no explanation

Respond with this JSON structure:
[
  {
    "text": "question text",
    "options": ["option a", "option b", "option c", "option d"],
    "correctOption": 0,
    "explanation": "why this is correct",
    "topic": "sub-topic"
  }
]`;
        try {
            this.logger.log(`[MockTestGen] Generating ${count} ${difficulty} questions on "${topic}"...`);
            const result = await this.openRouter.generateJsonCompletion(prompt, {
                type: 'array',
                items: {
                    type: 'object',
                    properties: {
                        text: { type: 'string' },
                        options: { type: 'array', items: { type: 'string' } },
                        correctOption: { type: 'number' },
                        explanation: { type: 'string' },
                        topic: { type: 'string' },
                    },
                },
            });
            const candidateArray = Array.isArray(result)
                ? result
                : Array.isArray(result?.items)
                    ? result.items
                    : Array.isArray(result?.questions)
                        ? result.questions
                        : [];
            const sanitized = candidateArray
                .filter((q) => q && typeof q.text === 'string' && Array.isArray(q.options))
                .map((q) => {
                const options = q.options
                    .map((opt) => String(opt))
                    .slice(0, 4);
                const paddedOptions = [...options];
                while (paddedOptions.length < 4) {
                    paddedOptions.push(`Option ${String.fromCharCode(65 + paddedOptions.length)}`);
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
                    topic: String(q.topic ?? topic),
                };
            })
                .slice(0, count);
            if (sanitized.length === 0) {
                throw new Error('AI returned no usable questions');
            }
            this.logger.log(`[MockTestGen] Generated ${sanitized.length} questions`);
            return sanitized;
        }
        catch (error) {
            this.logger.warn(`[MockTestGen] AI failed, using fallback questions. Error: ${error.message}`);
            return FALLBACK_QUESTIONS.slice(0, count);
        }
    }
    async runDiagnosticPipeline(testDetails, availableCourses) {
        const { score, total } = testDetails;
        const percentage = total > 0 ? Math.round((score / total) * 100) : 0;
        const questionBreakdown = testDetails.questionDetails
            .map((d, i) => `Q${i + 1}: "${d.question}" | Topic: ${d.topic} | Correct: ${d.isCorrect} | Time: ${d.timeTaken}s`)
            .join('\n');
        const coursesStr = availableCourses.length > 0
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
            this.logger.log(`[DiagnosticPipeline] Analyzing test "${testDetails.testTitle}" (score: ${score}/${total})...`);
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
            this.logger.log(`[DiagnosticPipeline] ✓ Completed. Recommended: "${result.suggestedCourse}"`);
            return result;
        }
        catch (error) {
            this.logger.error(`[DiagnosticPipeline] Failed: ${error.message}`);
            const weakAreas = [];
            const strongAreas = [];
            let avgTimePerQuestion = 0;
            let correctCount = 0;
            testDetails.questionDetails.forEach((q) => {
                if (q.isCorrect)
                    correctCount++;
                avgTimePerQuestion += q.timeTaken;
            });
            avgTimePerQuestion /= testDetails.questionDetails.length || 1;
            const topicStats = {};
            testDetails.questionDetails.forEach((q) => {
                if (!topicStats[q.topic]) {
                    topicStats[q.topic] = { correct: 0, total: 0, avgTime: 0 };
                }
                topicStats[q.topic].correct += q.isCorrect ? 1 : 0;
                topicStats[q.topic].total += 1;
                topicStats[q.topic].avgTime += q.timeTaken;
            });
            Object.entries(topicStats).forEach(([topic, stats]) => {
                const accuracy = (stats.correct / stats.total) * 100;
                if (accuracy < 50) {
                    weakAreas.push(`${topic} (${Math.round(accuracy)}% accuracy)`);
                }
                else if (accuracy >= 80) {
                    strongAreas.push(`${topic} (${Math.round(accuracy)}% accuracy)`);
                }
            });
            let learningStyle = 'Analytical';
            if (correctCount / testDetails.questionDetails.length > 0.7) {
                learningStyle = avgTimePerQuestion < 30 ? 'Fast Learner - Conceptual' : 'Thoughtful - Systematic';
            }
            else {
                learningStyle = avgTimePerQuestion > 60 ? 'Reflective Learner' : 'Practice-Based Learner';
            }
            if (weakAreas.length === 0) {
                const failedTopics = Object.entries(topicStats)
                    .filter(([, stats]) => stats.correct < stats.total)
                    .map(([topic]) => `${topic}`);
                weakAreas.push(...(failedTopics.length > 0 ? failedTopics : ['General Concept Clarity']));
            }
            if (strongAreas.length === 0) {
                strongAreas.push('Foundation Building');
            }
            return {
                summary: `You scored ${score}/${total} (${percentage}%) on this test. Your performance indicates opportunities for growth, particularly in specific topic areas.`,
                weakAreas: weakAreas.length > 0 ? weakAreas : ['Topic areas needing practice'],
                strongAreas: strongAreas.length > 0 ? strongAreas : ['Foundational understanding'],
                learningStyle,
                recommendation: `Focus on structured practice in your weaker areas. Review the topics where you scored lower and consider remedial study sessions.`,
                suggestedCourse: availableCourses[0] ?? 'Foundational Course',
                courseReason: `This course will help strengthen your fundamental understanding and fill knowledge gaps identified in your test performance.`,
                operationalInsights: `Average time per question: ${avgTimePerQuestion.toFixed(1)}s. You completed ${correctCount}/${testDetails.questionDetails.length} questions correctly. ${avgTimePerQuestion > 60 ? 'Consider improving your speed while maintaining accuracy.' : 'Good pace maintained.'}`,
            };
        }
    }
    async recommendCourses(userProfile, availableCourses) {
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
            this.logger.log(`[RecommendationChain] Recommending course for profile...`);
            const result = await this.openRouter.generateJsonCompletion(prompt, {
                recommendedCourse: 'string',
                reason: 'string',
            });
            this.logger.log(`[RecommendationChain] ✓ Recommended: "${result.recommendedCourse}"`);
            return result;
        }
        catch (error) {
            this.logger.error(`[RecommendationChain] Failed: ${error.message}`);
            return {
                recommendedCourse: availableCourses[0] ?? 'General Course',
                reason: 'Popular choice for students with a similar profile.',
            };
        }
    }
    async runHolisticJourneyAnalysis(userName, history) {
        const historyStr = history
            .map((h) => `- ${h.createdAt.toLocaleDateString()}: "${h.testTitle}" | Score: ${h.score}/${h.total} | Strong: ${h.strongAreas.join(', ')} | Weak: ${h.weakAreas.join(', ')}`)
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
            this.logger.log(`[HolisticJourney] Analyzing trajectory for ${userName}...`);
            const response = await this.openRouter.generateCompletion(prompt, {
                temperature: 0.7,
                maxTokens: 2048,
            });
            return response;
        }
        catch (error) {
            this.logger.error(`[HolisticJourney] Failed: ${error.message}`);
            return "Unable to synthesize your journey at this time. Keep taking tests to build a clearer profile!";
        }
    }
    async chatWithAi(message, history = [], userId, sessionId, ipAddress, userAgent) {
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
                    metadata: ipAddress || userAgent
                        ? {
                            ipAddress: ipAddress || null,
                            userAgent: userAgent || null,
                        }
                        : undefined,
                },
            });
        }
        else if (userId && !session.userId) {
            await this.prisma.chatSession.update({
                where: { id: session.id },
                data: { userId },
            });
        }
        else if (ipAddress || userAgent) {
            const metadata = session.metadata && typeof session.metadata === 'object'
                ? session.metadata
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
        await this.prisma.chatMessage.create({
            data: {
                sessionId: session.id,
                role: 'user',
                content: message,
            },
        });
        const [sysConfig, kbConfig] = await Promise.all([
            this.aiConfigService.findOne('ai_system_instruction'),
            this.aiConfigService.findOne('ai_knowledge_base'),
        ]);
        const systemInstruction = sysConfig?.value ??
            "You are EduWala's AI Assistant — a helpful, encouraging, and expert educational tutor. Always answer clearly and concisely.";
        const knowledgeBase = kbConfig?.value ?? '';
        const messages = [
            {
                role: 'system',
                content: `${systemInstruction}\n\nKnowledge Base:\n${knowledgeBase}`,
            },
        ];
        const recentHistory = history.slice(-6);
        for (const msg of recentHistory) {
            messages.push({
                role: msg.role === 'user' ? 'user' : 'assistant',
                content: msg.content,
            });
        }
        messages.push({
            role: 'user',
            content: message,
        });
        try {
            this.logger.log(`[TutorChain] Processing message: "${message.slice(0, 60)}..."`);
            const response = await this.openRouter.chat(messages, {
                temperature: 0.7,
                maxTokens: 2048,
            });
            await this.prisma.chatMessage.create({
                data: {
                    sessionId: session.id,
                    role: 'ai',
                    content: response,
                },
            });
            return { response, sessionId: session.id };
        }
        catch (error) {
            this.logger.error(`[TutorChain] Failed: ${error.message}`);
            throw error;
        }
    }
    async listChatSessions(page = 1, limit = 10) {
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
    async getChatSession(id) {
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
    async getSessionsBySameIp(sessionId, limit = 20) {
        const current = await this.prisma.chatSession.findUnique({
            where: { id: sessionId },
            select: { id: true, metadata: true },
        });
        if (!current?.metadata || typeof current.metadata !== 'object') {
            return { ipAddress: null, sessions: [] };
        }
        const ipAddress = current.metadata.ipAddress;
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
    async analyzeTestResults(testDetails, availableCourses = []) {
        const details = testDetails.details ?? [];
        return this.runDiagnosticPipeline({
            testTitle: testDetails.test?.title ?? 'Mock Test',
            score: testDetails.score ?? 0,
            total: testDetails.total ?? 100,
            questionDetails: details.map((d) => ({
                question: d.question?.text ?? '',
                topic: d.question?.topic ?? 'General',
                isCorrect: d.isCorrect,
                timeTaken: d.timeTaken ?? 0,
            })),
        }, availableCourses);
    }
    async generateCompletion(prompt) {
        try {
            return await this.openRouter.generateCompletion(prompt, {
                temperature: 0.7,
                maxTokens: 2048,
            });
        }
        catch (error) {
            this.logger.error('Error generating completion:', error);
            throw error;
        }
    }
};
exports.AiService = AiService;
exports.AiService = AiService = AiService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService,
        ai_config_service_1.AiConfigService,
        prisma_service_1.PrismaService,
        openrouter_service_1.OpenRouterService])
], AiService);
//# sourceMappingURL=ai.service.js.map