import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma.service';

@Injectable()
export class PaymentService {
  constructor(private prisma: PrismaService) {}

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
