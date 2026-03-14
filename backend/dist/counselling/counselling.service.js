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
exports.CounsellingService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma.service");
let CounsellingService = class CounsellingService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async create(createCounsellorDto) {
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
    async remove(id) {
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
        const counsellorMetrics = counsellors.map((counsellor) => {
            const bookings = counsellor.bookings;
            const totalBookings = bookings.length;
            const completedBookings = bookings.filter((b) => b.status === 'COMPLETED').length;
            const cancelledBookings = bookings.filter((b) => b.status === 'CANCELLED').length;
            const pendingBookings = bookings.filter((b) => b.status === 'PENDING').length;
            return {
                id: counsellor.id,
                name: counsellor.name,
                expertise: counsellor.expertise,
                available: counsellor.available,
                totalBookings,
                completedBookings,
                cancelledBookings,
                pendingBookings,
                completionRate: totalBookings > 0 ? (completedBookings / totalBookings) * 100 : 0,
                cancellationRate: totalBookings > 0 ? (cancelledBookings / totalBookings) * 100 : 0,
                utilizationRate: totalBookings > 0
                    ? ((completedBookings + pendingBookings) / totalBookings) * 100
                    : 0,
            };
        });
        const totalCounsellors = counsellors.length;
        const totalBookings = counsellorMetrics.reduce((sum, m) => sum + m.totalBookings, 0);
        const totalCompleted = counsellorMetrics.reduce((sum, m) => sum + m.completedBookings, 0);
        const avgCompletionRate = totalBookings > 0 ? (totalCompleted / totalBookings) * 100 : 0;
        const statusDistribution = [
            {
                status: 'COMPLETED',
                count: counsellorMetrics.reduce((sum, m) => sum + m.completedBookings, 0),
            },
            {
                status: 'PENDING',
                count: counsellorMetrics.reduce((sum, m) => sum + m.pendingBookings, 0),
            },
            {
                status: 'CANCELLED',
                count: counsellorMetrics.reduce((sum, m) => sum + m.cancelledBookings, 0),
            },
        ];
        const topPerformers = counsellorMetrics
            .sort((a, b) => {
            const aScore = a.completionRate * a.totalBookings;
            const bScore = b.completionRate * b.totalBookings;
            return bScore - aScore;
        })
            .slice(0, 5);
        const expertiseDistribution = counsellorMetrics.reduce((acc, m) => {
            const existing = acc.find((e) => e.expertise === m.expertise);
            if (existing) {
                existing.count++;
                existing.totalBookings += m.totalBookings;
            }
            else {
                acc.push({
                    expertise: m.expertise,
                    count: 1,
                    totalBookings: m.totalBookings,
                });
            }
            return acc;
        }, []);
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
};
exports.CounsellingService = CounsellingService;
exports.CounsellingService = CounsellingService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], CounsellingService);
//# sourceMappingURL=counselling.service.js.map