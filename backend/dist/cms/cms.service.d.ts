import { PrismaService } from '../prisma.service';
export declare class CmsService {
    private prisma;
    constructor(prisma: PrismaService);
    create(createPageDto: any): Promise<{
        title: string;
        id: string;
        updatedAt: Date;
        content: string;
        slug: string;
        seoTitle: string | null;
        seoDescription: string | null;
        isPublished: boolean;
    }>;
    findAll(): Promise<{
        title: string;
        id: string;
        updatedAt: Date;
        content: string;
        slug: string;
        seoTitle: string | null;
        seoDescription: string | null;
        isPublished: boolean;
    }[]>;
    findOne(slug: string): Promise<{
        title: string;
        id: string;
        updatedAt: Date;
        content: string;
        slug: string;
        seoTitle: string | null;
        seoDescription: string | null;
        isPublished: boolean;
    } | null>;
    update(id: string, updatePageDto: any): Promise<{
        title: string;
        id: string;
        updatedAt: Date;
        content: string;
        slug: string;
        seoTitle: string | null;
        seoDescription: string | null;
        isPublished: boolean;
    }>;
    remove(id: string): Promise<{
        title: string;
        id: string;
        updatedAt: Date;
        content: string;
        slug: string;
        seoTitle: string | null;
        seoDescription: string | null;
        isPublished: boolean;
    }>;
}
