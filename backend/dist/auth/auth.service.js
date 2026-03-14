"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthService = void 0;
const common_1 = require("@nestjs/common");
const users_service_1 = require("../users/users.service");
const jwt_1 = require("@nestjs/jwt");
const bcrypt = __importStar(require("bcryptjs"));
const mailer_service_1 = require("../mailer/mailer.service");
const _2fa_service_1 = require("./2fa.service");
const prisma_service_1 = require("../prisma.service");
const roles_service_1 = require("../roles/roles.service");
const otp_service_1 = require("./otp.service");
let AuthService = class AuthService {
    usersService;
    jwtService;
    mailerService;
    twoFactorService;
    prisma;
    rolesService;
    otpService;
    constructor(usersService, jwtService, mailerService, twoFactorService, prisma, rolesService, otpService) {
        this.usersService = usersService;
        this.jwtService = jwtService;
        this.mailerService = mailerService;
        this.twoFactorService = twoFactorService;
        this.prisma = prisma;
        this.rolesService = rolesService;
        this.otpService = otpService;
    }
    async validateUser(email, pass) {
        console.log('🔍 [AUTH] Validating user:', email);
        const user = await this.usersService.findByEmail(email);
        if (!user) {
            console.log('❌ [AUTH] User not found:', email);
            return null;
        }
        console.log('✅ [AUTH] User found:', {
            id: user.id,
            email: user.email,
            hasPassword: !!user.password,
            passwordLength: user.password?.length,
        });
        if (!user.password) {
            console.log('❌ [AUTH] Staff user has no password set:', email);
            return null;
        }
        const isPasswordValid = await bcrypt.compare(pass, user.password);
        console.log('🔐 [AUTH] Password comparison result:', isPasswordValid);
        if (isPasswordValid) {
            const { password: _unused, ...result } = user;
            console.log('✅ [AUTH] Validation successful for:', email);
            return result;
        }
        console.log('❌ [AUTH] Invalid password for:', email);
        return null;
    }
    async login(user) {
        const permissions = await this.rolesService.getPermissionsForRole(user.role);
        const payload = {
            email: user.email,
            sub: user.id,
            role: user.role,
            permissions,
        };
        if (user.twoFactorEnabled) {
            const tempToken = this.jwtService.sign({ ...payload, temp: true }, { expiresIn: '5m' });
            return {
                requiresTwoFactor: true,
                tempToken,
                message: 'Please verify with your authenticator app',
            };
        }
        return {
            access_token: this.jwtService.sign(payload),
            user: {
                id: user.id,
                email: user.email,
                name: user.name,
                role: user.role,
                permissions,
            },
        };
    }
    async check2FAStatus(userId) {
        const user = await this.usersService.findOne(userId);
        return {
            twoFactorEnabled: user?.twoFactorEnabled || false,
            message: user?.twoFactorEnabled ? '2FA is enabled' : '2FA is not enabled',
        };
    }
    async verifyTwoFactorAndLogin(tempToken, totpCode) {
        try {
            const decoded = this.jwtService.verify(tempToken);
            if (!decoded.temp) {
                throw new common_1.UnauthorizedException('Invalid token');
            }
            const user = await this.usersService.findByEmail(decoded.email);
            if (!user || !user.twoFactorSecret) {
                throw new common_1.UnauthorizedException('User not found or 2FA not setup');
            }
            console.log('🔐 [2FA] Verifying token for:', user.email);
            console.log('🔑 [2FA] Secret length:', user.twoFactorSecret.length);
            console.log('🔢 [2FA] Token (received):', totpCode);
            const cleanCode = totpCode.replace(/\s/g, '');
            console.log('🔢 [2FA] Token (cleaned):', cleanCode);
            const isValid = this.twoFactorService.verifyToken(user.twoFactorSecret, cleanCode);
            console.log('✅ [2FA] Verification result:', isValid);
            if (!isValid) {
                throw new common_1.UnauthorizedException('Invalid 2FA code (Verification failed)');
            }
            await this.prisma.user.update({
                where: { id: user.id },
                data: { twoFactorVerified: true },
            });
            const permissions = await this.rolesService.getPermissionsForRole(user.role);
            const payload = {
                email: user.email,
                sub: user.id,
                role: user.role,
                permissions,
            };
            return {
                access_token: this.jwtService.sign(payload),
                user: {
                    id: user.id,
                    email: user.email,
                    name: user.name,
                    role: user.role,
                    permissions,
                },
            };
        }
        catch (error) {
            if (error instanceof common_1.UnauthorizedException) {
                throw error;
            }
            throw new common_1.UnauthorizedException('Invalid or expired token');
        }
    }
    async setup2FA(userId, email) {
        try {
            const { secret } = await this.twoFactorService.generateSecret(email);
            const qrCode = await this.twoFactorService.generateQRCode(secret, email);
            const backupCodes = this.twoFactorService.generateBackupCodes(10);
            await this.prisma.user.update({
                where: { id: userId },
                data: {
                    twoFactorSecret: secret,
                    twoFactorVerified: false,
                },
            });
            return {
                secret,
                qrCode,
                backupCodes,
                message: 'Scan the QR code with your authenticator app and enter the code to complete setup',
            };
        }
        catch (error) {
            console.error('Error in setup2FA:', error);
            throw new Error('Failed to setup 2FA');
        }
    }
    async verify2FASetup(userId, totpCode, backupCodes) {
        try {
            const user = await this.usersService.findOne(userId);
            if (!user) {
                throw new common_1.NotFoundException('User not found');
            }
            const secret = user.twoFactorSecret;
            if (!secret) {
                throw new common_1.UnauthorizedException('2FA setup not initiated. Please start setup first.');
            }
            const isValid = this.twoFactorService.verifyToken(secret, totpCode);
            if (!isValid) {
                throw new common_1.UnauthorizedException('Invalid verification code');
            }
            let hashedCodes;
            try {
                hashedCodes = this.twoFactorService.hashBackupCodes(backupCodes);
            }
            catch (e) {
                console.error('Error hashing backup codes', e);
                throw new Error('Failed to setup 2FA');
            }
            await this.prisma.user.update({
                where: { id: userId },
                data: {
                    twoFactorEnabled: true,
                    twoFactorSecret: secret,
                    twoFactorVerified: true,
                    backupCodes: hashedCodes,
                },
            });
            return { message: 'Two-factor authentication enabled successfully' };
        }
        catch (error) {
            if (error instanceof common_1.UnauthorizedException ||
                error instanceof common_1.NotFoundException) {
                throw error;
            }
            throw new Error('Failed to setup 2FA');
        }
    }
    async disable2FA(userId) {
        await this.prisma.user.update({
            where: { id: userId },
            data: {
                twoFactorEnabled: false,
                twoFactorSecret: null,
                twoFactorVerified: false,
                backupCodes: [],
            },
        });
    }
    async regenerateBackupCodes(userId) {
        const newCodes = this.twoFactorService.generateBackupCodes(10);
        const hashedCodes = this.twoFactorService.hashBackupCodes(newCodes);
        await this.prisma.user.update({
            where: { id: userId },
            data: { backupCodes: hashedCodes },
        });
        return newCodes;
    }
    async validatePassword(email, password) {
        const user = await this.usersService.findByEmail(email);
        if (!user || !user.password) {
            return false;
        }
        return await bcrypt.compare(password, user.password);
    }
    async register(data) {
        const existingUser = await this.usersService.findByEmail(data.email);
        if (existingUser) {
            throw new common_1.ConflictException('Email already exists');
        }
        const hashedPassword = await bcrypt.hash(data.password, 10);
        const user = await this.usersService.create({
            ...data,
            role: 'STUDENT',
            password: hashedPassword,
        });
        const { password, ...result } = user;
        return result;
    }
    async sendStudentOtp(phone) {
        const clean = phone.replace(/\D/g, '');
        if (clean.length < 10) {
            throw new common_1.BadRequestException('Invalid phone number');
        }
        await this.otpService.sendOtp(clean);
        return { message: 'OTP sent successfully' };
    }
    async verifyStudentOtp(phone, code) {
        const clean = phone.replace(/\D/g, '');
        const valid = await this.otpService.verifyOtp(clean, code);
        if (!valid) {
            throw new common_1.UnauthorizedException('Invalid or expired OTP');
        }
        let user = await this.prisma.user.findUnique({ where: { phone: clean } });
        if (!user) {
            user = await this.prisma.user.create({
                data: {
                    phone: clean,
                    role: 'STUDENT',
                    careerGoal: '',
                    budgetRange: '0-5000',
                    targetLocation: 'India',
                },
            });
        }
        await this.prisma.user.update({
            where: { id: user.id },
            data: { lastLogin: new Date() },
        });
        const permissions = await this.rolesService.getPermissionsForRole(user.role);
        const payload = {
            sub: user.id,
            phone: user.phone,
            role: user.role,
            permissions,
        };
        return {
            access_token: this.jwtService.sign(payload),
            user: {
                id: user.id,
                phone: user.phone,
                name: user.name,
                role: user.role,
                permissions,
            },
        };
    }
    async forgotPassword(email) {
        const user = await this.usersService.findByEmail(email);
        if (!user || !user.email) {
            throw new common_1.NotFoundException('User not found or no email associated');
        }
        const payload = { email: user.email, sub: user.id };
        const token = this.jwtService.sign(payload, { expiresIn: '15m' });
        const resetLink = `${process.env.FRONTEND_URL}/reset-password?token=${token}`;
        await this.mailerService.sendMail({
            to: user.email,
            subject: 'Password Reset',
            html: `
                <h1>Password Reset</h1>
                <p>Click the link below to reset your password.</p>
                <a href="${resetLink}">${resetLink}</a>
            `,
        });
        return { message: 'Password reset link sent to your email.' };
    }
    async resetPassword(token, pass) {
        try {
            const payload = this.jwtService.verify(token);
            const hashedPassword = await bcrypt.hash(pass, 10);
            await this.usersService.update(payload.sub, {
                password: hashedPassword,
            });
            return { message: 'Password has been reset successfully.' };
        }
        catch (error) {
            throw new common_1.UnauthorizedException('Invalid or expired token');
        }
    }
    async googleLogin(data) {
        console.log('🌐 [AUTH] Google Login for:', data.email);
        let user = await this.prisma.user.findUnique({
            where: { email: data.email },
        });
        if (!user) {
            console.log('🆕 [AUTH] Creating new student from Google:', data.email);
            user = await this.prisma.user.create({
                data: {
                    email: data.email,
                    name: data.name,
                    image: data.image,
                    role: 'STUDENT',
                    careerGoal: '',
                    budgetRange: '0-5000',
                    targetLocation: 'India',
                },
            });
        }
        else {
            console.log('🔄 [AUTH] Updating existing user from Google:', data.email);
            if (data.image && !user.image) {
                await this.prisma.user.update({
                    where: { id: user.id },
                    data: { image: data.image },
                });
            }
        }
        await this.prisma.user.update({
            where: { id: user.id },
            data: { lastLogin: new Date() },
        });
        return this.login(user);
    }
};
exports.AuthService = AuthService;
exports.AuthService = AuthService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [users_service_1.UsersService,
        jwt_1.JwtService,
        mailer_service_1.MailerService,
        _2fa_service_1.TwoFactorService,
        prisma_service_1.PrismaService,
        roles_service_1.RolesService,
        otp_service_1.OtpService])
], AuthService);
//# sourceMappingURL=auth.service.js.map