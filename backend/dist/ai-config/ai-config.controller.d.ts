import { AiConfigService } from './ai-config.service';
export declare class AiConfigController {
    private readonly aiConfigService;
    constructor(aiConfigService: AiConfigService);
    create(createAiConfigDto: any): Promise<{
        id: string;
        updatedAt: Date;
        key: string;
        value: string;
    }>;
    findAll(): Promise<{
        id: string;
        updatedAt: Date;
        key: string;
        value: string;
    }[]>;
    findOne(key: string): Promise<{
        id: string;
        updatedAt: Date;
        key: string;
        value: string;
    } | null>;
    update(key: string, updateAiConfigDto: any): Promise<{
        id: string;
        updatedAt: Date;
        key: string;
        value: string;
    }>;
    remove(key: string): Promise<{
        id: string;
        updatedAt: Date;
        key: string;
        value: string;
    }>;
}
