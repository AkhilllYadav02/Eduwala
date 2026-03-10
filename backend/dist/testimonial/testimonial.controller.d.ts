import { TestimonialStatus } from '@prisma/client';
import { CreateTestimonialDto } from './dto/create-testimonial.dto';
import { UpdateTestimonialStatusDto } from './dto/update-testimonial-status.dto';
import { TestimonialService } from './testimonial.service';
export declare class TestimonialController {
    private readonly testimonialService;
    constructor(testimonialService: TestimonialService);
    getApprovedPublic(): Promise<({
        user: {
            name: string | null;
            currentClass: string | null;
        };
    } & {
        id: string;
        updatedAt: Date;
        status: import(".prisma/client").$Enums.TestimonialStatus;
        userId: string;
        createdAt: Date;
        adminNote: string | null;
        quote: string;
        rating: number;
        approvedBy: string | null;
        approvedAt: Date | null;
    })[]>;
    create(req: any, dto: CreateTestimonialDto): Promise<{
        user: {
            name: string | null;
            currentClass: string | null;
        };
    } & {
        id: string;
        updatedAt: Date;
        status: import(".prisma/client").$Enums.TestimonialStatus;
        userId: string;
        createdAt: Date;
        adminNote: string | null;
        quote: string;
        rating: number;
        approvedBy: string | null;
        approvedAt: Date | null;
    }>;
    getMine(req: any): Promise<{
        id: string;
        updatedAt: Date;
        status: import(".prisma/client").$Enums.TestimonialStatus;
        userId: string;
        createdAt: Date;
        adminNote: string | null;
        quote: string;
        rating: number;
        approvedBy: string | null;
        approvedAt: Date | null;
    }[]>;
    getForAdmin(status?: TestimonialStatus): Promise<({
        user: {
            id: string;
            name: string | null;
            email: string | null;
            currentClass: string | null;
        };
    } & {
        id: string;
        updatedAt: Date;
        status: import(".prisma/client").$Enums.TestimonialStatus;
        userId: string;
        createdAt: Date;
        adminNote: string | null;
        quote: string;
        rating: number;
        approvedBy: string | null;
        approvedAt: Date | null;
    })[]>;
    updateStatus(req: any, dto: UpdateTestimonialStatusDto, id: string): Promise<{
        user: {
            id: string;
            name: string | null;
            email: string | null;
            currentClass: string | null;
        };
    } & {
        id: string;
        updatedAt: Date;
        status: import(".prisma/client").$Enums.TestimonialStatus;
        userId: string;
        createdAt: Date;
        adminNote: string | null;
        quote: string;
        rating: number;
        approvedBy: string | null;
        approvedAt: Date | null;
    }>;
}
