import { PrismaService } from '../prisma.service';
export declare class AiConfigService {
    private prisma;
    constructor(prisma: PrismaService);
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
