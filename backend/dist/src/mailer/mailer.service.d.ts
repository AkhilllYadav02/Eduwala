export declare class MailerService {
    private transporter;
    constructor();
    sendMail({ to, subject, html, }: {
        to: string;
        subject: string;
        html: string;
    }): Promise<void>;
}
