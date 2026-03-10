import { Injectable, Logger, InternalServerErrorException } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import axios from 'axios';

const MC_BASE = 'https://cpaas.messagecentral.com';

@Injectable()
export class OtpService {
    private readonly logger = new Logger(OtpService.name);

    constructor(private prisma: PrismaService) { }

    // ─────────────────────────────────────────────────────────────────
    // Send OTP
    // ─────────────────────────────────────────────────────────────────

    /**
     * Send a 6-digit OTP via Message Central Verify Now API.
     * Stores the returned verificationId in OtpCode so it can be used in verify step.
     * Falls back to console logging if MC credentials are not set (DEV MODE).
     */
    async sendOtp(phone: string): Promise<void> {
        // Cleanup old OTPs for this phone first
        await this.prisma.otpCode.deleteMany({ where: { phone } });

        const customerId = process.env.MC_CUSTOMER_ID;
        const authToken = process.env.MC_AUTH_TOKEN;
        const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

        if (!customerId || !authToken) {
            // ── DEV MODE: generate locally, log to console ──
            const devCode = this.generateFallbackOtp();
            this.logger.warn(
                `[DEV MODE — No MC credentials] OTP for ${phone}: ${devCode}`,
            );
            await (this.prisma.otpCode.create as any)({
                data: { phone, code: devCode, verificationId: null, expiresAt },
            });
            return;
        }

        try {
            const response = await axios.post(
                `${MC_BASE}/verification/v2/verification/send`,
                {},
                {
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
                },
            );

            const verificationId =
                response.data?.data?.verificationId ??
                response.data?.verificationId ??
                null;

            if (!verificationId) {
                this.logger.error('MC sendOtp response (no verificationId):', response.data);
                throw new InternalServerErrorException('Failed to send OTP via Message Central');
            }

            this.logger.log(`OTP sent via Message Central to ${phone}, verificationId: ${verificationId}`);

            await (this.prisma.otpCode.create as any)({
                data: {
                    phone,
                    code: '',               // code is managed by MC — not stored locally
                    verificationId,
                    expiresAt,
                },
            });
        } catch (err: any) {
            if (err instanceof InternalServerErrorException) throw err;
            this.logger.error(`MC sendOtp error for ${phone}:`, err?.response?.data ?? err?.message);
            throw new InternalServerErrorException('Failed to send OTP. Please try again.');
        }
    }

    // ─────────────────────────────────────────────────────────────────
    // Verify OTP
    // ─────────────────────────────────────────────────────────────────

    /**
     * Validate the OTP entered by the user.
     * - If Message Central credentials are set: delegates verification to MC API.
     * - DEV MODE: compares locally stored code.
     * Returns true on success, false on failure.
     * Deletes the OtpCode record after verification (whether pass or fail expiry).
     */
    async verifyOtp(phone: string, code: string): Promise<boolean> {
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

        // ── DEV MODE (no MC credentials) ──
        if (!customerId || !authToken || !(record as any).verificationId) {
            const isValid = record.code === code;
            if (isValid) {
                await this.prisma.otpCode.delete({ where: { id: record.id } });
            }
            return isValid;
        }

        // ── Message Central verification ──
        try {
            const response = await axios.get(
                `${MC_BASE}/verification/v2/verification/validateOtp`,
                {
                    params: {
                        verificationId: (record as any).verificationId,
                        customerId,
                        code,
                    },
                    headers: {
                        authToken,
                    },
                },
            );

            // Response: { responseCode: 200, message: 'SUCCESS', ... } or error
            const responseCode = response.data?.responseCode;
            const isValid =
                responseCode === 200 ||
                responseCode === '200' ||
                response.data?.message?.toUpperCase() === 'SUCCESS';

            this.logger.log(
                `MC validateOtp for ${phone}: responseCode=${responseCode}, valid=${isValid}`,
            );

            // Consume the record on success
            if (isValid) {
                await this.prisma.otpCode.delete({ where: { id: record.id } });
            }

            return isValid;
        } catch (err: any) {
            this.logger.error(
                `MC validateOtp error for ${phone}:`,
                err?.response?.data ?? err?.message,
            );
            return false;
        }
    }

    // ─────────────────────────────────────────────────────────────────
    // Helpers
    // ─────────────────────────────────────────────────────────────────

    /** Fallback OTP generator for DEV MODE */
    generateFallbackOtp(): string {
        return Math.floor(100000 + Math.random() * 900000).toString();
    }
}
