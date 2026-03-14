import { CouponService } from './coupon.service';
export declare class CouponController {
    private readonly couponService;
    constructor(couponService: CouponService);
    create(createCouponDto: any): Promise<{
        id: string;
        createdAt: Date;
        value: number;
        code: string;
        discountType: string;
        validUntil: Date | null;
        isActive: boolean;
    }>;
    findAll(): Promise<{
        id: string;
        createdAt: Date;
        value: number;
        code: string;
        discountType: string;
        validUntil: Date | null;
        isActive: boolean;
    }[]>;
    findOne(id: string): Promise<{
        id: string;
        createdAt: Date;
        value: number;
        code: string;
        discountType: string;
        validUntil: Date | null;
        isActive: boolean;
    } | null>;
    update(id: string, updateCouponDto: any): Promise<{
        id: string;
        createdAt: Date;
        value: number;
        code: string;
        discountType: string;
        validUntil: Date | null;
        isActive: boolean;
    }>;
    remove(id: string): Promise<{
        id: string;
        createdAt: Date;
        value: number;
        code: string;
        discountType: string;
        validUntil: Date | null;
        isActive: boolean;
    }>;
    getCouponAnalytics(): Promise<{
        summary: {
            totalCoupons: number;
            activeCoupons: number;
            expiredCoupons: number;
            flatDiscountCoupons: number;
            percentageDiscountCoupons: number;
            averageCouponValue: string;
            totalCouponValue: string;
            referenceTotalRevenue: number;
            potentialDiscountImpact: string;
        };
        recentCoupons: {
            id: string;
            code: string;
            discountType: string;
            value: number;
            isActive: boolean;
            validUntil: Date | null;
            createdAt: Date;
            status: string;
        }[];
        expiringCoupons: {
            id: string;
            code: string;
            discountType: string;
            value: number;
            validUntil: Date | null;
            daysUntilExpiry: number;
        }[];
        topCouponsByValue: {
            code: string;
            value: number;
            discountType: string;
            isActive: boolean;
        }[];
        recommendations: string[];
    }>;
}
