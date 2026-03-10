import { AiService } from './ai.service';
export declare class AiController {
    private readonly aiService;
    constructor(aiService: AiService);
    generateTest(body: {
        topic: string;
        difficulty: string;
        count?: number;
    }): Promise<any[]>;
    chat(body: {
        message: string;
        history?: {
            role: 'user' | 'ai';
            content: string;
        }[];
        userId?: string;
        sessionId?: string;
    }, req: any): Promise<{
        response: string;
        sessionId: string;
    }>;
    getConversations(page?: string, limit?: string): Promise<{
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
    getConversationDetails(req: any): Promise<({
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
    getRelatedByIp(req: any): Promise<{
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
    getRelatedByIpAlias(req: any): Promise<{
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
    recommend(body: {
        userProfile: string;
        availableCourses: string[];
    }): Promise<{
        recommendedCourse: string;
        reason: string;
    }>;
    runDiagnosticPipeline(body: {
        testTitle: string;
        score: number;
        total: number;
        questionDetails: {
            question: string;
            topic: string;
            isCorrect: boolean;
            timeTaken: number;
        }[];
        availableCourses: string[];
    }): Promise<{
        summary: string;
        weakAreas: string[];
        strongAreas: string[];
        learningStyle: string;
        recommendation: string;
        suggestedCourse: string;
        operationalInsights: string;
        courseReason: string;
    }>;
}
