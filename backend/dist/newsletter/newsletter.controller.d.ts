import { NewsletterService } from './newsletter.service';
import { AddSubscriberDto, SendNewsletterDto, SubscribeNewsletterDto, UpdateSubscriberStatusDto } from './dto/newsletter.dto';
export declare class NewsletterController {
    private readonly newsletterService;
    constructor(newsletterService: NewsletterService);
    subscribe(body: SubscribeNewsletterDto): Promise<{
        message: string;
        subscriber: {
            id: string;
            email: string;
            createdAt: Date;
            isActive: boolean;
        };
    }>;
    addSubscriber(body: AddSubscriberDto): Promise<{
        message: string;
        subscriber: {
            id: string;
            email: string;
            createdAt: Date;
            isActive: boolean;
        };
    }>;
    getAll(): Promise<{
        id: string;
        email: string;
        createdAt: Date;
        isActive: boolean;
    }[]>;
    updateStatus(id: string, body: UpdateSubscriberStatusDto): Promise<{
        message: string;
        subscriber: {
            id: string;
            email: string;
            createdAt: Date;
            isActive: boolean;
        };
    }>;
    removeSubscriber(id: string): Promise<{
        message: string;
    }>;
    sendNewsletter(body: SendNewsletterDto): Promise<{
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
