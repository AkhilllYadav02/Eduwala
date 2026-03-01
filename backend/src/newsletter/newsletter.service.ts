import {
  Injectable,
  BadRequestException,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { MailerService } from '../mailer/mailer.service';

@Injectable()
export class NewsletterService {
  constructor(
    private prisma: PrismaService,
    private mailerService: MailerService,
  ) {}

  async subscribe(email: string) {
    if (!email) {
      throw new BadRequestException('Email is required');
    }

    try {
      const subscriber = await this.prisma.subscriber.create({
        data: { email },
      });
      return { message: 'Successfully subscribed to newsletter', subscriber };
    } catch (error) {
      // Prisma error code for unique constraint violation is P2002
      if (error.code === 'P2002') {
        throw new ConflictException('Email already subscribed');
      }
      throw error;
    }
  }

  async findAll() {
    return this.prisma.subscriber.findMany({
      orderBy: { createdAt: 'desc' },
    });
  }

  async setStatus(id: string, isActive: boolean) {
    try {
      const subscriber = await this.prisma.subscriber.update({
        where: { id },
        data: { isActive },
      });
      return {
        message: `Subscriber ${isActive ? 'activated' : 'deactivated'} successfully`,
        subscriber,
      };
    } catch (error) {
      if (error.code === 'P2025') {
        throw new NotFoundException('Subscriber not found');
      }
      throw error;
    }
  }

  async remove(id: string) {
    try {
      await this.prisma.subscriber.delete({
        where: { id },
      });
      return { message: 'Subscriber deleted successfully' };
    } catch (error) {
      if (error.code === 'P2025') {
        throw new NotFoundException('Subscriber not found');
      }
      throw error;
    }
  }

  async send(subject: string, content: string) {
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
    const failedRecipients: Array<{ email: string; error: string }> = [];

    for (const subscriber of subscribers) {
      try {
        await this.mailerService.sendMail({
          to: subscriber.email,
          subject,
          html: content,
        });
        successCount += 1;
      } catch (error) {
        failedRecipients.push({
          email: subscriber.email,
          error:
            error instanceof Error ? error.message : 'Unknown delivery error',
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
      message:
        failedCount === 0
          ? `Newsletter sent to ${successCount} subscribers`
          : `Newsletter delivered to ${successCount}/${subscribers.length} subscribers`,
    };
  }
}
