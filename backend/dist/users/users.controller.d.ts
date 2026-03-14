import { UpdateUserDto } from './dto/update-user.dto';
import { UsersService } from './users.service';
export declare class UsersController {
    private readonly usersService;
    constructor(usersService: UsersService);
    getProfile(id: string): Promise<{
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
    updateProfile(id: string, data: UpdateUserDto, req: any): Promise<{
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
    updateCourseProgress(id: string, courseId: string, body: {
        progressPercent: number;
    }, req: any): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        userId: string;
        courseId: string;
        progressPercent: number;
        completedAt: Date | null;
        lastActivity: Date;
    }>;
    updateVideoProgress(id: string, videoId: string, body: {
        progressPercent: number;
    }, req: any): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        userId: string;
        progressPercent: number;
        completedAt: Date | null;
        videoId: string;
        lastWatchedAt: Date;
    }>;
    enrollCourse(id: string, courseId: string, req: any): Promise<{
        id: string;
        createdAt: Date;
        userId: string;
        courseId: string;
    }>;
}
