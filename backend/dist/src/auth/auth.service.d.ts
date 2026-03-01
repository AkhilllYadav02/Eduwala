import { UsersService } from '../users/users.service';
import { JwtService } from '@nestjs/jwt';
import { MailerService } from '../mailer/mailer.service';
import { TwoFactorService } from './2fa.service';
import { PrismaService } from '../prisma.service';
import { RolesService } from '../roles/roles.service';
export declare class AuthService {
    private usersService;
    private jwtService;
    private mailerService;
    private twoFactorService;
    private prisma;
    private rolesService;
    constructor(usersService: UsersService, jwtService: JwtService, mailerService: MailerService, twoFactorService: TwoFactorService, prisma: PrismaService, rolesService: RolesService);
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
            email: string;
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
    forgotPassword(email: string): Promise<{
        message: string;
    }>;
    resetPassword(token: string, pass: string): Promise<{
        message: string;
    }>;
}
