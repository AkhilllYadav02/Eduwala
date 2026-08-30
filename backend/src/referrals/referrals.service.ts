import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma.service';

@Injectable()
export class ReferralsService {
  constructor(private prisma: PrismaService) {}

  // Influencer Profile Methods
  async createInfluencerProfile(userId: string, data: { upiId?: string; bankDetails?: string; socialLinks?: any }) {
    const existing = await this.prisma.influencerProfile.findUnique({ where: { userId } });
    if (existing) throw new BadRequestException('Influencer profile already exists');

    return this.prisma.influencerProfile.create({
      data: {
        userId,
        upiId: data.upiId,
        bankDetails: data.bankDetails,
        socialLinks: data.socialLinks || {},
        status: 'PENDING',
      },
    });
  }

  async getInfluencerProfile(userId: string) {
    return this.prisma.influencerProfile.findUnique({
      where: { userId },
      include: { user: { select: { name: true, email: true, phone: true } } },
    });
  }

  async getInfluencerStats(userId: string) {
    const codes = await this.prisma.referralCode.findMany({ where: { influencerId: userId } });
    const codeIds = codes.map((c) => c.id);

    const totalClicks = await this.prisma.referralClick.count({ where: { referralCodeId: { in: codeIds } } });
    const totalLeads = await this.prisma.lead.count({ where: { referralCodeId: { in: codeIds } } });
    
    // Qualified could mean status is 'QUALIFIED', 'APPLICATION', etc. Let's count anything not NEW/REJECTED as a simple metric if needed.
    const qualifiedLeads = await this.prisma.lead.count({ 
      where: { 
        referralCodeId: { in: codeIds },
        status: { notIn: ['NEW', 'REJECTED'] }
      } 
    });

    const admissions = await this.prisma.lead.count({ 
      where: { 
        referralCodeId: { in: codeIds },
        status: 'ADMISSION_COMPLETED'
      } 
    });

    const commissions = await this.prisma.commission.findMany({ where: { influencerId: userId } });
    
    const totalEarned = commissions.reduce((sum, c) => sum + c.amount, 0);
    const pendingEarned = commissions.filter(c => c.status === 'PENDING').reduce((sum, c) => sum + c.amount, 0);
    const availableEarned = commissions.filter(c => c.status === 'AVAILABLE').reduce((sum, c) => sum + c.amount, 0);
    const paidEarned = commissions.filter(c => c.status === 'PAID').reduce((sum, c) => sum + c.amount, 0);

    return {
      totalClicks,
      totalLeads,
      qualifiedLeads,
      admissions,
      totalEarned,
      pendingEarned,
      availableEarned,
      paidEarned,
    };
  }

  // Referral Codes
  async generateCode(influencerId: string, data: { code: string; campaign?: string }) {
    // Check if code exists
    const existing = await this.prisma.referralCode.findUnique({ where: { code: data.code } });
    if (existing) throw new BadRequestException('Referral code already exists');

    return this.prisma.referralCode.create({
      data: {
        code: data.code,
        campaign: data.campaign,
        influencerId,
      },
    });
  }

  async getInfluencerCodes(influencerId: string) {
    return this.prisma.referralCode.findMany({
      where: { influencerId },
      include: {
        _count: { select: { clicks: true, leads: true } },
      }
    });
  }

  async toggleCodeStatus(codeId: string, influencerId: string) {
    const code = await this.prisma.referralCode.findUnique({ where: { id: codeId } });
    if (!code || code.influencerId !== influencerId) throw new NotFoundException('Code not found');
    
    return this.prisma.referralCode.update({
      where: { id: codeId },
      data: { isActive: !code.isActive },
    });
  }

  // Tracking
  async trackClick(code: string, ipAddress?: string, userAgent?: string) {
    const referralCode = await this.prisma.referralCode.findUnique({ where: { code } });
    if (!referralCode || !referralCode.isActive) return null;

    return this.prisma.referralClick.create({
      data: {
        referralCodeId: referralCode.id,
        ipAddress,
        userAgent,
      },
    });
  }

  // Leads
  async getInfluencerLeads(influencerId: string) {
    const codes = await this.prisma.referralCode.findMany({ where: { influencerId }, select: { id: true, code: true, campaign: true } });
    const codeIds = codes.map((c) => c.id);

    const leads = await this.prisma.lead.findMany({
      where: { referralCodeId: { in: codeIds } },
      select: {
        id: true,
        name: true,
        course: { select: { title: true } },
        status: true,
        createdAt: true,
        referralCodeId: true,
      },
      orderBy: { createdAt: 'desc' },
    });

    // Mask name for privacy
    return leads.map(lead => {
      const codeData = codes.find(c => c.id === lead.referralCodeId);
      return {
        ...lead,
        name: lead.name ? `${lead.name.substring(0, 2)}***` : 'Anonymous',
        referralCode: codeData?.code,
        campaign: codeData?.campaign,
      };
    });
  }

  // Commissions
  async getInfluencerCommissions(influencerId: string) {
    return this.prisma.commission.findMany({
      where: { influencerId },
      orderBy: { createdAt: 'desc' },
    });
  }

  // Internal Logic: Generate Commission
  async generateCommission(leadId: string) {
    const lead = await this.prisma.lead.findUnique({
      where: { id: leadId },
      include: { referralCode: true, course: true }
    });

    if (!lead || !lead.referralCodeId || !lead.referralCode) return null;

    // Check if commission already exists
    const existing = await this.prisma.commission.findUnique({ where: { leadId } });
    if (existing) return existing;

    const amount = lead.course?.commissionAmount || 1000; // Default flat rate if not set

    return this.prisma.commission.create({
      data: {
        influencerId: lead.referralCode.influencerId,
        leadId: lead.id,
        amount,
        status: 'PENDING',
      },
    });
  }

  // Payouts
  async requestPayout(influencerId: string, amount: number) {
    // Check available balance
    const commissions = await this.prisma.commission.findMany({ 
      where: { influencerId, status: 'AVAILABLE' } 
    });
    const available = commissions.reduce((sum, c) => sum + c.amount, 0);

    if (amount > available) {
      throw new BadRequestException('Requested amount exceeds available balance');
    }

    if (amount < 1000) {
      throw new BadRequestException('Minimum payout amount is 1000');
    }

    return this.prisma.payout.create({
      data: {
        influencerId,
        amount,
        status: 'REQUESTED',
      },
    });
  }

  async getInfluencerPayouts(influencerId: string) {
    return this.prisma.payout.findMany({
      where: { influencerId },
      orderBy: { createdAt: 'desc' },
    });
  }

  // Admin Methods
  async getAllInfluencers() {
    return this.prisma.user.findMany({
      where: { role: 'INFLUENCER' },
      include: {
        influencerProfile: true,
        _count: {
          select: { referralCodes: true }
        }
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async updateInfluencerStatus(userId: string, status: string) {
    return this.prisma.influencerProfile.update({
      where: { userId },
      data: { status },
    });
  }

  async getAllCommissions() {
    return this.prisma.commission.findMany({
      include: { influencer: { select: { name: true, email: true } } },
      orderBy: { createdAt: 'desc' },
    });
  }

  async updateCommissionStatus(id: string, status: string) {
    return this.prisma.commission.update({
      where: { id },
      data: { status },
    });
  }

  async getAllPayouts() {
    return this.prisma.payout.findMany({
      include: { influencer: { select: { name: true, email: true } } },
      orderBy: { createdAt: 'desc' },
    });
  }

  async updatePayoutStatus(id: string, status: string, adminNote?: string, transactionId?: string) {
    return this.prisma.payout.update({
      where: { id },
      data: { status, adminNote, transactionId },
    });
  }
}
