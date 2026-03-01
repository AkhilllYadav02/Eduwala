import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma.service';

@Injectable()
export class CouponService {
  constructor(private prisma: PrismaService) {}

  async create(createCouponDto: any) {
    return this.prisma.coupon.create({
      data: {
        ...createCouponDto,
        validUntil: createCouponDto.validUntil
          ? new Date(createCouponDto.validUntil)
          : null,
      },
    });
  }

  async findAll() {
    return this.prisma.coupon.findMany({
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: string) {
    return this.prisma.coupon.findUnique({
      where: { id },
    });
  }

  async update(id: string, updateCouponDto: any) {
    return this.prisma.coupon.update({
      where: { id },
      data: {
        ...updateCouponDto,
        validUntil: updateCouponDto.validUntil
          ? new Date(updateCouponDto.validUntil)
          : undefined,
      },
    });
  }

  async remove(id: string) {
    return this.prisma.coupon.delete({
      where: { id },
    });
  }

  async getCouponAnalytics() {
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);

    // Get all active and inactive coupons
    const allCoupons = await this.prisma.coupon.findMany();
    const activeCoupons = await this.prisma.coupon.count({
      where: { isActive: true },
    });
    const expiredCoupons = await this.prisma.coupon.count({
      where: { validUntil: { lt: new Date() } },
    });

    // Get total revenue for reference
    const totalRevenue = await this.prisma.transaction.aggregate({
      where: { status: 'SUCCESS' },
      _sum: { amount: true },
    });

    // Coupon value statistics
    let flatDiscountCoupons = 0;
    let percentageDiscountCoupons = 0;
    let totalCouponValue = 0;

    allCoupons.forEach((coupon) => {
      if (coupon.discountType === 'FLAT') {
        flatDiscountCoupons++;
      } else if (coupon.discountType === 'PERCENTAGE') {
        percentageDiscountCoupons++;
      }
      totalCouponValue += coupon.value;
    });

    // Recently created coupons (last 30 days)
    const recentCoupons = await this.prisma.coupon.findMany({
      where: { createdAt: { gte: thirtyDaysAgo } },
      orderBy: { createdAt: 'desc' },
    });

    // Coupons expiring soon (next 7 days)
    const sevenDaysFromNow = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
    const expiringCoupons = await this.prisma.coupon.findMany({
      where: {
        isActive: true,
        validUntil: {
          gte: new Date(),
          lte: sevenDaysFromNow,
        },
      },
      orderBy: { validUntil: 'asc' },
    });

    return {
      summary: {
        totalCoupons: allCoupons.length,
        activeCoupons,
        expiredCoupons,
        flatDiscountCoupons,
        percentageDiscountCoupons,
        averageCouponValue:
          allCoupons.length > 0
            ? (totalCouponValue / allCoupons.length).toFixed(2)
            : '0',
        totalCouponValue: totalCouponValue.toFixed(2),
        referenceTotalRevenue: totalRevenue._sum.amount || 0,
        potentialDiscountImpact: allCoupons
          .reduce((sum, c) => {
            if (c.discountType === 'FLAT') return sum + c.value;
            // Estimate 10% of revenue as potential usage
            return (
              sum + (((totalRevenue._sum.amount || 0) * c.value) / 100) * 0.1
            );
          }, 0)
          .toFixed(2),
      },
      recentCoupons: recentCoupons.map((c) => ({
        id: c.id,
        code: c.code,
        discountType: c.discountType,
        value: c.value,
        isActive: c.isActive,
        validUntil: c.validUntil,
        createdAt: c.createdAt,
        status:
          c.validUntil && c.validUntil < new Date()
            ? 'EXPIRED'
            : c.isActive
              ? 'ACTIVE'
              : 'INACTIVE',
      })),
      expiringCoupons: expiringCoupons.map((c) => ({
        id: c.id,
        code: c.code,
        discountType: c.discountType,
        value: c.value,
        validUntil: c.validUntil,
        daysUntilExpiry: c.validUntil
          ? Math.ceil(
              (c.validUntil.getTime() - Date.now()) / (24 * 60 * 60 * 1000),
            )
          : 0,
      })),
      topCouponsByValue: allCoupons
        .sort((a, b) => b.value - a.value)
        .slice(0, 10)
        .map((c) => ({
          code: c.code,
          value: c.value,
          discountType: c.discountType,
          isActive: c.isActive,
        })),
      recommendations: [
        activeCoupons === 0
          ? 'No active coupons. Consider creating campaigns to boost conversions.'
          : null,
        expiringCoupons.length > 5
          ? 'Many coupons expiring soon. Review and extend if needed.'
          : null,
        flatDiscountCoupons === 0
          ? 'No flat discount coupons. Consider adding for customer appeal.'
          : null,
        percentageDiscountCoupons === 0
          ? 'No percentage discount coupons. Consider adding for high-value customers.'
          : null,
      ].filter(Boolean) as string[],
    };
  }
}
