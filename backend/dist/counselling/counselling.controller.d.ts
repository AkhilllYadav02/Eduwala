import { CounsellingService } from './counselling.service';
export declare class CounsellingController {
    private readonly counsellingService;
    constructor(counsellingService: CounsellingService);
    create(createCounsellorDto: any): Promise<{
        name: string;
        id: string;
        createdAt: Date;
        expertise: string;
        bio: string | null;
        available: boolean;
    }>;
    findAll(): Promise<({
        bookings: {
            id: string;
            createdAt: Date;
            userId: string;
            status: string;
            date: Date;
            notes: string | null;
            counsellorId: string;
        }[];
    } & {
        name: string;
        id: string;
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
        name: string;
        id: string;
        createdAt: Date;
        expertise: string;
        bio: string | null;
        available: boolean;
    }>;
}
