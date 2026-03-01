import { AuthService } from './auth.service';
export declare class AuthController {
    private authService;
    constructor(authService: AuthService);
    login(body: any): Promise<{
        requiresTwoFactor: boolean;
        tempToken: string;
        message: string;
        access_token?: undefined;
        user?: undefined;
    } | {
        access_token: string;
        user: {
            id: any;
            email: any;
            name: any;
            role: any;
            permissions: string[];
        };
        requiresTwoFactor?: undefined;
        tempToken?: undefined;
        message?: undefined;
    }>;
    register(body: any): Promise<{
        id: string;
        updatedAt: Date;
        name: string | null;
        createdAt: Date;
        role: import(".prisma/client").$Enums.Role;
        email: string;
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
    forgotPassword(body: {
        email: string;
    }): Promise<{
        message: string;
    }>;
    resetPassword(body: {
        token: string;
        password: string;
    }): Promise<{
        message: string;
    }>;
    verify2FA(body: {
        tempToken: string;
        code: string;
    }): Promise<{
        access_token: string;
        user: {
            id: string;
            email: string;
            name: string | null;
            role: import(".prisma/client").$Enums.Role;
            permissions: string[];
        };
    }>;
    setup2FA(req: any): Promise<{
        secret: string;
        qrCode: string;
        backupCodes: string[];
        message: string;
    }>;
    verify2FASetup(req: any, body: {
        code: string;
        backupCodes: string[];
    }): Promise<{
        message: string;
    }>;
    get2FAStatus(req: any): Promise<{
        twoFactorEnabled: boolean;
        message: string;
    }>;
    disable2FA(req: any, body: {
        password: string;
    }): Promise<{
        message: string;
    }>;
    regenerateBackupCodes(req: any): Promise<{
        message: string;
        backupCodes: string[];
    }>;
    getProfile(req: any): any;
}
