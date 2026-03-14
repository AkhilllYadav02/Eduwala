import { PrismaService } from '../prisma.service';
export declare class OtpService {
    private prisma;
    private readonly logger;
    constructor(prisma: PrismaService);
    sendOtp(phone: string): Promise<void>;
    verifyOtp(phone: string, code: string): Promise<boolean>;
    generateFallbackOtp(): string;
}
