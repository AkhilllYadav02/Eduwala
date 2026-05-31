import {
  Injectable,
  BadRequestException,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { IntegrationsService } from '../integrations/integrations.service';
import { MailerService } from '../mailer/mailer.service';
import * as crypto from 'crypto';

const Razorpay = require('razorpay');

@Injectable()
export class CounsellingPopupService {
  constructor(
    private prisma: PrismaService,
    private integrationsService: IntegrationsService,
    private mailerService: MailerService,
  ) {}

  private async getRazorpayCredentials() {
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

    if (!keyId || !keySecret || keyId.includes('...') || keySecret === 'your-secret') {
      throw new InternalServerErrorException(
        'Payment gateway is not configured.',
      );
    }

    return { keyId, keySecret };
  }

  /**
   * Step 1: Save lead details and create a Razorpay order.
   * Returns orderId + keyId so the frontend can open Razorpay checkout.
   */
  async createLeadAndOrder(body: { name: string; phone: string; email: string }) {
    const { name, phone, email } = body;

    if (!name || !phone || !email) {
      throw new BadRequestException('name, phone and email are required');
    }

    const { keyId, keySecret } = await this.getRazorpayCredentials();
    const razorpay = new Razorpay({ key_id: keyId, key_secret: keySecret });

    const amountInPaise = 399 * 100;
    let razorpayOrder: any;
    try {
      razorpayOrder = await razorpay.orders.create({
        amount: amountInPaise,
        currency: 'INR',
        receipt: `counselling_${Date.now()}`,
      });
    } catch (err: any) {
      throw new InternalServerErrorException(
        `Order creation failed: ${err?.error?.description || err.message}`,
      );
    }

    const lead = await this.prisma.counsellingPopupLead.create({
      data: { name, phone, email, orderId: razorpayOrder.id, amount: 399 },
    });

    return {
      leadId: lead.id,
      orderId: razorpayOrder.id,
      amount: razorpayOrder.amount, // in paise
      currency: razorpayOrder.currency,
      keyId,
    };
  }

  /**
   * Step 2: Verify Razorpay signature, mark lead as PAID, send confirmation email.
   */
  async verifyPayment(body: {
    leadId: string;
    razorpayOrderId: string;
    razorpayPaymentId: string;
    razorpaySignature: string;
  }) {
    const { keySecret } = await this.getRazorpayCredentials();

    const expected = crypto
      .createHmac('sha256', keySecret)
      .update(`${body.razorpayOrderId}|${body.razorpayPaymentId}`)
      .digest('hex');

    if (expected !== body.razorpaySignature) {
      throw new BadRequestException('Invalid payment signature.');
    }

    const lead = await this.prisma.counsellingPopupLead.findUnique({
      where: { id: body.leadId },
    });
    if (!lead) throw new NotFoundException('Lead not found');

    await this.prisma.counsellingPopupLead.update({
      where: { id: body.leadId },
      data: { status: 'PAID', paymentId: body.razorpayPaymentId },
    });

    // Send confirmation email — non-blocking
    try {
      await this.mailerService.sendMail({
        to: lead.email,
        subject: 'Your Counselling Session is Confirmed! 🎉',
        html: `
          <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;padding:24px;">
            <h2 style="color:#4F46E5;">You're all set, ${lead.name}!</h2>
            <p>Thank you for booking your <strong>1:1 Expert Counselling Session</strong> with Eduwala.</p>
            <p>Our counsellor will reach out to you on <strong>${lead.phone}</strong> within 24 hours to schedule your session.</p>
            <div style="background:#F5F3FF;border-radius:12px;padding:20px;margin:20px 0;">
              <p style="margin:0;font-weight:bold;color:#4F46E5;">Session Details</p>
              <p style="margin:8px 0 0;">Amount Paid: ₹399</p>
              <p style="margin:4px 0 0;">Payment ID: ${body.razorpayPaymentId}</p>
            </div>
            <p style="color:#6B7280;font-size:14px;">For queries, reply to this email or WhatsApp us.<br/>— The Eduwala Team</p>
          </div>
        `,
      });
    } catch {
      // Email failure must not fail the payment confirmation
    }

    return { success: true, message: 'Payment confirmed. Counsellor will contact you shortly.' };
  }

  // ===== ADMIN =====

  async getAllLeads(status?: string) {
    const where: any = {};
    if (status) where.status = status;
    return this.prisma.counsellingPopupLead.findMany({
      where,
      orderBy: { createdAt: 'desc' },
    });
  }

  async updateStatus(id: string, status: string) {
    return this.prisma.counsellingPopupLead.update({
      where: { id },
      data: { status },
    });
  }
}
