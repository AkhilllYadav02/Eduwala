import { CmsService } from './cms.service';
export declare class CmsController {
    private readonly cmsService;
    constructor(cmsService: CmsService);
    create(createPageDto: any): Promise<{
        id: string;
        updatedAt: Date;
        content: string;
        title: string;
        slug: string;
        seoTitle: string | null;
        seoDescription: string | null;
        isPublished: boolean;
    }>;
    findAll(): Promise<{
        id: string;
        updatedAt: Date;
        content: string;
        title: string;
        slug: string;
        seoTitle: string | null;
        seoDescription: string | null;
        isPublished: boolean;
    }[]>;
    findOne(slug: string): Promise<{
        id: string;
        updatedAt: Date;
        content: string;
        title: string;
        slug: string;
        seoTitle: string | null;
        seoDescription: string | null;
        isPublished: boolean;
    } | null>;
    update(id: string, updatePageDto: any): Promise<{
        id: string;
        updatedAt: Date;
        content: string;
        title: string;
        slug: string;
        seoTitle: string | null;
        seoDescription: string | null;
        isPublished: boolean;
    }>;
    remove(id: string): Promise<{
        id: string;
        updatedAt: Date;
        content: string;
        title: string;
        slug: string;
        seoTitle: string | null;
        seoDescription: string | null;
        isPublished: boolean;
    }>;
}
