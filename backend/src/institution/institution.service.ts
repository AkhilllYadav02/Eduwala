import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma.service';

@Injectable()
export class InstitutionService {
  constructor(private prisma: PrismaService) {}

  async getProfile(userId: string) {
    const profile = await this.prisma.institutionProfile.findUnique({
      where: { userId },
    });
    if (!profile) {
      throw new NotFoundException('Institution profile not found');
    }
    return profile;
  }

  async updateProfile(userId: string, data: any) {
    return this.prisma.institutionProfile.upsert({
      where: { userId },
      update: data,
      create: { ...data, userId },
    });
  }

  async getStats(institutionId: string) {
    const totalCourses = await this.prisma.course.count({
      where: { institutionId },
    });

    const totalLeads = await this.prisma.lead.count({
      where: { institutionId },
    });

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const newLeadsToday = await this.prisma.lead.count({
      where: {
        institutionId,
        createdAt: { gte: today },
      },
    });

    // Recent leads
    const recentLeads = await this.prisma.lead.findMany({
      where: { institutionId },
      orderBy: { createdAt: 'desc' },
      take: 5,
      include: {
        course: {
          select: { title: true },
        },
      },
    });

    // Total Revenue (Only from successful transactions)
    const transactions = await this.prisma.transaction.aggregate({
      where: {
        status: { in: ['SUCCESS', 'PAID', 'COMPLETED'] },
        course: { institutionId },
      },
      _sum: {
        amount: true,
      },
    });

    // Enrollment Trend (last 6 months)
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);
    const trendLeads = await this.prisma.lead.findMany({
      where: {
        institutionId,
        createdAt: { gte: sixMonthsAgo },
      },
      select: { createdAt: true },
    });

    // Group by month
    const months = [
      'Jan',
      'Feb',
      'Mar',
      'Apr',
      'May',
      'Jun',
      'Jul',
      'Aug',
      'Sep',
      'Oct',
      'Nov',
      'Dec',
    ];
    const enrollmentTrendMap = new Map();
    for (let i = 0; i < 6; i++) {
      const d = new Date();
      d.setMonth(d.getMonth() - i);
      enrollmentTrendMap.set(months[d.getMonth()], 0);
    }

    trendLeads.forEach((lead) => {
      const month = months[new Date(lead.createdAt).getMonth()];
      if (enrollmentTrendMap.has(month)) {
        enrollmentTrendMap.set(month, enrollmentTrendMap.get(month) + 1);
      }
    });

    const enrollmentTrend = Array.from(enrollmentTrendMap.entries())
      .map(([name, leads]) => ({ name, revenue: leads * 1000, value: leads }))
      .reverse();

    // Category Distribution
    const leadsWithCategory = await this.prisma.lead.findMany({
      where: { institutionId },
      include: {
        course: {
          select: { category: true },
        },
      },
    });

    const categoryCounts: Record<string, number> = {};
    leadsWithCategory.forEach((l) => {
      const cat = l.course?.category || 'General';
      categoryCounts[cat] = (categoryCounts[cat] || 0) + 1;
    });

    const categoryDistribution = Object.entries(categoryCounts).map(
      ([name, value]) => ({
        name,
        value,
      }),
    );

    return {
      totalCourses,
      totalLeads,
      newLeadsToday,
      totalRevenue: transactions._sum.amount || 0,
      recentLeads,
      enrollmentTrend,
      categoryDistribution,
    };
  }

  async getMyCourses(institutionId: string) {
    return this.prisma.course.findMany({
      where: { institutionId },
      include: {
        _count: {
          select: { leads: true },
        },
      },
    });
  }
}
