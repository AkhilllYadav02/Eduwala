import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../prisma.service';
import { AiConfigService } from '../ai-config/ai-config.service';
import { OpenRouterService } from './openrouter.service';
import { z } from 'zod';
declare const DiagnosticSchema: z.ZodObject<{
    summary: z.ZodString;
    weakAreas: z.ZodArray<z.ZodString, "many">;
    strongAreas: z.ZodArray<z.ZodString, "many">;
    learningStyle: z.ZodString;
    recommendation: z.ZodString;
    suggestedCourse: z.ZodString;
    operationalInsights: z.ZodString;
    courseReason: z.ZodString;
}, "strip", z.ZodTypeAny, {
    summary: string;
    weakAreas: string[];
    strongAreas: string[];
    learningStyle: string;
    recommendation: string;
    suggestedCourse: string;
    operationalInsights: string;
    courseReason: string;
}, {
    summary: string;
    weakAreas: string[];
    strongAreas: string[];
    learningStyle: string;
    recommendation: string;
    suggestedCourse: string;
    operationalInsights: string;
    courseReason: string;
}>;
declare const RecommendationSchema: z.ZodObject<{
    recommendedCourse: z.ZodString;
    reason: z.ZodString;
}, "strip", z.ZodTypeAny, {
    recommendedCourse: string;
    reason: string;
}, {
    recommendedCourse: string;
    reason: string;
}>;
export declare class AiService {
    private configService;
    private aiConfigService;
    private prisma;
    private openRouter;
    private logger;
    constructor(configService: ConfigService, aiConfigService: AiConfigService, prisma: PrismaService, openRouter: OpenRouterService);
    generateMockTest(topic: string, difficulty: string, count?: number, userContext?: string): Promise<any[]>;
    runDiagnosticPipeline(testDetails: {
        testTitle: string;
        score: number;
        total: number;
        questionDetails: {
            question: string;
            topic: string;
            isCorrect: boolean;
            timeTaken: number;
        }[];
    }, availableCourses: string[]): Promise<z.infer<typeof DiagnosticSchema>>;
    recommendCourses(userProfile: string, availableCourses: string[]): Promise<z.infer<typeof RecommendationSchema>>;
    runHolisticJourneyAnalysis(userName: string, history: {
        testTitle: string;
        score: number;
        total: number;
        createdAt: Date;
        weakAreas: string[];
        strongAreas: string[];
    }[]): Promise<string>;
    chatWithAi(message: string, history?: {
        role: 'user' | 'ai';
        content: string;
    }[], userId?: string, sessionId?: string, ipAddress?: string, userAgent?: string): Promise<{
        response: string;
        sessionId: string;
    }>;
    listChatSessions(page?: number, limit?: number): Promise<{
        sessions: ({
            user: {
                name: string | null;
                email: string | null;
            } | null;
            _count: {
                messages: number;
            };
        } & {
            id: string;
            updatedAt: Date;
            userId: string | null;
            createdAt: Date;
            metadata: import("@prisma/client/runtime/library").JsonValue | null;
        })[];
        total: number;
        pages: number;
    }>;
    getChatSession(id: string): Promise<({
        user: {
            name: string | null;
            email: string | null;
        } | null;
        messages: {
            id: string;
            createdAt: Date;
            role: string;
            content: string;
            sessionId: string;
        }[];
    } & {
        id: string;
        updatedAt: Date;
        userId: string | null;
        createdAt: Date;
        metadata: import("@prisma/client/runtime/library").JsonValue | null;
    }) | null>;
    getSessionsBySameIp(sessionId: string, limit?: number): Promise<{
        ipAddress: null;
        sessions: never[];
    } | {
        ipAddress: string;
        sessions: ({
            user: {
                name: string | null;
                email: string | null;
            } | null;
            _count: {
                messages: number;
            };
        } & {
            id: string;
            updatedAt: Date;
            userId: string | null;
            createdAt: Date;
            metadata: import("@prisma/client/runtime/library").JsonValue | null;
        })[];
    }>;
    analyzeTestResults(testDetails: any, availableCourses?: string[]): Promise<any>;
    generateCompletion(prompt: string): Promise<string>;
}
export {};
