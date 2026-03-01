import { PaymentService } from './payment.service';
export declare class PaymentController {
    private readonly paymentService;
    constructor(paymentService: PaymentService);
    findAll(): Promise<({
        user: {
            name: string | null;
            email: string;
        };
        course: {
            title: string;
        } | null;
    } & {
        id: string;
        status: string;
        userId: string;
        createdAt: Date;
        amount: number;
        orderId: string;
        razorpayPaymentId: string | null;
        courseId: string | null;
    })[]>;
    findOne(id: string): Promise<({
        user: {
            id: string;
            updatedAt: Date;
            name: string | null;
            createdAt: Date;
            role: import(".prisma/client").$Enums.Role;
            email: string;
            password: string;
            careerGoal: string | null;
            budgetRange: string | null;
            targetLocation: string | null;
            currentClass: string | null;
            medium: string | null;
            preferredLanguage: string | null;
            targetExam: string | null;
            visitSource: string | null;
            twoFactorEnabled: boolean;
            twoFactorSecret: string | null;
            twoFactorVerified: boolean;
            backupCodes: string[];
            lastLogin: Date | null;
        };
        course: {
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
        } | null;
    } & {
        id: string;
        status: string;
        userId: string;
        createdAt: Date;
        amount: number;
        orderId: string;
        razorpayPaymentId: string | null;
        courseId: string | null;
    }) | null>;
    getPaymentHealth(): Promise<{
        summary: {
            totalTransactions: number;
            successfulTransactions: number;
            failedTransactions: number;
            successRate: number;
            failureRate: number;
            last30DaysSuccessRate: number;
        };
        statusDistribution: {
            status: string;
            count: any;
            amount: any;
        }[];
        transactionSizeDistribution: {
            size: string;
            count: number;
        }[];
        paymentMethodInsights: {
            razorpay: number;
            direct: number;
            razorpayPercentage: number;
        };
    }>;
}
