"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
var OtpService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.OtpService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma.service");
const axios_1 = __importDefault(require("axios"));
const MC_BASE = 'https://cpaas.messagecentral.com';
let OtpService = OtpService_1 = class OtpService {
    prisma;
    logger = new common_1.Logger(OtpService_1.name);
    constructor(prisma) {
        this.prisma = prisma;
    }
    async sendOtp(phone) {
        await this.prisma.otpCode.deleteMany({ where: { phone } });
        const customerId = process.env.MC_CUSTOMER_ID;
        const authToken = process.env.MC_AUTH_TOKEN;
        const expiresAt = new Date(Date.now() + 10 * 60 * 1000);
        if (!customerId || !authToken) {
            const devCode = this.generateFallbackOtp();
            this.logger.warn(`[DEV MODE — No MC credentials] OTP for ${phone}: ${devCode}`);
            await this.prisma.otpCode.create({
                data: { phone, code: devCode, verificationId: null, expiresAt },
            });
            return;
        }
        try {
            const response = await axios_1.default.post(`${MC_BASE}/verification/v2/verification/send`, {}, {
                params: {
                    countryCode: '91',
                    customerId,
                    flowType: 'SMS',
                    mobileNumber: phone,
                    otpLength: 6,
                },
                headers: {
                    authToken,
                },
            });
            const verificationId = response.data?.data?.verificationId ??
                response.data?.verificationId ??
                null;
            if (!verificationId) {
                this.logger.error('MC sendOtp response (no verificationId):', response.data);
                throw new common_1.InternalServerErrorException('Failed to send OTP via Message Central');
            }
            this.logger.log(`OTP sent via Message Central to ${phone}, verificationId: ${verificationId}`);
            await this.prisma.otpCode.create({
                data: {
                    phone,
                    code: '',
                    verificationId,
                    expiresAt,
                },
            });
        }
        catch (err) {
            if (err instanceof common_1.InternalServerErrorException)
                throw err;
            this.logger.error(`MC sendOtp error for ${phone}:`, err?.response?.data ?? err?.message);
            throw new common_1.InternalServerErrorException('Failed to send OTP. Please try again.');
        }
    }
    async verifyOtp(phone, code) {
        const record = await this.prisma.otpCode.findFirst({
            where: {
                phone,
                expiresAt: { gt: new Date() },
            },
        });
        if (!record) {
            this.logger.warn(`No valid OTP record found for phone: ${phone}`);
            return false;
        }
        const customerId = process.env.MC_CUSTOMER_ID;
        const authToken = process.env.MC_AUTH_TOKEN;
        if (!customerId || !authToken || !record.verificationId) {
            const isValid = record.code === code;
            if (isValid) {
                await this.prisma.otpCode.delete({ where: { id: record.id } });
            }
            return isValid;
        }
        try {
            const response = await axios_1.default.get(`${MC_BASE}/verification/v2/verification/validateOtp`, {
                params: {
                    verificationId: record.verificationId,
                    customerId,
                    code,
                },
                headers: {
                    authToken,
                },
            });
            const responseCode = response.data?.responseCode;
            const isValid = responseCode === 200 ||
                responseCode === '200' ||
                response.data?.message?.toUpperCase() === 'SUCCESS';
            this.logger.log(`MC validateOtp for ${phone}: responseCode=${responseCode}, valid=${isValid}`);
            if (isValid) {
                await this.prisma.otpCode.delete({ where: { id: record.id } });
            }
            return isValid;
        }
        catch (err) {
            this.logger.error(`MC validateOtp error for ${phone}:`, err?.response?.data ?? err?.message);
            return false;
        }
    }
    generateFallbackOtp() {
        return Math.floor(100000 + Math.random() * 900000).toString();
    }
};
exports.OtpService = OtpService;
exports.OtpService = OtpService = OtpService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], OtpService);
//# sourceMappingURL=otp.service.js.map