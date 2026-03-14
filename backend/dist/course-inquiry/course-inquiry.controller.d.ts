import { CourseInquiryService } from './course-inquiry.service';
export declare class CourseInquiryController {
    private readonly inquiryService;
    constructor(inquiryService: CourseInquiryService);
    create(req: any, body: {
        courseId: string;
        data: any;
    }): Promise<{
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
