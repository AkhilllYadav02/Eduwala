import { CourseService } from './course.service';
import { CreateCourseDto } from './dto/create-course.dto';
import { AuditLogService } from '../audit/audit-log.service';
export declare class CourseController {
    private readonly courseService;
    private readonly auditLogService;
    constructor(courseService: CourseService, auditLogService: AuditLogService);
    create(createCourseDto: CreateCourseDto, req: any): Promise<{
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
    }>;
    findAll(publishedOnly: string): import(".prisma/client").Prisma.PrismaPromise<({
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
    update(id: string, updateCourseDto: any, req: any): Promise<{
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
    }>;
    remove(id: string, req: any): Promise<{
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
    }>;
}
