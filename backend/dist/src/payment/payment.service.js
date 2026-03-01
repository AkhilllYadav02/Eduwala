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
exports.PaymentService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma.service");
let PaymentService = class PaymentService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async findAll() {
        return this.prisma.transaction.findMany({
            include: {
                user: { select: { name: true, email: true } },
                course: { select: { title: true } },
            },
            orderBy: { createdAt: 'desc' },
        });
    }
    async findOne(id) {
        return this.prisma.transaction.findUnique({
            where: { id },
            include: {
                user: true,
                course: true,
            },
        });
    }
    async getPaymentHealth() {
        const allTransactions = await this.prisma.transaction.findMany({
            select: {
                id: true,
                amount: true,
                status: true,
                createdAt: true,
                razorpayPaymentId: true,
            },
        });
        const totalTransactions = allTransactions.length;
        const successfulTransactions = allTransactions.filter((t) => t.status === 'SUCCESS').length;
        const failedTransactions = allTransactions.filter((t) => t.status === 'PENDING').length;
        const successRate = totalTransactions > 0
            ? (successfulTransactions / totalTransactions) * 100
            : 0;
        const failureRate = totalTransactions > 0
            ? (failedTransactions / totalTransactions) * 100
            : 0;
        const byStatus = {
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
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
        const last30Days = allTransactions.filter((t) => t.createdAt >= thirtyDaysAgo);
        const last30DaysSuccess = last30Days.filter((t) => t.status === 'SUCCESS').length;
        const last30DaysSuccessRate = last30Days.length > 0 ? (last30DaysSuccess / last30Days.length) * 100 : 0;
        const transactionSizes = {
            'Micro (₹0-500)': 0,
            'Small (₹500-2000)': 0,
            'Medium (₹2000-5000)': 0,
            'Large (₹5000+)': 0,
        };
        allTransactions.forEach((t) => {
            if (t.amount <= 500)
                transactionSizes['Micro (₹0-500)']++;
            else if (t.amount <= 2000)
                transactionSizes['Small (₹500-2000)']++;
            else if (t.amount <= 5000)
                transactionSizes['Medium (₹2000-5000)']++;
            else
                transactionSizes['Large (₹5000+)']++;
        });
        const withPaymentId = allTransactions.filter((t) => t.razorpayPaymentId).length;
        const directPayments = allTransactions.filter((t) => !t.razorpayPaymentId).length;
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
            transactionSizeDistribution: Object.entries(transactionSizes).map(([size, count]) => ({
                size,
                count,
            })),
            paymentMethodInsights: {
                razorpay: withPaymentId,
                direct: directPayments,
                razorpayPercentage: totalTransactions > 0
                    ? Math.round((withPaymentId / totalTransactions) * 100)
                    : 0,
            },
        };
    }
};
exports.PaymentService = PaymentService;
exports.PaymentService = PaymentService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], PaymentService);
//# sourceMappingURL=payment.service.js.map