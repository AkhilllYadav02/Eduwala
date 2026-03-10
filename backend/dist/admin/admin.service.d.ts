import { PrismaService } from '../prisma.service';
import { Role } from '@prisma/client';
export declare class AdminService {
    private prisma;
    constructor(prisma: PrismaService);
    getDashboardStats(): Promise<{
        totalRevenue: number;
        totalUsers: number;
        totalCourses: number;
        totalTransactions: number;
        featuredCourses: number;
        totalCmsPages: number;
    }>;
    getAllUsers(page?: number, pageSize?: number): Promise<{
        data: {
            totalSpent: number;
            enrollmentCount: number;
            testsTaken: number;
            purchaseCount: number;
            id: string;
            name: string | null;
            createdAt: Date;
            role: import(".prisma/client").$Enums.Role;
            email: string | null;
            careerGoal: string | null;
            budgetRange: string | null;
            targetLocation: string | null;
            currentClass: string | null;
            medium: string | null;
            preferredLanguage: string | null;
            targetExam: string | null;
        }[];
        pagination: {
            currentPage: number;
            pageSize: number;
            totalItems: number;
            totalPages: number;
        };
    }>;
    getUserById(id: string): Promise<{
        totalSpent: number;
        enrollments: ({
            course: {
                id: string;
                title: string;
                price: number;
            };
        } & {
            id: string;
            userId: string;
            createdAt: Date;
            courseId: string;
        })[];
        testResults: {
            id: string;
            score: number;
            total: number;
            createdAt: Date;
            test: {
                title: string;
            };
        }[];
        transactions: {
            course: {
                title: string;
            } | null;
            id: string;
            status: string;
            createdAt: Date;
            amount: number;
        }[];
        id: string;
        updatedAt: Date;
        name: string | null;
        createdAt: Date;
        role: import(".prisma/client").$Enums.Role;
        email: string | null;
        phone: string | null;
        password: string | null;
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
    } | null>;
    getUserDemographics(): Promise<{
        totalUsers: number;
        careerGoals: {
            name: any;
            value: any;
        }[];
        targetExams: {
            name: any;
            value: any;
        }[];
        classes: {
            name: any;
            value: any;
        }[];
        mediums: {
            name: any;
            value: any;
        }[];
        locations: {
            name: any;
            value: any;
        }[];
        budgetRanges: {
            name: any;
            value: any;
        }[];
        leadDestinations: {
            name: any;
            value: any;
        }[];
    }>;
    deleteUser(id: string): Promise<{
        id: string;
        updatedAt: Date;
        name: string | null;
        createdAt: Date;
        role: import(".prisma/client").$Enums.Role;
        email: string | null;
        phone: string | null;
        password: string | null;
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
    }>;
    deleteBulkUsers(ids: string[]): Promise<import(".prisma/client").Prisma.BatchPayload>;
    updateUserRole(id: string, role: Role): Promise<{
        id: string;
        updatedAt: Date;
        name: string | null;
        createdAt: Date;
        role: import(".prisma/client").$Enums.Role;
        email: string | null;
        phone: string | null;
        password: string | null;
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
    }>;
    createUser(data: {
        email: string;
        password: string;
        name?: string;
        role?: Role;
    }): Promise<{
        id: string;
        name: string | null;
        createdAt: Date;
        role: import(".prisma/client").$Enums.Role;
        email: string | null;
    }>;
    resetUserPassword(id: string, newPassword: string): Promise<{
        id: string;
        name: string | null;
        role: import(".prisma/client").$Enums.Role;
        email: string | null;
    }>;
    getUserChurnAnalysis(): Promise<{
        summary: {
            totalUsers: number;
            totalStudents: number;
            churnedCount30Days: number;
            churnedCount60Days: number;
            churnedCount90Days: number;
            churnRate30Days: string;
            churnRate60Days: string;
            churnRate90Days: string;
            atRiskCount: number;
            atRiskPercentage: string;
            highValueChurnedCount: number;
        };
        atRiskUsers: {
            lastActivity: Date;
            id: string;
            name: string | null;
            createdAt: Date;
            email: string | null;
            careerGoal: string | null;
            targetExam: string | null;
            enrollments: {
                createdAt: Date;
            }[];
            testResults: {
                createdAt: Date;
            }[];
            transactions: {
                createdAt: Date;
            }[];
        }[];
        highValueChurned: {
            totalSpent: number;
            id: string;
            name: string | null;
            email: string | null;
            transactions: {
                amount: number;
            }[];
        }[];
    }>;
}
