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
    googleCallback(body: any): Promise<{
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
    studentSendOtp(body: {
        phone: string;
    }): Promise<{
        message: string;
    }>;
    studentVerifyOtp(body: {
        phone: string;
        code: string;
    }): Promise<{
        access_token: string;
        user: any;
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
            email: string | null;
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
