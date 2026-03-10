"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AdminService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma.service");
const client_1 = require("@prisma/client");
const bcrypt = __importStar(require("bcryptjs"));
let AdminService = class AdminService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async getDashboardStats() {
        const totalUsers = await this.prisma.user.count({
            where: {
                role: {
                    notIn: [client_1.Role.SUPER_ADMIN, client_1.Role.ADMIN, client_1.Role.ACADEMIC_ADMIN, client_1.Role.MARKETING_MANAGER, client_1.Role.SALES_TEAM, client_1.Role.SUPPORT_TEAM],
                },
            },
        });
        const totalCourses = await this.prisma.course.count();
        const transactionStats = await this.prisma.transaction.aggregate({
            where: { status: 'SUCCESS' },
            _sum: { amount: true },
            _count: true,
        });
        const totalRevenue = transactionStats._sum.amount || 0;
        const totalTransactions = transactionStats._count || 0;
        const featuredCourses = await this.prisma.course.count({
            where: { isFeatured: true },
        });
        const totalCmsPages = await this.prisma.page.count();
        return {
            totalRevenue,
            totalUsers,
            totalCourses,
            totalTransactions,
            featuredCourses,
            totalCmsPages,
        };
    }
    async getAllUsers(page = 1, pageSize = 20) {
        const skip = (page - 1) * pageSize;
        const totalUsers = await this.prisma.user.count({
            where: {
                role: {
                    notIn: [client_1.Role.SUPER_ADMIN, client_1.Role.ADMIN, client_1.Role.ACADEMIC_ADMIN, client_1.Role.MARKETING_MANAGER, client_1.Role.SALES_TEAM, client_1.Role.SUPPORT_TEAM],
                },
            },
        });
        const users = await this.prisma.user.findMany({
            where: {
                role: {
                    notIn: ['SUPER_ADMIN', 'ADMIN', 'ACADEMIC_ADMIN', 'MARKETING_MANAGER', 'SALES_TEAM', 'SUPPORT_TEAM'],
                },
            },
            select: {
                id: true,
                name: true,
                email: true,
                role: true,
                createdAt: true,
                careerGoal: true,
                targetExam: true,
                currentClass: true,
                medium: true,
                preferredLanguage: true,
                targetLocation: true,
                budgetRange: true,
                _count: {
                    select: {
                        enrollments: true,
                        testResults: true,
                        transactions: true,
                    },
                },
            },
            orderBy: { createdAt: 'desc' },
            skip,
            take: pageSize,
        });
        const usersWithSpent = await Promise.all(users.map(async (user) => {
            const totalSpent = await this.prisma.transaction.aggregate({
                where: {
                    userId: user.id,
                    status: 'SUCCESS',
                },
                _sum: {
                    amount: true,
                },
            });
            return {
                ...user,
                totalSpent: totalSpent._sum.amount || 0,
                enrollmentCount: user._count.enrollments,
                testsTaken: user._count.testResults,
                purchaseCount: user._count.transactions,
            };
        }));
        const data = usersWithSpent.map(({ _count: _unused, ...user }) => user);
        return {
            data,
            pagination: {
                currentPage: page,
                pageSize,
                totalItems: totalUsers,
                totalPages: Math.ceil(totalUsers / pageSize),
            },
        };
    }
    async getUserById(id) {
        const user = await this.prisma.user.findUnique({
            where: { id },
            include: {
                enrollments: {
                    include: {
                        course: {
                            select: {
                                id: true,
                                title: true,
                                price: true,
                            },
                        },
                    },
                },
                testResults: {
                    select: {
                        id: true,
                        score: true,
                        total: true,
                        createdAt: true,
                        test: {
                            select: {
                                title: true,
                            },
                        },
                    },
                    take: 10,
                    orderBy: { createdAt: 'desc' },
                },
                transactions: {
                    select: {
                        id: true,
                        amount: true,
                        status: true,
                        createdAt: true,
                        course: {
                            select: {
                                title: true,
                            },
                        },
                    },
                    orderBy: { createdAt: 'desc' },
                },
            },
        });
        if (!user)
            return null;
        const totalSpent = await this.prisma.transaction.aggregate({
            where: {
                userId: id,
                status: 'SUCCESS',
            },
            _sum: {
                amount: true,
            },
        });
        return {
            ...user,
            totalSpent: totalSpent._sum.amount || 0,
        };
    }
    async getUserDemographics() {
        const adminRoles = [client_1.Role.SUPER_ADMIN, client_1.Role.ADMIN, client_1.Role.ACADEMIC_ADMIN, client_1.Role.MARKETING_MANAGER, client_1.Role.SALES_TEAM, client_1.Role.SUPPORT_TEAM];
        const whereClause = {
            role: {
                notIn: adminRoles,
            },
        };
        const [totalUsers, careerGoals, targetExams, classes, mediums, locations, budgetRanges, leadDestinations,] = await Promise.all([
            this.prisma.user.count({ where: whereClause }),
            this.prisma.user.groupBy({ by: ['careerGoal'], where: whereClause, _count: { _all: true } }),
            this.prisma.user.groupBy({ by: ['targetExam'], where: whereClause, _count: { _all: true } }),
            this.prisma.user.groupBy({
                by: ['currentClass'],
                where: whereClause,
                _count: { _all: true },
            }),
            this.prisma.user.groupBy({ by: ['medium'], where: whereClause, _count: { _all: true } }),
            this.prisma.user.groupBy({
                by: ['targetLocation'],
                where: whereClause,
                _count: { _all: true },
            }),
            this.prisma.user.groupBy({ by: ['budgetRange'], where: whereClause, _count: { _all: true } }),
            this.prisma.studyAbroadLead.groupBy({
                by: ['preferredDestination'],
                _count: { _all: true },
            }),
        ]);
        const formatData = (data, key) => data
            .map((item) => ({
            name: item[key] || 'Unspecified',
            value: item._count._all,
        }))
            .sort((a, b) => b.value - a.value);
        return {
            totalUsers,
            careerGoals: formatData(careerGoals, 'careerGoal'),
            targetExams: formatData(targetExams, 'targetExam'),
            classes: formatData(classes, 'currentClass'),
            mediums: formatData(mediums, 'medium'),
            locations: formatData(locations, 'targetLocation'),
            budgetRanges: formatData(budgetRanges, 'budgetRange'),
            leadDestinations: formatData(leadDestinations, 'preferredDestination'),
        };
    }
    async deleteUser(id) {
        return this.prisma.user.delete({
            where: { id },
        });
    }
    async deleteBulkUsers(ids) {
        return this.prisma.user.deleteMany({
            where: {
                id: {
                    in: ids,
                },
            },
        });
    }
    async updateUserRole(id, role) {
        return this.prisma.user.update({
            where: { id },
            data: { role },
        });
    }
    async createUser(data) {
        const existing = await this.prisma.user.findUnique({
            where: { email: data.email },
        });
        if (existing) {
            throw new common_1.ConflictException(`User with email ${data.email} already exists`);
        }
        const hashedPassword = await bcrypt.hash(data.password, 10);
        return this.prisma.user.create({
            data: {
                email: data.email,
                password: hashedPassword,
                name: data.name,
                role: data.role ?? client_1.Role.STUDENT,
            },
            select: {
                id: true,
                email: true,
                name: true,
                role: true,
                createdAt: true,
            },
        });
    }
    async resetUserPassword(id, newPassword) {
        const hashedPassword = await bcrypt.hash(newPassword, 10);
        return this.prisma.user.update({
            where: { id },
            data: { password: hashedPassword },
            select: { id: true, email: true, name: true, role: true },
        });
    }
    async getUserChurnAnalysis() {
        const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
        const sixtyDaysAgo = new Date(Date.now() - 60 * 24 * 60 * 60 * 1000);
        const ninetyDaysAgo = new Date(Date.now() - 90 * 24 * 60 * 60 * 1000);
        const totalUsers = await this.prisma.user.count({
            where: {
                role: {
                    notIn: [client_1.Role.SUPER_ADMIN, client_1.Role.ADMIN, client_1.Role.ACADEMIC_ADMIN, client_1.Role.MARKETING_MANAGER, client_1.Role.SALES_TEAM, client_1.Role.SUPPORT_TEAM],
                },
            },
        });
        const churnedUsers30 = await this.prisma.user.count({
            where: {
                AND: [
                    { role: 'STUDENT' },
                    {
                        OR: [
                            { testResults: { none: { createdAt: { gte: thirtyDaysAgo } } } },
                            { enrollments: { none: { createdAt: { gte: thirtyDaysAgo } } } },
                            { transactions: { none: { createdAt: { gte: thirtyDaysAgo } } } },
                        ],
                    },
                ],
            },
        });
        const churnedUsers60 = await this.prisma.user.count({
            where: {
                AND: [
                    { role: 'STUDENT' },
                    {
                        OR: [
                            { testResults: { none: { createdAt: { gte: sixtyDaysAgo } } } },
                            { enrollments: { none: { createdAt: { gte: sixtyDaysAgo } } } },
                            { transactions: { none: { createdAt: { gte: sixtyDaysAgo } } } },
                        ],
                    },
                ],
            },
        });
        const churnedUsers90 = await this.prisma.user.count({
            where: {
                AND: [
                    { role: 'STUDENT' },
                    {
                        OR: [
                            { testResults: { none: { createdAt: { gte: ninetyDaysAgo } } } },
                            { enrollments: { none: { createdAt: { gte: ninetyDaysAgo } } } },
                            { transactions: { none: { createdAt: { gte: ninetyDaysAgo } } } },
                        ],
                    },
                ],
            },
        });
        const fourteenDaysAgo = new Date(Date.now() - 14 * 24 * 60 * 60 * 1000);
        const atRiskUsers = await this.prisma.user.findMany({
            where: {
                AND: [
                    { role: 'STUDENT' },
                    {
                        OR: [
                            {
                                testResults: {
                                    some: {
                                        createdAt: { gte: thirtyDaysAgo, lt: fourteenDaysAgo },
                                    },
                                },
                            },
                            {
                                enrollments: {
                                    some: {
                                        createdAt: { gte: thirtyDaysAgo, lt: fourteenDaysAgo },
                                    },
                                },
                            },
                            {
                                transactions: {
                                    some: {
                                        createdAt: { gte: thirtyDaysAgo, lt: fourteenDaysAgo },
                                    },
                                },
                            },
                        ],
                    },
                ],
            },
            select: {
                id: true,
                email: true,
                name: true,
                careerGoal: true,
                targetExam: true,
                createdAt: true,
                testResults: {
                    select: { createdAt: true },
                    orderBy: { createdAt: 'desc' },
                    take: 1,
                },
                enrollments: {
                    select: { createdAt: true },
                    orderBy: { createdAt: 'desc' },
                    take: 1,
                },
                transactions: {
                    select: { createdAt: true },
                    orderBy: { createdAt: 'desc' },
                    take: 1,
                },
            },
            take: 20,
        });
        const highValueChurned = await this.prisma.user.findMany({
            where: {
                AND: [
                    { role: 'STUDENT' },
                    {
                        transactions: {
                            some: { status: 'SUCCESS', amount: { gte: 1000 } },
                        },
                    },
                    {
                        OR: [
                            { testResults: { none: { createdAt: { gte: thirtyDaysAgo } } } },
                            { enrollments: { none: { createdAt: { gte: thirtyDaysAgo } } } },
                            { transactions: { none: { createdAt: { gte: thirtyDaysAgo } } } },
                        ],
                    },
                ],
            },
            select: {
                id: true,
                email: true,
                name: true,
                transactions: {
                    where: { status: 'SUCCESS' },
                    select: { amount: true },
                },
            },
            take: 20,
        });
        const studentUsers = await this.prisma.user.count({
            where: { role: 'STUDENT' },
        });
        return {
            summary: {
                totalUsers,
                totalStudents: studentUsers,
                churnedCount30Days: churnedUsers30,
                churnedCount60Days: churnedUsers60,
                churnedCount90Days: churnedUsers90,
                churnRate30Days: studentUsers > 0
                    ? ((churnedUsers30 / studentUsers) * 100).toFixed(2)
                    : '0.00',
                churnRate60Days: studentUsers > 0
                    ? ((churnedUsers60 / studentUsers) * 100).toFixed(2)
                    : '0.00',
                churnRate90Days: studentUsers > 0
                    ? ((churnedUsers90 / studentUsers) * 100).toFixed(2)
                    : '0.00',
                atRiskCount: atRiskUsers.length,
                atRiskPercentage: studentUsers > 0
                    ? ((atRiskUsers.length / studentUsers) * 100).toFixed(2)
                    : '0.00',
                highValueChurnedCount: highValueChurned.length,
            },
            atRiskUsers: atRiskUsers.map((user) => ({
                ...user,
                lastActivity: new Date(Math.max(user.testResults[0]?.createdAt?.getTime() || 0, user.enrollments[0]?.createdAt?.getTime() || 0, user.transactions[0]?.createdAt?.getTime() || 0)),
            })),
            highValueChurned: highValueChurned.map((user) => ({
                ...user,
                totalSpent: user.transactions.reduce((sum, t) => sum + t.amount, 0),
            })),
        };
    }
};
exports.AdminService = AdminService;
exports.AdminService = AdminService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], AdminService);
//# sourceMappingURL=admin.service.js.map