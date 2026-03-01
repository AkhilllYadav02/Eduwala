import { AiConfigService } from './ai-config.service';
export declare class AiConfigController {
    private readonly aiConfigService;
    constructor(aiConfigService: AiConfigService);
    create(createAiConfigDto: any): Promise<{
        id: string;
        key: string;
        value: string;
        updatedAt: Date;
    }>;
    findAll(): Promise<{
        id: string;
        key: string;
        value: string;
        updatedAt: Date;
    }[]>;
    findOne(key: string): Promise<{
        id: string;
        key: string;
        value: string;
        updatedAt: Date;
    } | null>;
    update(key: string, updateAiConfigDto: any): Promise<{
        id: string;
        key: string;
        value: string;
        updatedAt: Date;
    }>;
    remove(key: string): Promise<{
        id: string;
        key: string;
        value: string;
        updatedAt: Date;
    }>;
}
