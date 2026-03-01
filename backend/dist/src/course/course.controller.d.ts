import { CourseService } from './course.service';
import { CreateCourseDto } from './dto/create-course.dto';
import { AuditLogService } from '../audit/audit-log.service';
export declare class CourseController {
    private readonly courseService;
    private readonly auditLogService;
    constructor(courseService: CourseService, auditLogService: AuditLogService);
    create(createCourseDto: CreateCourseDto, req: any): Promise<{
        category: string;
        id: string;
        updatedAt: Date;
        createdAt: Date;
        title: string;
        description: string;
        price: number;
        categoryId: string | null;
        thumbnail: string | null;
        instructor: string;
        published: boolean;
        isFeatured: boolean;
    }>;
    findAll(publishedOnly: string): import(".prisma/client").Prisma.PrismaPromise<({
        _count: {
            enrollments: number;
        };
    } & {
        category: string;
        id: string;
        updatedAt: Date;
        createdAt: Date;
        title: string;
        description: string;
        price: number;
        categoryId: string | null;
        thumbnail: string | null;
        instructor: string;
        published: boolean;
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
                id: string;
                title: string;
                url: string;
                moduleId: string;
            }[];
        } & {
            id: string;
            title: string;
            courseId: string;
        })[];
    } & {
        category: string;
        id: string;
        updatedAt: Date;
        createdAt: Date;
        title: string;
        description: string;
        price: number;
        categoryId: string | null;
        thumbnail: string | null;
        instructor: string;
        published: boolean;
        isFeatured: boolean;
    }) | null, null, import("@prisma/client/runtime/library").DefaultArgs, import(".prisma/client").Prisma.PrismaClientOptions>;
    update(id: string, updateCourseDto: any, req: any): Promise<{
        category: string;
        id: string;
        updatedAt: Date;
        createdAt: Date;
        title: string;
        description: string;
        price: number;
        categoryId: string | null;
        thumbnail: string | null;
        instructor: string;
        published: boolean;
        isFeatured: boolean;
    }>;
    remove(id: string, req: any): Promise<{
        category: string;
        id: string;
        updatedAt: Date;
        createdAt: Date;
        title: string;
        description: string;
        price: number;
        categoryId: string | null;
        thumbnail: string | null;
        instructor: string;
        published: boolean;
        isFeatured: boolean;
    }>;
}
