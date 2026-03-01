import { PrismaService } from '../prisma.service';
export declare class SettingsService {
    private prisma;
    constructor(prisma: PrismaService);
    findAll(): Promise<{
        id: string;
        key: string;
        value: string;
        updatedAt: Date;
    }[]>;
    update(key: string, value: string): Promise<{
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
