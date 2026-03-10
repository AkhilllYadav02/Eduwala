import { PrismaService } from '../prisma.service';
export declare class UsersService {
    private prisma;
    constructor(prisma: PrismaService);
    create(data: any): Promise<{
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
    findByEmail(email: string): Promise<{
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
    findOne(id: string): Promise<{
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
    update(id: string, data: any): Promise<{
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
    getStudentStats(id: string): Promise<{
        currentCourses: number;
        aiTestsTaken: number;
        certificationCredits: number;
        learningHours: number;
    }>;
    getEnrolledCourses(id: string): Promise<({
        course: {
            sections: ({
                lessons: {
                    id: string;
                    updatedAt: Date;
                    createdAt: Date;
                    title: string;
                    duration: number | null;
                    orderNumber: number;
                    sectionId: string;
                    videoUrl: string | null;
                    isPreview: boolean;
                }[];
            } & {
                id: string;
                updatedAt: Date;
                createdAt: Date;
                title: string;
                courseId: string;
                isPublished: boolean;
                orderNumber: number;
            })[];
            progress: {
                progressPercent: number;
                completedAt: Date | null;
                lastActivity: Date;
            }[];
        } & {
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
        };
    } & {
        id: string;
        userId: string;
        createdAt: Date;
        courseId: string;
    })[]>;
    upsertCourseProgress(userId: string, courseId: string, progressPercent: number): Promise<{
        id: string;
        updatedAt: Date;
        userId: string;
        createdAt: Date;
        courseId: string;
        progressPercent: number;
        completedAt: Date | null;
        lastActivity: Date;
    }>;
    upsertVideoProgress(userId: string, videoId: string, progressPercent: number): Promise<{
        id: string;
        updatedAt: Date;
        userId: string;
        createdAt: Date;
        progressPercent: number;
        completedAt: Date | null;
        videoId: string;
        lastWatchedAt: Date;
    }>;
    enrollCourse(userId: string, courseId: string): Promise<{
        id: string;
        userId: string;
        createdAt: Date;
        courseId: string;
    }>;
}
