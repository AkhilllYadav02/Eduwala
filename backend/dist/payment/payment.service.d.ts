import { PrismaService } from '../prisma.service';
export declare class PaymentService {
    private prisma;
    private razorpay;
    constructor(prisma: PrismaService);
    findAll(): Promise<({
        user: {
            name: string | null;
            email: string | null;
        };
        course: {
            title: string;
        } | null;
    } & {
        id: string;
        createdAt: Date;
        userId: string;
        courseId: string | null;
        status: string;
        amount: number;
        orderId: string;
        razorpayPaymentId: string | null;
    })[]>;
    findOne(id: string): Promise<({
        user: {
            name: string | null;
            image: string | null;
            careerGoal: string | null;
            budgetRange: string | null;
            targetLocation: string | null;
            currentClass: string | null;
            medium: string | null;
            preferredLanguage: string | null;
            targetExam: string | null;
            id: string;
            email: string | null;
            phone: string | null;
            password: string | null;
            role: import(".prisma/client").$Enums.Role;
            createdAt: Date;
            updatedAt: Date;
            visitSource: string | null;
            twoFactorEnabled: boolean;
            twoFactorSecret: string | null;
            twoFactorVerified: boolean;
            backupCodes: string[];
            lastLogin: Date | null;
        };
        course: {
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
        } | null;
    } & {
        id: string;
        createdAt: Date;
        userId: string;
        courseId: string | null;
        status: string;
        amount: number;
        orderId: string;
        razorpayPaymentId: string | null;
    }) | null>;
    createOrder(body: {
        amount: number;
        courseId?: string;
        userId: string;
        currency?: string;
    }): Promise<{
        orderId: any;
        amount: any;
        currency: any;
        transactionId: string;
        keyId: string | undefined;
    }>;
    verifyPayment(body: {
        razorpayOrderId: string;
        razorpayPaymentId: string;
        razorpaySignature: string;
        userId: string;
        courseId?: string;
    }): Promise<{
        success: boolean;
        message: string;
        transaction: import(".prisma/client").Prisma.BatchPayload;
    }>;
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
