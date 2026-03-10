import { PrismaService } from '../prisma.service';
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
export declare class TrafficService {
    private prisma;
    constructor(prisma: PrismaService);
    getTrafficSourceMetrics(): Promise<TrafficMetrics[]>;
    getTrafficTrends(): Promise<TrafficTrend[]>;
    private formatSourceName;
}
