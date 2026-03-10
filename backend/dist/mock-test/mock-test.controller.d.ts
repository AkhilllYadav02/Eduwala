import { MockTestService } from './mock-test.service';
export declare class MockTestController {
    private readonly mockTestService;
    constructor(mockTestService: MockTestService);
    generateTest(userId: string, topic?: string, difficulty?: string, count?: string, duration?: string): Promise<{
        testId: string;
        questions: {
            id: any;
            question: any;
            options: any;
        }[];
        capReached: boolean;
        cap: number;
        generated: number;
        remaining: number;
    }>;
    submitTest(body: {
        userId: string;
        testId: string;
        answers: any[];
    }): Promise<{
        analysis: {
            summary: string;
            weakAreas: string[];
            strongAreas: string[];
            learningStyle: string;
            recommendation: string;
            suggestedCourse: string;
            operationalInsights: string;
            courseReason: string;
        };
        id: string;
        score: number;
        total: number;
        userId: string;
        createdAt: Date;
        metadata: import("@prisma/client/runtime/library").JsonValue | null;
        testId: string;
        adminNote: string | null;
        recommendationStatus: string;
        suggestedCourseId: string | null;
    }>;
    getUserHistory(userId: string): Promise<any>;
    getAllResults(): Promise<any>;
    updateRecommendation(id: string, body: any): Promise<any>;
    getTestAnalytics(): Promise<{
        summary: {
            totalTestsTaken: number;
            averageScore: number;
            totalTopics: number;
            totalStudentsTested: number;
        };
        scoreDistribution: {
            name: string;
            value: number;
        }[];
        topicAnalytics: {
            topic: any;
            avgMastery: number;
            successRate: number;
            studentsAttempted: any;
            totalQuestions: any;
        }[];
        topPerformers: {
            name: string;
            email: string | null;
            testsAttempted: number;
            averageScore: number;
        }[];
    }>;
    getQuestionEffectiveness(): Promise<{
        summary: {
            totalQuestions: number;
            avgSuccessRate: number;
            totalAttempts: number;
            averageDiscrimination: number;
        };
        questionMetrics: {
            id: string;
            text: string;
            topic: string | null;
            difficulty: string;
            totalAttempts: number;
            correctAttempts: number;
            incorrectAttempts: number;
            successRate: number;
            discriminationIndex: number;
            difficultyRating: string;
            effectiveness: string;
        }[];
        topicDifficulty: {
            topic: string | null;
            totalQuestions: number;
            avgSuccessRate: number;
            avgDiscrimination: number;
        }[];
        difficultQuestions: {
            id: string;
            text: string;
            topic: string | null;
            difficulty: string;
            totalAttempts: number;
            correctAttempts: number;
            incorrectAttempts: number;
            successRate: number;
            discriminationIndex: number;
            difficultyRating: string;
            effectiveness: string;
        }[];
        easyQuestions: {
            id: string;
            text: string;
            topic: string | null;
            difficulty: string;
            totalAttempts: number;
            correctAttempts: number;
            incorrectAttempts: number;
            successRate: number;
            discriminationIndex: number;
            difficultyRating: string;
            effectiveness: string;
        }[];
        poorDiscriminationQuestions: {
            id: string;
            text: string;
            topic: string | null;
            difficulty: string;
            totalAttempts: number;
            correctAttempts: number;
            incorrectAttempts: number;
            successRate: number;
            discriminationIndex: number;
            difficultyRating: string;
            effectiveness: string;
        }[];
    }>;
    getHolisticAnalysis(userId: string): Promise<string>;
}
