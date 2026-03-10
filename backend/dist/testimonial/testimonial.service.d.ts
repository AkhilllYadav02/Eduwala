import { TestimonialStatus } from '@prisma/client';
import { PrismaService } from '../prisma.service';
import { CreateTestimonialDto } from './dto/create-testimonial.dto';
import { UpdateTestimonialStatusDto } from './dto/update-testimonial-status.dto';
export declare class TestimonialService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    create(userId: string, dto: CreateTestimonialDto): Promise<{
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
    getMine(userId: string): Promise<{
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
    updateStatus(id: string, dto: UpdateTestimonialStatusDto, adminId: string): Promise<{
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
