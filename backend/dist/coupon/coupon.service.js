"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.CouponService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma.service");
let CouponService = class CouponService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async create(createCouponDto) {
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
    async findOne(id) {
        return this.prisma.coupon.findUnique({
            where: { id },
        });
    }
    async update(id, updateCouponDto) {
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
    async remove(id) {
        return this.prisma.coupon.delete({
            where: { id },
        });
    }
    async getCouponAnalytics() {
        const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
        const allCoupons = await this.prisma.coupon.findMany();
        const activeCoupons = await this.prisma.coupon.count({
            where: { isActive: true },
        });
        const expiredCoupons = await this.prisma.coupon.count({
            where: { validUntil: { lt: new Date() } },
        });
        const totalRevenue = await this.prisma.transaction.aggregate({
            where: { status: 'SUCCESS' },
            _sum: { amount: true },
        });
        let flatDiscountCoupons = 0;
        let percentageDiscountCoupons = 0;
        let totalCouponValue = 0;
        allCoupons.forEach((coupon) => {
            if (coupon.discountType === 'FLAT') {
                flatDiscountCoupons++;
            }
            else if (coupon.discountType === 'PERCENTAGE') {
                percentageDiscountCoupons++;
            }
            totalCouponValue += coupon.value;
        });
        const recentCoupons = await this.prisma.coupon.findMany({
            where: { createdAt: { gte: thirtyDaysAgo } },
            orderBy: { createdAt: 'desc' },
        });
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
                averageCouponValue: allCoupons.length > 0
                    ? (totalCouponValue / allCoupons.length).toFixed(2)
                    : '0',
                totalCouponValue: totalCouponValue.toFixed(2),
                referenceTotalRevenue: totalRevenue._sum.amount || 0,
                potentialDiscountImpact: allCoupons
                    .reduce((sum, c) => {
                    if (c.discountType === 'FLAT')
                        return sum + c.value;
                    return (sum + (((totalRevenue._sum.amount || 0) * c.value) / 100) * 0.1);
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
                status: c.validUntil && c.validUntil < new Date()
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
                    ? Math.ceil((c.validUntil.getTime() - Date.now()) / (24 * 60 * 60 * 1000))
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
            ].filter(Boolean),
        };
    }
};
exports.CouponService = CouponService;
exports.CouponService = CouponService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], CouponService);
//# sourceMappingURL=coupon.service.js.map