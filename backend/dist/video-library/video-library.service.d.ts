import { PrismaService } from '../prisma.service';
export declare class VideoLibraryService {
    private prisma;
    constructor(prisma: PrismaService);
    create(createVideoDto: any): Promise<{
        title: string;
        duration: number | null;
        id: string;
        createdAt: Date;
        url: string;
        platform: string;
        size: number | null;
    }>;
    findAll(): Promise<{
        title: string;
        duration: number | null;
        id: string;
        createdAt: Date;
        url: string;
        platform: string;
        size: number | null;
    }[]>;
    remove(id: string): Promise<{
        title: string;
        duration: number | null;
        id: string;
        createdAt: Date;
        url: string;
        platform: string;
        size: number | null;
    }>;
}
