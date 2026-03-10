import { PrismaService } from '../prisma.service';
import { MailerService } from '../mailer/mailer.service';
export declare class NewsletterService {
    private prisma;
    private mailerService;
    constructor(prisma: PrismaService, mailerService: MailerService);
    subscribe(email: string): Promise<{
        message: string;
        subscriber: {
            id: string;
            createdAt: Date;
            email: string;
            isActive: boolean;
        };
    }>;
    findAll(): Promise<{
        id: string;
        createdAt: Date;
        email: string;
        isActive: boolean;
    }[]>;
    setStatus(id: string, isActive: boolean): Promise<{
        message: string;
        subscriber: {
            id: string;
            createdAt: Date;
            email: string;
            isActive: boolean;
        };
    }>;
    remove(id: string): Promise<{
        message: string;
    }>;
    send(subject: string, content: string): Promise<{
        sent: boolean;
        count: number;
        successCount: number;
        failedCount: number;
        message: string;
        failedRecipients?: undefined;
    } | {
        sent: boolean;
        count: number;
        successCount: number;
        failedCount: number;
        failedRecipients: {
            email: string;
            error: string;
        }[];
        message: string;
    }>;
}
