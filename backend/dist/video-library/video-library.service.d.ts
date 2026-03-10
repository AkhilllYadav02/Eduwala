import { PrismaService } from '../prisma.service';
export declare class VideoLibraryService {
    private prisma;
    constructor(prisma: PrismaService);
    create(createVideoDto: any): Promise<{
        id: string;
        createdAt: Date;
        title: string;
        duration: number | null;
        url: string;
        platform: string;
        size: number | null;
    }>;
    findAll(): Promise<{
        id: string;
        createdAt: Date;
        title: string;
        duration: number | null;
        url: string;
        platform: string;
        size: number | null;
    }[]>;
    remove(id: string): Promise<{
        id: string;
        createdAt: Date;
        title: string;
        duration: number | null;
        url: string;
        platform: string;
        size: number | null;
    }>;
}
