import { PrismaService } from '../prisma.service';
export declare class AnalyticsService {
    private prisma;
    constructor(prisma: PrismaService);
    getSystemHealth(): {
        memory: {
            total: number;
            free: number;
            used: number;
            percentage: string;
        };
        cpu: {
            loadAvg: number[];
            cores: number;
            usageText: string;
        };
        uptime: {
            system: number;
            process: number;
        };
        platform: NodeJS.Platform;
        timestamp: Date;
    };
    getDashboardStats(): Promise<{
        totalUsers: number;
        totalCourses: number;
        totalTransactions: number;
        totalRevenue: number;
        totalStudyLeads: number;
    }>;
    getRecentActivity(): Promise<({
        id: string;
        type: string;
        message: string;
        date: Date;
        amount: null;
    } | {
        id: string;
        type: string;
        message: string;
        date: Date;
        amount: number;
    })[]>;
    getRevenueAnalytics(days?: number): Promise<{
        date: string;
        displayDate: string;
        revenue: number;
    }[]>;
    getUserInsights(): Promise<{
        totalUsers: number;
        students: number;
        careerGoals: {
            name: string;
            value: number;
        }[];
        locations: {
            name: string;
            value: number;
        }[];
    }>;
    getCoursePerformance(): Promise<{
        id: string;
        title: string;
        enrollments: number;
        revenue: number;
        published: boolean;
    }[]>;
    getTestAnalytics(): Promise<{
        topicPerformance: {
            topic: string;
            avgMastery: number;
            attempts: number;
        }[];
        overallStats: {
            avgScore: number;
            totalTestsTaken: number;
        };
    }>;
    getDetailedRevenue(): Promise<{
        courseId: string | null;
        courseName: string;
        revenue: number;
    }[]>;
    getFinancialDashboard(): Promise<{
        summary: {
            totalRevenue: number;
            totalTransactions: number;
            failedTransactions: number;
            averageOrderValue: number;
            averageCustomerLifetimeValue: number;
            conversionRate: number;
            totalCustomers: number;
            estimatedAiCost: number;
            estimatedHostingCost: number;
            profitMargin: string;
        };
        byStatus: {
            status: string;
            count: number;
            amount: number;
        }[];
        topCustomers: {
            userId: string;
            name: string;
            totalSpent: number;
        }[];
        revenueByCourse: {
            courseId: string | null;
            courseName: string;
            revenue: number;
            transactions: number;
        }[];
    }>;
    getAlerts(): Promise<{
        severity: string;
        message: string;
        type: string;
    }[]>;
    getEngagementMetrics(): Promise<{
        summary: {
            dau: number;
            wau: number;
            mau: number;
            dauWauRatio: string;
            wauMauRatio: string;
            testActivationRate: string;
            enrollmentActivationRate: string;
            newUsersThisWeek: number;
            newUsersThisMonth: number;
            retainedFromPreviousWeek: number;
            totalStudents: number;
            enrollmentRate: string;
            weeklyRetentionRate: string;
            monthlyRetentionRate: string;
        };
        dauTrend: {
            date: string;
            value: number;
        }[];
        testAttemptsTrend: {
            date: string;
            value: number;
        }[];
        registrationTrend: {
            date: string;
            value: number;
        }[];
    }>;
}
