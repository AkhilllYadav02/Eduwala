import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma.service';

@Injectable()
export class CounsellingService {
  constructor(private prisma: PrismaService) {}

  async create(createCounsellorDto: any) {
    return this.prisma.counsellor.create({
      data: createCounsellorDto,
    });
  }

  async findAll() {
    return this.prisma.counsellor.findMany({
      orderBy: { createdAt: 'desc' },
      include: { bookings: true },
    });
  }

  async remove(id: string) {
    return this.prisma.counsellor.delete({
      where: { id },
    });
  }

  async getCounsellorPerformance() {
    const counsellors = await this.prisma.counsellor.findMany({
      include: {
        bookings: true,
      },
    });

    // Calculate metrics for each counsellor
    const counsellorMetrics = counsellors.map((counsellor) => {
      const bookings = counsellor.bookings;
      const totalBookings = bookings.length;
      const completedBookings = bookings.filter(
        (b) => b.status === 'COMPLETED',
      ).length;
      const cancelledBookings = bookings.filter(
        (b) => b.status === 'CANCELLED',
      ).length;
      const pendingBookings = bookings.filter(
        (b) => b.status === 'PENDING',
      ).length;

      return {
        id: counsellor.id,
        name: counsellor.name,
        expertise: counsellor.expertise,
        available: counsellor.available,
        totalBookings,
        completedBookings,
        cancelledBookings,
        pendingBookings,
        completionRate:
          totalBookings > 0 ? (completedBookings / totalBookings) * 100 : 0,
        cancellationRate:
          totalBookings > 0 ? (cancelledBookings / totalBookings) * 100 : 0,
        utilizationRate:
          totalBookings > 0
            ? ((completedBookings + pendingBookings) / totalBookings) * 100
            : 0,
      };
    });

    // Overall summary
    const totalCounsellors = counsellors.length;
    const totalBookings = counsellorMetrics.reduce(
      (sum, m) => sum + m.totalBookings,
      0,
    );
    const totalCompleted = counsellorMetrics.reduce(
      (sum, m) => sum + m.completedBookings,
      0,
    );
    const avgCompletionRate =
      totalBookings > 0 ? (totalCompleted / totalBookings) * 100 : 0;

    // Status distribution
    const statusDistribution = [
      {
        status: 'COMPLETED',
        count: counsellorMetrics.reduce(
          (sum, m) => sum + m.completedBookings,
          0,
        ),
      },
      {
        status: 'PENDING',
        count: counsellorMetrics.reduce((sum, m) => sum + m.pendingBookings, 0),
      },
      {
        status: 'CANCELLED',
        count: counsellorMetrics.reduce(
          (sum, m) => sum + m.cancelledBookings,
          0,
        ),
      },
    ];

    // Top performers (by completion rate and bookings)
    const topPerformers = counsellorMetrics
      .sort((a, b) => {
        const aScore = a.completionRate * a.totalBookings;
        const bScore = b.completionRate * b.totalBookings;
        return bScore - aScore;
      })
      .slice(0, 5);

    // Expertise distribution
    const expertiseDistribution = counsellorMetrics.reduce(
      (
        acc: Array<{ expertise: string; count: number; totalBookings: number }>,
        m,
      ) => {
        const existing = acc.find((e) => e.expertise === m.expertise);
        if (existing) {
          existing.count++;
          existing.totalBookings += m.totalBookings;
        } else {
          acc.push({
            expertise: m.expertise,
            count: 1,
            totalBookings: m.totalBookings,
          });
        }
        return acc;
      },
      [],
    );

    return {
      summary: {
        totalCounsellors,
        totalBookings,
        totalCompleted,
        avgCompletionRate,
        activeCounsellors: counsellors.filter((c) => c.available).length,
      },
      counsellorMetrics,
      statusDistribution,
      topPerformers,
      expertiseDistribution,
    };
  }
}
