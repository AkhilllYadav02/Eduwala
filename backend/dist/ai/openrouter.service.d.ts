import { ConfigService } from '@nestjs/config';
interface CompletionOptions {
    model?: string;
    temperature?: number;
    maxTokens?: number;
    topP?: number;
    frequencyPenalty?: number;
    presencePenalty?: number;
}
interface MessageParam {
    role: 'user' | 'assistant' | 'system';
    content: string;
}
export declare class OpenRouterService {
    private configService;
    private client;
    private logger;
    private defaultModel;
    constructor(configService: ConfigService);
    generateCompletion(prompt: string, options?: CompletionOptions): Promise<string>;
    generateJsonCompletion(prompt: string, schema: any, options?: CompletionOptions): Promise<any>;
    chat(messages: MessageParam[], options?: CompletionOptions): Promise<string>;
    listModels(): Promise<string[]>;
    analyzeSentiment(text: string): Promise<{
        sentiment: 'positive' | 'negative' | 'neutral';
        score: number;
        explanation: string;
    }>;
    extractKeyInfo(text: string, keys: string[]): Promise<Record<string, string>>;
    summarize(text: string, maxLength?: number): Promise<string>;
    translate(text: string, targetLanguage: string): Promise<string>;
    generateVariations(text: string, count?: number): Promise<string[]>;
    gradeResponse(question: string, studentResponse: string, correctAnswer: string, rubric?: string): Promise<{
        score: number;
        feedback: string;
        strengths: string[];
        improvements: string[];
    }>;
}
export {};
