import { PrismaService } from '../prisma.service';
export declare class UsersService {
    private prisma;
    constructor(prisma: PrismaService);
    create(data: any): Promise<{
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
    findByEmail(email: string): Promise<{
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
    findOne(id: string): Promise<{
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
    update(id: string, data: any): Promise<{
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
    getStudentStats(id: string): Promise<{
        currentCourses: number;
        aiTestsTaken: number;
        certificationCredits: number;
        learningHours: number;
    }>;
    getEnrolledCourses(id: string): Promise<({
        course: {
            progress: {
                progressPercent: number;
                completedAt: Date | null;
                lastActivity: Date;
            }[];
            sections: ({
                lessons: {
                    title: string;
                    duration: number | null;
                    videoUrl: string | null;
                    id: string;
                    createdAt: Date;
                    updatedAt: Date;
                    orderNumber: number;
                    sectionId: string;
                    isPreview: boolean;
                }[];
            } & {
                title: string;
                id: string;
                createdAt: Date;
                updatedAt: Date;
                courseId: string;
                isPublished: boolean;
                orderNumber: number;
            })[];
        } & {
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
        };
    } & {
        id: string;
        createdAt: Date;
        userId: string;
        courseId: string;
    })[]>;
    upsertCourseProgress(userId: string, courseId: string, progressPercent: number): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        userId: string;
        courseId: string;
        progressPercent: number;
        completedAt: Date | null;
        lastActivity: Date;
    }>;
    upsertVideoProgress(userId: string, videoId: string, progressPercent: number): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        userId: string;
        progressPercent: number;
        completedAt: Date | null;
        videoId: string;
        lastWatchedAt: Date;
    }>;
    enrollCourse(userId: string, courseId: string): Promise<{
        id: string;
        createdAt: Date;
        userId: string;
        courseId: string;
    }>;
}
