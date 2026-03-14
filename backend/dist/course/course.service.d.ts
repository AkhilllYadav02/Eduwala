import { PrismaService } from '../prisma.service';
export declare class CourseService {
    private prisma;
    constructor(prisma: PrismaService);
    create(createCourseDto: any): import(".prisma/client").Prisma.Prisma__CourseClient<{
        title: string;
        description: string;
        price: number;
        category: string;
        instructor: string;
        thumbnail: string | null;
        duration: string | null;
        videoUrl: string | null;
        published: boolean;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        categoryId: string | null;
        isFeatured: boolean;
    }, never, import("@prisma/client/runtime/library").DefaultArgs, import(".prisma/client").Prisma.PrismaClientOptions>;
    findAll(publishedOnly?: boolean, isFeatured?: boolean): import(".prisma/client").Prisma.PrismaPromise<({
        _count: {
            enrollments: number;
        };
    } & {
        title: string;
        description: string;
        price: number;
        category: string;
        instructor: string;
        thumbnail: string | null;
        duration: string | null;
        videoUrl: string | null;
        published: boolean;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        categoryId: string | null;
        isFeatured: boolean;
    })[]>;
    findOne(id: string): import(".prisma/client").Prisma.Prisma__CourseClient<({
        _count: {
            enrollments: number;
        };
        modules: ({
            videos: {
                title: string;
                id: string;
                url: string;
                moduleId: string;
            }[];
        } & {
            title: string;
            id: string;
            courseId: string;
        })[];
    } & {
        title: string;
        description: string;
        price: number;
        category: string;
        instructor: string;
        thumbnail: string | null;
        duration: string | null;
        videoUrl: string | null;
        published: boolean;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        categoryId: string | null;
        isFeatured: boolean;
    }) | null, null, import("@prisma/client/runtime/library").DefaultArgs, import(".prisma/client").Prisma.PrismaClientOptions>;
    update(id: string, updateCourseDto: any): import(".prisma/client").Prisma.Prisma__CourseClient<{
        title: string;
        description: string;
        price: number;
        category: string;
        instructor: string;
        thumbnail: string | null;
        duration: string | null;
        videoUrl: string | null;
        published: boolean;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        categoryId: string | null;
        isFeatured: boolean;
    }, never, import("@prisma/client/runtime/library").DefaultArgs, import(".prisma/client").Prisma.PrismaClientOptions>;
    remove(id: string): import(".prisma/client").Prisma.Prisma__CourseClient<{
        title: string;
        description: string;
        price: number;
        category: string;
        instructor: string;
        thumbnail: string | null;
        duration: string | null;
        videoUrl: string | null;
        published: boolean;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        categoryId: string | null;
        isFeatured: boolean;
    }, never, import("@prisma/client/runtime/library").DefaultArgs, import(".prisma/client").Prisma.PrismaClientOptions>;
    getAnalytics(): Promise<{
        id: string;
        title: string;
        category: string;
        instructor: string;
        price: number;
        published: boolean;
        isFeatured: boolean;
        enrollmentCount: number;
        revenue: number;
        completionRate: number;
        dropoutRate: number;
        averageProgress: number;
        createdAt: Date;
    }[]>;
    getVideoEngagement(): Promise<{
        topVideos: {
            id: string;
            title: string;
            moduleId: string;
            moduleTitle: string;
            courseId: string;
            courseTitle: string;
            views: number;
            completions: number;
            completionRate: number;
            averageProgress: number;
        }[];
        moduleProgress: {
            id: string;
            title: string;
            courseTitle: string | undefined;
            totalVideos: number;
            totalViews: number;
            averageProgress: number;
            completionCount: number;
        }[];
    }>;
}
