import {
  Injectable,
  BadRequestException,
  InternalServerErrorException,
} from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { IntegrationsService } from '../integrations/integrations.service';
import { MailerService } from '../mailer/mailer.service';
import * as crypto from 'crypto';

const Razorpay = require('razorpay');

@Injectable()
export class PaymentService {
  constructor(
    private prisma: PrismaService,
    private integrationsService: IntegrationsService,
    private mailerService: MailerService,
  ) {}

  /**
   * Resolves Razorpay credentials — DB (integrations plugin) takes priority
   * over environment variables so the admin can rotate keys without a redeploy.
   */
  private async getRazorpayCredentials(): Promise<{
    keyId: string;
    keySecret: string;
  }> {
    try {
      const secrets = await this.integrationsService.getSecrets('razorpay');
      const keyId = secrets['razorpay_id']?.trim();
      const keySecret = secrets['razorpay_secret']?.trim();
      if (keyId && keySecret) return { keyId, keySecret };
    } catch {
      // fall through to env vars
    }

    const keyId = process.env.RAZORPAY_KEY_ID;
    const keySecret = process.env.RAZORPAY_KEY_SECRET;

    if (
      !keyId ||
      !keySecret ||
      keyId.includes('...') ||
      keySecret === 'your-secret'
    ) {
      throw new InternalServerErrorException(
        'Payment gateway is not configured. Please set Razorpay credentials in the Integrations panel.',
      );
    }

    return { keyId, keySecret };
  }

  private async getRazorpayInstance(): Promise<{
    razorpay: any;
    keyId: string;
  }> {
    const { keyId, keySecret } = await this.getRazorpayCredentials();
    return { razorpay: new Razorpay({ key_id: keyId, key_secret: keySecret }), keyId };
  }

  async findAll() {
    return this.prisma.transaction.findMany({
      include: {
        user: { select: { name: true, email: true } },
        course: { select: { title: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: string) {
    return this.prisma.transaction.findUnique({
      where: { id },
      include: {
        user: true,
        course: true,
      },
    });
  }

  /**
   * Creates a Razorpay order and stores a PENDING transaction in the DB.
   */
  async createOrder(body: {
    amount: number; // in INR (e.g., 499)
    courseId?: string;
    userId: string;
    currency?: string;
  }) {
    const { razorpay, keyId } = await this.getRazorpayInstance();
    const amountInPaise = Math.round(body.amount * 100);
    const currency = body.currency || 'INR';

    let razorpayOrder: any;
    try {
      razorpayOrder = await razorpay.orders.create({
        amount: amountInPaise,
        currency,
        receipt: `rcpt_${Date.now()}`,
      });
    } catch (err: any) {
      throw new InternalServerErrorException(
        `Razorpay order creation failed: ${err?.error?.description || err.message}`,
      );
    }

    const transaction = await this.prisma.transaction.create({
      data: {
        orderId: razorpayOrder.id,
        amount: body.amount,
        status: 'PENDING',
        userId: body.userId,
        courseId: body.courseId || null,
      },
    });

    return {
      orderId: razorpayOrder.id,
      amount: razorpayOrder.amount,
      currency: razorpayOrder.currency,
      transactionId: transaction.id,
      keyId,
    };
  }

  /**
   * Verifies Razorpay payment signature and marks transaction as SUCCESS.
   */
  async verifyPayment(body: {
    razorpayOrderId: string;
    razorpayPaymentId: string;
    razorpaySignature: string;
    userId: string;
    courseId?: string;
  }) {
    const { keySecret } = await this.getRazorpayCredentials();

    // Verify HMAC-SHA256 signature
    const expectedSignature = crypto
      .createHmac('sha256', keySecret)
      .update(`${body.razorpayOrderId}|${body.razorpayPaymentId}`)
      .digest('hex');

    if (expectedSignature !== body.razorpaySignature) {
      // Mark transaction as FAILED
      await this.prisma.transaction.updateMany({
        where: { orderId: body.razorpayOrderId },
        data: { status: 'FAILED' },
      });
      throw new BadRequestException(
        'Invalid payment signature — possible fraud attempt.',
      );
    }

    // Mark transaction as SUCCESS
    const updatedTransaction = await this.prisma.transaction.updateMany({
      where: { orderId: body.razorpayOrderId },
      data: {
        status: 'SUCCESS',
        razorpayPaymentId: body.razorpayPaymentId,
      },
    });

    // Handle course enrollment if payment is for a course
    if (body.courseId && body.userId) {
      const existing = await this.prisma.enrollment.findFirst({
        where: { userId: body.userId, courseId: body.courseId },
      });
      if (!existing) {
        await this.prisma.enrollment.create({
          data: { userId: body.userId, courseId: body.courseId },
        });

        // Send welcome email (non-blocking — don't fail payment if mail fails)
        try {
          const [user, course] = await Promise.all([
            this.prisma.user.findUnique({
              where: { id: body.userId },
              select: { name: true, email: true },
            }),
            this.prisma.course.findUnique({
              where: { id: body.courseId },
              select: { title: true },
            }),
          ]);

          if (user?.email && course?.title) {
            await this.mailerService.sendMail({
              to: user.email,
              subject: `Welcome to ${course.title}!`,
              html: `
                <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;">
                  <h2 style="color:#4F46E5;">You're enrolled! 🎉</h2>
                  <p>Hi ${user.name || 'there'},</p>
                  <p>Your payment was successful and you now have full access to <strong>${course.title}</strong>.</p>
                  <p>
                    <a href="${process.env.FRONTEND_URL || 'http://localhost:3000'}/my-learning"
                       style="display:inline-block;background:#4F46E5;color:#fff;padding:12px 24px;border-radius:6px;text-decoration:none;font-weight:bold;">
                      Start Learning →
                    </a>
                  </p>
                  <p style="color:#6B7280;font-size:14px;">Happy learning!<br/>The Eduwala Team</p>
                </div>
              `,
            });
          }
        } catch {
          // Email failure must not roll back the payment/enrollment
        }
      }
    }
    // Handle credit recharge if courseId is NOT present (meaning it's a credit purchase)
    else if (body.userId) {
      // Find the transaction to get the original amount
      const tx = await this.prisma.transaction.findFirst({
        where: { orderId: body.razorpayOrderId },
      });

      if (tx) {
        let creditsToAdd = 0;
        const amount = Math.round(tx.amount);

        if (amount === 399) creditsToAdd = 400;
        else if (amount === 599) creditsToAdd = 750;
        else if (amount === 799) creditsToAdd = 1200;

        if (creditsToAdd > 0) {
          await this.prisma.user.update({
            where: { id: body.userId },
            data: { credits: { increment: creditsToAdd } },
          });
        }
      }
    }

    return {
      success: true,
      message: 'Payment verified successfully.',
      transaction: updatedTransaction,
    };
  }

  async getPaymentHealth() {
    // Get all transactions
    const allTransactions = await this.prisma.transaction.findMany({
      select: {
        id: true,
        amount: true,
        status: true,
        createdAt: true,
        razorpayPaymentId: true,
      },
    });

    // Calculate key metrics
    const totalTransactions = allTransactions.length;
    const successfulTransactions = allTransactions.filter(
      (t) => t.status === 'SUCCESS',
    ).length;
    const failedTransactions = allTransactions.filter(
      (t) => t.status === 'PENDING',
    ).length;

    const successRate =
      totalTransactions > 0
        ? (successfulTransactions / totalTransactions) * 100
        : 0;
    const failureRate =
      totalTransactions > 0
        ? (failedTransactions / totalTransactions) * 100
        : 0;

    // Group by status for distribution
    const byStatus: Record<string, any> = {
      SUCCESS: { count: 0, amount: 0 },
      PENDING: { count: 0, amount: 0 },
    };

    allTransactions.forEach((t) => {
      if (!byStatus[t.status]) {
        byStatus[t.status] = { count: 0, amount: 0 };
      }
      byStatus[t.status].count++;
      byStatus[t.status].amount += t.amount;
    });

    // Last 30 days trend
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const last30Days = allTransactions.filter(
      (t) => t.createdAt >= thirtyDaysAgo,
    );
    const last30DaysSuccess = last30Days.filter(
      (t) => t.status === 'SUCCESS',
    ).length;
    const last30DaysSuccessRate =
      last30Days.length > 0 ? (last30DaysSuccess / last30Days.length) * 100 : 0;

    // Transaction size analysis
    const transactionSizes: Record<string, number> = {
      'Micro (₹0-500)': 0,
      'Small (₹500-2000)': 0,
      'Medium (₹2000-5000)': 0,
      'Large (₹5000+)': 0,
    };

    allTransactions.forEach((t) => {
      if (t.amount <= 500) transactionSizes['Micro (₹0-500)']++;
      else if (t.amount <= 2000) transactionSizes['Small (₹500-2000)']++;
      else if (t.amount <= 5000) transactionSizes['Medium (₹2000-5000)']++;
      else transactionSizes['Large (₹5000+)']++;
    });

    // Payment method insights (based on razorpayPaymentId existence)
    const withPaymentId = allTransactions.filter(
      (t) => t.razorpayPaymentId,
    ).length;
    const directPayments = allTransactions.filter(
      (t) => !t.razorpayPaymentId,
    ).length;

    return {
      summary: {
        totalTransactions,
        successfulTransactions,
        failedTransactions,
        successRate: Math.round(successRate * 100) / 100,
        failureRate: Math.round(failureRate * 100) / 100,
        last30DaysSuccessRate: Math.round(last30DaysSuccessRate * 100) / 100,
      },
      statusDistribution: Object.entries(byStatus).map(([status, data]) => ({
        status,
        count: data.count,
        amount: data.amount,
      })),
      transactionSizeDistribution: Object.entries(transactionSizes).map(
        ([size, count]) => ({
          size,
          count,
        }),
      ),
      paymentMethodInsights: {
        razorpay: withPaymentId,
        direct: directPayments,
        razorpayPercentage:
          totalTransactions > 0
            ? Math.round((withPaymentId / totalTransactions) * 100)
            : 0,
      },
    };
  }
}
