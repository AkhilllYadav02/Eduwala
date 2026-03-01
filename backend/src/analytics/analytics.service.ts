import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { Role } from '@prisma/client';
import * as os from 'os';

@Injectable()
export class AnalyticsService {
  constructor(private prisma: PrismaService) {}

  getSystemHealth() {
    const totalMem = os.totalmem();
    const freeMem = os.freemem();
    const usedMem = totalMem - freeMem;
    const uptime = os.uptime(); // System uptime
    const processUptime = process.uptime(); // Process uptime

    // Simplistic CPU load average for 1, 5, 15 mins
    const loadAvg = os.loadavg();
    const cpuCount = os.cpus().length;

    return {
      memory: {
        total: totalMem,
        free: freeMem,
        used: usedMem,
        percentage: ((usedMem / totalMem) * 100).toFixed(2),
      },
      cpu: {
        loadAvg,
        cores: cpuCount,
        usageText: `${((loadAvg[0] * 100) / cpuCount).toFixed(2)}%`,
      },
      uptime: {
        system: uptime,
        process: processUptime,
      },
      platform: os.platform(),
      timestamp: new Date(),
    };
  }

  async getDashboardStats() {
    const [
      totalUsers,
      totalCourses,
      totalTransactions,
      totalRevenue,
      totalStudyLeads,
    ] = await Promise.all([
      this.prisma.user.count({
        where: {
          role: {
            notIn: [Role.SUPER_ADMIN, Role.ADMIN, Role.ACADEMIC_ADMIN, Role.MARKETING_MANAGER, Role.SALES_TEAM, Role.SUPPORT_TEAM],
          },
        },
      }),
      this.prisma.course.count(),
      this.prisma.transaction.count({ where: { status: 'SUCCESS' } }),
      this.prisma.transaction.aggregate({
        _sum: { amount: true },
        where: { status: 'SUCCESS' },
      }),
      this.prisma.studyAbroadLead.count(),
    ]);

    return {
      totalUsers,
      totalCourses,
      totalTransactions,
      totalRevenue: totalRevenue._sum.amount || 0,
      totalStudyLeads,
    };
  }

  async getRecentActivity() {
    const [recentUsers, recentTransactions] = await Promise.all([
      this.prisma.user.findMany({
        take: 5,
        orderBy: { createdAt: 'desc' },
        select: { id: true, name: true, email: true, createdAt: true },
      }),
      this.prisma.transaction.findMany({
        where: { status: 'SUCCESS' },
        take: 5,
        orderBy: { createdAt: 'desc' },
        include: {
          user: { select: { name: true } },
          course: { select: { title: true } },
        },
      }),
    ]);

    const activities = [
      ...recentUsers.map((u) => ({
        id: u.id,
        type: 'USER_REGISTERED',
        message: `New user ${u.name || u.email} joined`,
        date: u.createdAt,
        amount: null,
      })),
      ...recentTransactions.map((t) => ({
        id: t.id,
        type: 'SALE',
        message: `Sold "${t.course?.title || 'Course'}" to ${t.user?.name || 'User'}`,
        date: t.createdAt,
        amount: t.amount,
      })),
    ]
      .sort((a, b) => b.date.getTime() - a.date.getTime())
      .slice(0, 10);

    return activities;
  }

  async getRevenueAnalytics(days: number = 30) {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const transactions = await this.prisma.transaction.findMany({
      where: {
        createdAt: { gte: startDate },
        status: 'SUCCESS',
      },
      select: {
        amount: true,
        createdAt: true,
      },
    });

    const grouped: Record<string, number> = {};
    transactions.forEach((t) => {
      const date = t.createdAt.toISOString().split('T')[0];
      grouped[date] = (grouped[date] || 0) + t.amount;
    });

    const result: { date: string; displayDate: string; revenue: number }[] = [];
    for (let i = days - 1; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      result.push({
        date: dateStr, // Keep format YYYY-MM-DD
        displayDate: d.toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
        }),
        revenue: grouped[dateStr] || 0,
      });
    }
    return result;
  }

  async getUserInsights() {
    const totalUsers = await this.prisma.user.count({
      where: {
        role: {
          notIn: [Role.SUPER_ADMIN, Role.ADMIN, Role.ACADEMIC_ADMIN, Role.MARKETING_MANAGER, Role.SALES_TEAM, Role.SUPPORT_TEAM],
        },
      },
    });
    const students = await this.prisma.user.count({
      where: { role: 'STUDENT' },
    });

    // Career Goals Distribution
    const careerGoals = await this.prisma.user.groupBy({
      by: ['careerGoal'],
      _count: {
        _all: true,
      },
    });

    // Location Distribution
    const locations = await this.prisma.user.groupBy({
      by: ['targetLocation'],
      _count: {
        _all: true,
      },
    });

    return {
      totalUsers,
      students,
      careerGoals: careerGoals.map((g) => ({
        name: g.careerGoal || 'Unspecified',
        value: g._count._all,
      })),
      locations: locations.map((l) => ({
        name: l.targetLocation || 'Unspecified',
        value: l._count._all,
      })),
    };
  }

  async getCoursePerformance() {
    const courses = await this.prisma.course.findMany({
      include: {
        _count: {
          select: { enrollments: true },
        },
        transactions: {
          where: { status: 'SUCCESS' },
          select: { amount: true },
        },
      },
    });

    return courses
      .map((c) => ({
        id: c.id,
        title: c.title,
        enrollments: c._count.enrollments,
        revenue: c.transactions.reduce((sum, t) => sum + t.amount, 0),
        published: c.published,
      }))
      .sort((a, b) => b.revenue - a.revenue);
  }

  async getTestAnalytics() {
    const topicMastery = await this.prisma.userTopicMastery.groupBy({
      by: ['topic'],
      _avg: {
        masteryLevel: true,
      },
      _count: {
        _all: true,
      },
    });

    const testResults = await this.prisma.testResult.aggregate({
      _avg: {
        score: true,
        total: true,
      },
      _count: {
        _all: true,
      },
    });

    return {
      topicPerformance: topicMastery.map((t) => ({
        topic: t.topic,
        avgMastery: Math.round(t._avg.masteryLevel || 0),
        attempts: t._count._all,
      })),
      overallStats: {
        avgScore: testResults._avg.score || 0,
        totalTestsTaken: testResults._count._all,
      },
    };
  }

  async getDetailedRevenue() {
    // Group by course
    const revenueByCourse = await this.prisma.transaction.groupBy({
      by: ['courseId'],
      where: { status: 'SUCCESS', courseId: { not: null } },
      _sum: {
        amount: true,
      },
    });

    // Get course titles map
    const courses = await this.prisma.course.findMany({
      select: { id: true, title: true },
    });
    const courseMap = new Map(courses.map((c) => [c.id, c.title]));

    return revenueByCourse
      .map((r) => ({
        courseId: r.courseId,
        courseName: courseMap.get(r.courseId || '') || 'Unknown Course',
        revenue: r._sum.amount || 0,
      }))
      .sort((a, b) => b.revenue - a.revenue);
  }

  async getFinancialDashboard() {
    // Total revenue
    const totalRevenue = await this.prisma.transaction.aggregate({
      _sum: { amount: true },
      where: { status: 'SUCCESS' },
    });

    // Total transactions
    const totalTransactions = await this.prisma.transaction.count({
      where: { status: 'SUCCESS' },
    });

    // Failed transactions
    const failedTransactions = await this.prisma.transaction.count({
      where: { status: 'PENDING' },
    });

    // Average order value
    const avgOrderValue =
      totalTransactions > 0
        ? (totalRevenue._sum.amount || 0) / totalTransactions
        : 0;

    // Customer lifetime value (total spent per user with >0 purchases)
    const users = await this.prisma.user.findMany({
      select: { id: true },
    });

    const clvData = await Promise.all(
      users.map(async (user) => {
        const total = await this.prisma.transaction.aggregate({
          _sum: { amount: true },
          where: { userId: user.id, status: 'SUCCESS' },
        });
        return total._sum.amount || 0;
      }),
    );

    const avgCLV =
      clvData.length > 0
        ? clvData.reduce((a, b) => a + b, 0) /
          clvData.filter((v) => v > 0).length
        : 0;

    // Revenue by status
    const byStatus = await this.prisma.transaction.groupBy({
      by: ['status'],
      _count: { _all: true },
      _sum: { amount: true },
    });

    // Top 10 customers
    const topCustomers = await Promise.all(
      users.map(async (user) => {
        const userData = await this.prisma.user.findUnique({
          where: { id: user.id },
          select: { name: true, email: true },
        });
        const total = await this.prisma.transaction.aggregate({
          _sum: { amount: true },
          where: { userId: user.id, status: 'SUCCESS' },
        });
        return {
          userId: user.id,
          name: userData?.name || userData?.email || 'Unknown',
          totalSpent: total._sum.amount || 0,
        };
      }),
    );

    const topCustomersFiltered = topCustomers
      .filter((c) => c.totalSpent > 0)
      .sort((a, b) => b.totalSpent - a.totalSpent)
      .slice(0, 10);

    // Conversion rate (users with purchases)
    const totalUsers = await this.prisma.user.count({
      where: {
        role: {
          notIn: [Role.SUPER_ADMIN, Role.ADMIN, Role.ACADEMIC_ADMIN, Role.MARKETING_MANAGER, Role.SALES_TEAM, Role.SUPPORT_TEAM],
        },
      },
    });
    const customersCount = clvData.filter((v) => v > 0).length;
    const conversionRate =
      totalUsers > 0 ? (customersCount / totalUsers) * 100 : 0;

    // Revenue by course
    const revenueByCourse = await this.prisma.transaction.groupBy({
      by: ['courseId'],
      where: { status: 'SUCCESS', courseId: { not: null } },
      _sum: { amount: true },
      _count: { _all: true },
    });

    const courses = await this.prisma.course.findMany({
      select: { id: true, title: true },
    });
    const courseMap = new Map(courses.map((c) => [c.id, c.title]));

    const revenueByCourseMapped = revenueByCourse
      .map((r) => ({
        courseId: r.courseId,
        courseName: courseMap.get(r.courseId || '') || 'Unknown',
        revenue: r._sum.amount || 0,
        transactions: r._count._all,
      }))
      .sort((a, b) => b.revenue - a.revenue);

    // AI & Hosting Costs (Estimates)
    const testAttempts = await this.prisma.testResult.count();
    const estAiCost = testAttempts * 0.5; // Example: ₹0.50 per AI test
    const estHostingCost = 1500; // Example monthly VPS cost

    return {
      summary: {
        totalRevenue: totalRevenue._sum.amount || 0,
        totalTransactions,
        failedTransactions,
        averageOrderValue: Math.round(avgOrderValue),
        averageCustomerLifetimeValue: Math.round(avgCLV),
        conversionRate: Math.round(conversionRate * 100) / 100,
        totalCustomers: customersCount,
        estimatedAiCost: estAiCost,
        estimatedHostingCost: estHostingCost,
        profitMargin: totalRevenue._sum.amount
          ? (
              ((totalRevenue._sum.amount - estAiCost - estHostingCost) /
                totalRevenue._sum.amount) *
              100
            ).toFixed(2)
          : '0.00',
      },
      byStatus: byStatus.map((b) => ({
        status: b.status,
        count: b._count._all,
        amount: b._sum.amount || 0,
      })),
      topCustomers: topCustomersFiltered,
      revenueByCourse: revenueByCourseMapped,
    };
  }

  async getAlerts() {
    const alerts: { severity: string; message: string; type: string }[] = [];
    const now = new Date();
    const oneDayAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);

    // 1. Check for failed payment spikes
    const failedRecent = await this.prisma.transaction.count({
      where: {
        status: 'PENDING', // Assuming PENDING captures failures/abandoned
        createdAt: { gte: oneDayAgo },
      },
    });

    if (failedRecent > 10) {
      alerts.push({
        severity: 'WARNING',
        message: `${failedRecent} failed/pending transactions in last 24h`,
        type: 'PAYMENT_SPIKE',
      });
    }

    // 2. Check for resource usage (simulated since we don't have daemon)
    const load = os.loadavg()[0];
    if (load > os.cpus().length * 0.8) {
      alerts.push({
        severity: 'CRITICAL',
        message: `High CPU load detected: ${(load * 100).toFixed(2)}%`,
        type: 'SYSTEM_LOAD',
      });
    }

    return alerts;
  }

  async getEngagementMetrics() {
    const now = new Date();
    const oneDayAgo = new Date(now.getTime() - 1 * 24 * 60 * 60 * 1000);
    const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

    // DAU - Active users in last 24 hours
    const dau = await this.prisma.user.count({
      where: {
        AND: [
          { role: 'STUDENT' },
          {
            OR: [
              { testResults: { some: { createdAt: { gte: oneDayAgo } } } },
              { enrollments: { some: { createdAt: { gte: oneDayAgo } } } },
              { transactions: { some: { createdAt: { gte: oneDayAgo } } } },
            ],
          },
        ],
      },
    });

    // WAU - Active users in last 7 days
    const wau = await this.prisma.user.count({
      where: {
        AND: [
          { role: 'STUDENT' },
          {
            OR: [
              { testResults: { some: { createdAt: { gte: sevenDaysAgo } } } },
              { enrollments: { some: { createdAt: { gte: sevenDaysAgo } } } },
              { transactions: { some: { createdAt: { gte: sevenDaysAgo } } } },
            ],
          },
        ],
      },
    });

    // MAU - Active users in last 30 days
    const mau = await this.prisma.user.count({
      where: {
        AND: [
          { role: 'STUDENT' },
          {
            OR: [
              { testResults: { some: { createdAt: { gte: thirtyDaysAgo } } } },
              { enrollments: { some: { createdAt: { gte: thirtyDaysAgo } } } },
              { transactions: { some: { createdAt: { gte: thirtyDaysAgo } } } },
            ],
          },
        ],
      },
    });

    // Get DAU trend for last 30 days
    const dauTrend: Record<string, number> = {};
    for (let i = 29; i >= 0; i--) {
      const dayStart = new Date(now.getTime() - (i + 1) * 24 * 60 * 60 * 1000);
      const dayEnd = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
      const count = await this.prisma.user.count({
        where: {
          AND: [
            { role: 'STUDENT' },
            {
              OR: [
                {
                  testResults: {
                    some: { createdAt: { gte: dayStart, lt: dayEnd } },
                  },
                },
                {
                  enrollments: {
                    some: { createdAt: { gte: dayStart, lt: dayEnd } },
                  },
                },
                {
                  transactions: {
                    some: { createdAt: { gte: dayStart, lt: dayEnd } },
                  },
                },
              ],
            },
          ],
        },
      });
      const dateStr = new Date(dayStart).toISOString().split('T')[0];
      dauTrend[dateStr] = count;
    }

    // Get test attempts trend
    const testAttemptsTrend: Record<string, number> = {};
    for (let i = 29; i >= 0; i--) {
      const dayStart = new Date(now.getTime() - (i + 1) * 24 * 60 * 60 * 1000);
      const dayEnd = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
      const count = await this.prisma.testResult.count({
        where: { createdAt: { gte: dayStart, lt: dayEnd } },
      });
      const dateStr = new Date(dayStart).toISOString().split('T')[0];
      testAttemptsTrend[dateStr] = count;
    }

    // Engagement breakdown
    const testActivation = await this.prisma.user.count({
      where: { testResults: { some: {} }, role: 'STUDENT' },
    });

    const enrollmentActivation = await this.prisma.user.count({
      where: { enrollments: { some: {} }, role: 'STUDENT' },
    });

    const totalStudents = await this.prisma.user.count({
      where: { role: 'STUDENT' },
    });
    const enrolledStudents = await this.prisma.user.count({
      where: { role: 'STUDENT', enrollments: { some: {} } },
    });

    // Engagement cohorts by signup period
    const weekStartDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const monthStartDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

    const newThisWeek = await this.prisma.user.count({
      where: { role: 'STUDENT', createdAt: { gte: weekStartDate } },
    });

    const newThisMonth = await this.prisma.user.count({
      where: { role: 'STUDENT', createdAt: { gte: monthStartDate } },
    });

    const retentionThisWeek = await this.prisma.user.count({
      where: {
        AND: [
          { role: 'STUDENT' },
          { createdAt: { gte: monthStartDate, lt: weekStartDate } },
          {
            OR: [
              { testResults: { some: { createdAt: { gte: oneDayAgo } } } },
              { enrollments: { some: { createdAt: { gte: oneDayAgo } } } },
            ],
          },
        ],
      },
    });

    // User registration trend (last 30 days)
    const registrationTrend: Record<string, number> = {};
    for (let i = 29; i >= 0; i--) {
      const dayStart = new Date(now.getTime() - (i + 1) * 24 * 60 * 60 * 1000);
      const dayEnd = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
      const count = await this.prisma.user.count({
        where: { createdAt: { gte: dayStart, lt: dayEnd }, role: 'STUDENT' },
      });
      const dateStr = new Date(dayStart).toISOString().split('T')[0];
      registrationTrend[dateStr] = count;
    }

    return {
      summary: {
        dau,
        wau,
        mau,
        dauWauRatio: wau > 0 ? ((dau / wau) * 100).toFixed(2) : '0',
        wauMauRatio: mau > 0 ? ((wau / mau) * 100).toFixed(2) : '0',
        testActivationRate:
          totalStudents > 0
            ? ((testActivation / totalStudents) * 100).toFixed(2)
            : '0',
        enrollmentActivationRate:
          totalStudents > 0
            ? ((enrollmentActivation / totalStudents) * 100).toFixed(2)
            : '0',
        newUsersThisWeek: newThisWeek,
        newUsersThisMonth: newThisMonth,
        retainedFromPreviousWeek: retentionThisWeek,
        totalStudents,
        enrollmentRate:
          totalStudents > 0
            ? ((enrolledStudents / totalStudents) * 100).toFixed(2)
            : '0',
        weeklyRetentionRate:
          totalStudents > 0 ? ((wau / totalStudents) * 100).toFixed(2) : '0',
        monthlyRetentionRate:
          totalStudents > 0 ? ((mau / totalStudents) * 100).toFixed(2) : '0',
      },
      dauTrend: Object.entries(dauTrend).map(([date, value]) => ({
        date,
        value,
      })),
      testAttemptsTrend: Object.entries(testAttemptsTrend).map(
        ([date, value]) => ({ date, value }),
      ),
      registrationTrend: Object.entries(registrationTrend).map(
        ([date, value]) => ({ date, value }),
      ),
    };
  }
}
