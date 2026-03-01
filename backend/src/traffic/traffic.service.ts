import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { Role } from '@prisma/client';

export interface TrafficMetrics {
  source: string;
  visits: number;
  uniqueVisitors: number;
  bounceRate: number;
  conversionRate: number;
  revenue: number;
}

export interface TrafficTrend {
  date: string;
  organic: number;
  direct: number;
  referral: number;
  social: number;
  paid: number;
}

@Injectable()
export class TrafficService {
  constructor(private prisma: PrismaService) {}

  async getTrafficSourceMetrics(): Promise<TrafficMetrics[]> {
    const adminRoles: Role[] = [
      Role.SUPER_ADMIN,
      Role.ADMIN,
      Role.ACADEMIC_ADMIN,
      Role.MARKETING_MANAGER,
      Role.SALES_TEAM,
      Role.SUPPORT_TEAM,
    ];

    // Get visits by traffic source (excluding admin roles)
    const sources = await this.prisma.user.groupBy({
      by: ['visitSource'],
      where: {
        role: {
          notIn: adminRoles,
        },
      },
      _count: { _all: true },
    });

    // For each source, get unique visitor count and conversion metrics
    const metrics: TrafficMetrics[] = [];

    for (const sourceData of sources) {
      const source = sourceData.visitSource || 'direct';
      const count = sourceData._count as any;
      const visits = (count._all as number) || 0;

      // Get unique visitors for this source
      const uniqueVisitors = await this.prisma.user.count({
        where: {
          visitSource: source,
          role: {
            notIn: adminRoles,
          },
        },
      });

      // Get users who made purchases (conversion)
      const conversions = await this.prisma.user.count({
        where: {
          visitSource: source,
          role: {
            notIn: adminRoles,
          },
          transactions: {
            some: {
              status: 'SUCCESS',
            },
          },
        },
      });

      const conversionRate =
        visits > 0 ? parseFloat(((conversions / visits) * 100).toFixed(2)) : 0;

      // Get revenue for this source
      const revenueData = await this.prisma.transaction.aggregate({
        where: {
          status: 'SUCCESS',
          user: {
            visitSource: source,
            role: {
              notIn: adminRoles,
            },
          },
        },
        _sum: {
          amount: true,
        },
      });

      const revenue = revenueData._sum.amount || 0;

      // Bounce rate estimation (users with no activity after signup)
      const usersWithActivity = await this.prisma.user.count({
        where: {
          visitSource: source,
          role: {
            notIn: adminRoles,
          },
          OR: [
            { enrollments: { some: {} } },
            { testResults: { some: {} } },
            { transactions: { some: {} } },
          ],
        },
      });

      const bounceRate =
        visits > 0
          ? Math.round(((visits - usersWithActivity) / visits) * 100)
          : 0;

      metrics.push({
        source: this.formatSourceName(source),
        visits,
        uniqueVisitors,
        bounceRate,
        conversionRate,
        revenue: Math.round(revenue),
      });
    }

    return metrics.sort((a, b) => b.visits - a.visits);
  }

  async getTrafficTrends(): Promise<TrafficTrend[]> {
    const adminRoles: Role[] = [
      Role.SUPER_ADMIN,
      Role.ADMIN,
      Role.ACADEMIC_ADMIN,
      Role.MARKETING_MANAGER,
      Role.SALES_TEAM,
      Role.SUPPORT_TEAM,
    ];

    const trends: TrafficTrend[] = [];
    const now = new Date();

    // Get data for last 7 days
    for (let i = 6; i >= 0; i--) {
      const dayStart = new Date(now);
      dayStart.setDate(dayStart.getDate() - i);
      dayStart.setHours(0, 0, 0, 0);

      const dayEnd = new Date(dayStart);
      dayEnd.setHours(23, 59, 59, 999);

      const dayOfWeek = dayStart.toLocaleDateString('en-US', { weekday: 'short' });

      // Count users by source for this day
      const sourceCount: Record<string, number> = {
        organic: 0,
        direct: 0,
        referral: 0,
        social: 0,
        paid: 0,
      };

      const sources = await this.prisma.user.groupBy({
        by: ['visitSource'],
        where: {
          createdAt: {
            gte: dayStart,
            lt: dayEnd,
          },
          role: {
            notIn: adminRoles,
          },
        },
        _count: { _all: true },
      });

      for (const sourceData of sources) {
        const source =
          (sourceData.visitSource || 'direct').toLowerCase() as keyof typeof sourceCount;
        const count = sourceData._count as any;
        const allCount = (count._all as number) || 0;
        if (source in sourceCount && allCount > 0) {
          sourceCount[source] += allCount;
        }
      }

      trends.push({
        date: dayOfWeek,
        organic: sourceCount.organic,
        direct: sourceCount.direct,
        referral: sourceCount.referral,
        social: sourceCount.social,
        paid: sourceCount.paid,
      });
    }

    return trends;
  }

  private formatSourceName(source: string): string {
    if (!source) return 'Direct';
    return source.charAt(0).toUpperCase() + source.slice(1);
  }
}
