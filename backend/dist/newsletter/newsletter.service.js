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
Object.defineProperty(exports, "__esModule", { value: true });
exports.NewsletterService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma.service");
const mailer_service_1 = require("../mailer/mailer.service");
let NewsletterService = class NewsletterService {
    prisma;
    mailerService;
    constructor(prisma, mailerService) {
        this.prisma = prisma;
        this.mailerService = mailerService;
    }
    async subscribe(email) {
        if (!email) {
            throw new common_1.BadRequestException('Email is required');
        }
        try {
            const subscriber = await this.prisma.subscriber.create({
                data: { email },
            });
            return { message: 'Successfully subscribed to newsletter', subscriber };
        }
        catch (error) {
            if (error.code === 'P2002') {
                throw new common_1.ConflictException('Email already subscribed');
            }
            throw error;
        }
    }
    async findAll() {
        return this.prisma.subscriber.findMany({
            orderBy: { createdAt: 'desc' },
        });
    }
    async setStatus(id, isActive) {
        try {
            const subscriber = await this.prisma.subscriber.update({
                where: { id },
                data: { isActive },
            });
            return {
                message: `Subscriber ${isActive ? 'activated' : 'deactivated'} successfully`,
                subscriber,
            };
        }
        catch (error) {
            if (error.code === 'P2025') {
                throw new common_1.NotFoundException('Subscriber not found');
            }
            throw error;
        }
    }
    async remove(id) {
        try {
            await this.prisma.subscriber.delete({
                where: { id },
            });
            return { message: 'Subscriber deleted successfully' };
        }
        catch (error) {
            if (error.code === 'P2025') {
                throw new common_1.NotFoundException('Subscriber not found');
            }
            throw error;
        }
    }
    async send(subject, content) {
        const subscribers = await this.prisma.subscriber.findMany({
            where: { isActive: true },
        });
        if (subscribers.length === 0) {
            return {
                sent: true,
                count: 0,
                successCount: 0,
                failedCount: 0,
                message: 'No active subscribers found',
            };
        }
        let successCount = 0;
        const failedRecipients = [];
        for (const subscriber of subscribers) {
            try {
                await this.mailerService.sendMail({
                    to: subscriber.email,
                    subject,
                    html: content,
                });
                successCount += 1;
            }
            catch (error) {
                failedRecipients.push({
                    email: subscriber.email,
                    error: error instanceof Error ? error.message : 'Unknown delivery error',
                });
            }
        }
        const failedCount = failedRecipients.length;
        return {
            sent: failedCount === 0,
            count: subscribers.length,
            successCount,
            failedCount,
            failedRecipients: failedRecipients.slice(0, 20),
            message: failedCount === 0
                ? `Newsletter sent to ${successCount} subscribers`
                : `Newsletter delivered to ${successCount}/${subscribers.length} subscribers`,
        };
    }
};
exports.NewsletterService = NewsletterService;
exports.NewsletterService = NewsletterService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        mailer_service_1.MailerService])
], NewsletterService);
//# sourceMappingURL=newsletter.service.js.map