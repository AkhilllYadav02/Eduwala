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
            name: string | null;
            careerGoal: string | null;
            budgetRange: string | null;
            targetLocation: string | null;
            currentClass: string | null;
            medium: string | null;
            preferredLanguage: string | null;
            targetExam: string | null;
            id: string;
            email: string | null;
            role: import(".prisma/client").$Enums.Role;
            createdAt: Date;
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
                title: string;
                price: number;
                id: string;
            };
        } & {
            id: string;
            createdAt: Date;
            userId: string;
            courseId: string;
        })[];
        testResults: {
            id: string;
            createdAt: Date;
            score: number;
            total: number;
            test: {
                title: string;
            };
        }[];
        transactions: {
            id: string;
            createdAt: Date;
            course: {
                title: string;
            } | null;
            status: string;
            amount: number;
        }[];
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
    }>;
    deleteBulkUsers(ids: string[]): Promise<import(".prisma/client").Prisma.BatchPayload>;
    updateUserRole(id: string, role: Role): Promise<{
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
    }>;
    createUser(data: {
        email: string;
        password: string;
        name?: string;
        role?: Role;
    }): Promise<{
        name: string | null;
        id: string;
        email: string | null;
        role: import(".prisma/client").$Enums.Role;
        createdAt: Date;
    }>;
    resetUserPassword(id: string, newPassword: string): Promise<{
        name: string | null;
        id: string;
        email: string | null;
        role: import(".prisma/client").$Enums.Role;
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
            name: string | null;
            careerGoal: string | null;
            targetExam: string | null;
            id: string;
            email: string | null;
            createdAt: Date;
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
            name: string | null;
            id: string;
            email: string | null;
            transactions: {
                amount: number;
            }[];
        }[];
    }>;
}
