import { PrismaService } from '../prisma.service';
export declare class CourseInquiryService {
    private prisma;
    constructor(prisma: PrismaService);
    create(userId: string, courseId: string, data: any): Promise<{
        id: string;
        createdAt: Date;
        data: import("@prisma/client/runtime/library").JsonValue;
        userId: string;
        courseId: string;
    }>;
    findByCourse(courseId: string): Promise<({
        user: {
            name: string | null;
            email: string | null;
            phone: string | null;
        };
    } & {
        id: string;
        createdAt: Date;
        data: import("@prisma/client/runtime/library").JsonValue;
        userId: string;
        courseId: string;
    })[]>;
    findAll(): Promise<({
        user: {
            name: string | null;
            email: string | null;
        };
        course: {
            title: string;
        };
    } & {
        id: string;
        createdAt: Date;
        data: import("@prisma/client/runtime/library").JsonValue;
        userId: string;
        courseId: string;
    })[]>;
}
