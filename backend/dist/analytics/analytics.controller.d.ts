import { AnalyticsService } from './analytics.service';
export declare class AnalyticsController {
    private readonly analyticsService;
    constructor(analyticsService: AnalyticsService);
    getStats(): Promise<{
        totalUsers: number;
        totalCourses: number;
        totalTransactions: number;
        totalRevenue: number;
        totalStudyLeads: number;
    }>;
    getPublicStats(): Promise<{
        totalUsers: number;
        totalCourses: number;
    }>;
    getActivity(): Promise<({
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
    getRevenue(days?: string): Promise<{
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
    getAlerts(): Promise<{
        severity: string;
        message: string;
        type: string;
    }[]>;
}
