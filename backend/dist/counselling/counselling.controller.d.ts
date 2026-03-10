import { CounsellingService } from './counselling.service';
export declare class CounsellingController {
    private readonly counsellingService;
    constructor(counsellingService: CounsellingService);
    create(createCounsellorDto: any): Promise<{
        id: string;
        name: string;
        createdAt: Date;
        expertise: string;
        bio: string | null;
        available: boolean;
    }>;
    findAll(): Promise<({
        bookings: {
            id: string;
            status: string;
            date: Date;
            userId: string;
            createdAt: Date;
            notes: string | null;
            counsellorId: string;
        }[];
    } & {
        id: string;
        name: string;
        createdAt: Date;
        expertise: string;
        bio: string | null;
        available: boolean;
    })[]>;
    getCounsellorPerformance(): Promise<{
        summary: {
            totalCounsellors: number;
            totalBookings: number;
            totalCompleted: number;
            avgCompletionRate: number;
            activeCounsellors: number;
        };
        counsellorMetrics: {
            id: string;
            name: string;
            expertise: string;
            available: boolean;
            totalBookings: number;
            completedBookings: number;
            cancelledBookings: number;
            pendingBookings: number;
            completionRate: number;
            cancellationRate: number;
            utilizationRate: number;
        }[];
        statusDistribution: {
            status: string;
            count: number;
        }[];
        topPerformers: {
            id: string;
            name: string;
            expertise: string;
            available: boolean;
            totalBookings: number;
            completedBookings: number;
            cancelledBookings: number;
            pendingBookings: number;
            completionRate: number;
            cancellationRate: number;
            utilizationRate: number;
        }[];
        expertiseDistribution: {
            expertise: string;
            count: number;
            totalBookings: number;
        }[];
    }>;
    remove(id: string): Promise<{
        id: string;
        name: string;
        createdAt: Date;
        expertise: string;
        bio: string | null;
        available: boolean;
    }>;
}
