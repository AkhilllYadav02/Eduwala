import { PrismaService } from '../prisma.service';
export declare class AiConfigService {
    private prisma;
    constructor(prisma: PrismaService);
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
