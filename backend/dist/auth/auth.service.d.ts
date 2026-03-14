import { UsersService } from '../users/users.service';
import { JwtService } from '@nestjs/jwt';
import { MailerService } from '../mailer/mailer.service';
import { TwoFactorService } from './2fa.service';
import { PrismaService } from '../prisma.service';
import { RolesService } from '../roles/roles.service';
import { OtpService } from './otp.service';
export declare class AuthService {
    private usersService;
    private jwtService;
    private mailerService;
    private twoFactorService;
    private prisma;
    private rolesService;
    private otpService;
    constructor(usersService: UsersService, jwtService: JwtService, mailerService: MailerService, twoFactorService: TwoFactorService, prisma: PrismaService, rolesService: RolesService, otpService: OtpService);
    validateUser(email: string, pass: string): Promise<any>;
    login(user: any): Promise<{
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
    check2FAStatus(userId: string): Promise<{
        twoFactorEnabled: boolean;
        message: string;
    }>;
    verifyTwoFactorAndLogin(tempToken: string, totpCode: string): Promise<{
        access_token: string;
        user: {
            id: string;
            email: string | null;
            name: string | null;
            role: import(".prisma/client").$Enums.Role;
            permissions: string[];
        };
    }>;
    setup2FA(userId: string, email: string): Promise<{
        secret: string;
        qrCode: string;
        backupCodes: string[];
        message: string;
    }>;
    verify2FASetup(userId: string, totpCode: string, backupCodes: string[]): Promise<{
        message: string;
    }>;
    disable2FA(userId: string): Promise<void>;
    regenerateBackupCodes(userId: string): Promise<string[]>;
    validatePassword(email: string, password: string): Promise<boolean>;
    register(data: any): Promise<{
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
    sendStudentOtp(phone: string): Promise<{
        message: string;
    }>;
    verifyStudentOtp(phone: string, code: string): Promise<{
        access_token: string;
        user: any;
    }>;
    forgotPassword(email: string): Promise<{
        message: string;
    }>;
    resetPassword(token: string, pass: string): Promise<{
        message: string;
    }>;
    googleLogin(data: {
        email: string;
        name: string;
        image?: string;
        googleId: string;
    }): Promise<{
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
}
