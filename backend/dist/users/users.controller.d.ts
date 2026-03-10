import { UpdateUserDto } from './dto/update-user.dto';
import { UsersService } from './users.service';
export declare class UsersController {
    private readonly usersService;
    constructor(usersService: UsersService);
    getProfile(id: string): Promise<{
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
    updateProfile(id: string, data: UpdateUserDto, req: any): Promise<{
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
    updateCourseProgress(id: string, courseId: string, body: {
        progressPercent: number;
    }, req: any): Promise<{
        id: string;
        updatedAt: Date;
        userId: string;
        createdAt: Date;
        courseId: string;
        progressPercent: number;
        completedAt: Date | null;
        lastActivity: Date;
    }>;
    updateVideoProgress(id: string, videoId: string, body: {
        progressPercent: number;
    }, req: any): Promise<{
        id: string;
        updatedAt: Date;
        userId: string;
        createdAt: Date;
        progressPercent: number;
        completedAt: Date | null;
        videoId: string;
        lastWatchedAt: Date;
    }>;
    enrollCourse(id: string, courseId: string, req: any): Promise<{
        id: string;
        userId: string;
        createdAt: Date;
        courseId: string;
    }>;
}
