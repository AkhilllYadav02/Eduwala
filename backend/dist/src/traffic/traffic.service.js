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
exports.TrafficService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma.service");
const client_1 = require("@prisma/client");
let TrafficService = class TrafficService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async getTrafficSourceMetrics() {
        const adminRoles = [
            client_1.Role.SUPER_ADMIN,
            client_1.Role.ADMIN,
            client_1.Role.ACADEMIC_ADMIN,
            client_1.Role.MARKETING_MANAGER,
            client_1.Role.SALES_TEAM,
            client_1.Role.SUPPORT_TEAM,
        ];
        const sources = await this.prisma.user.groupBy({
            by: ['visitSource'],
            where: {
                role: {
                    notIn: adminRoles,
                },
            },
            _count: { _all: true },
        });
        const metrics = [];
        for (const sourceData of sources) {
            const source = sourceData.visitSource || 'direct';
            const count = sourceData._count;
            const visits = count._all || 0;
            const uniqueVisitors = await this.prisma.user.count({
                where: {
                    visitSource: source,
                    role: {
                        notIn: adminRoles,
                    },
                },
            });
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
            const conversionRate = visits > 0 ? parseFloat(((conversions / visits) * 100).toFixed(2)) : 0;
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
            const bounceRate = visits > 0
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
    async getTrafficTrends() {
        const adminRoles = [
            client_1.Role.SUPER_ADMIN,
            client_1.Role.ADMIN,
            client_1.Role.ACADEMIC_ADMIN,
            client_1.Role.MARKETING_MANAGER,
            client_1.Role.SALES_TEAM,
            client_1.Role.SUPPORT_TEAM,
        ];
        const trends = [];
        const now = new Date();
        for (let i = 6; i >= 0; i--) {
            const dayStart = new Date(now);
            dayStart.setDate(dayStart.getDate() - i);
            dayStart.setHours(0, 0, 0, 0);
            const dayEnd = new Date(dayStart);
            dayEnd.setHours(23, 59, 59, 999);
            const dayOfWeek = dayStart.toLocaleDateString('en-US', { weekday: 'short' });
            const sourceCount = {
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
                const source = (sourceData.visitSource || 'direct').toLowerCase();
                const count = sourceData._count;
                const allCount = count._all || 0;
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
    formatSourceName(source) {
        if (!source)
            return 'Direct';
        return source.charAt(0).toUpperCase() + source.slice(1);
    }
};
exports.TrafficService = TrafficService;
exports.TrafficService = TrafficService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], TrafficService);
//# sourceMappingURL=traffic.service.js.map