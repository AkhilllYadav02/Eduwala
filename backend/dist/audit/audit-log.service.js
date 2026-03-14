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
exports.AuditLogService = exports.AuditAction = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma.service");
var AuditAction;
(function (AuditAction) {
    AuditAction["CREATE_USER"] = "CREATE_USER";
    AuditAction["UPDATE_USER"] = "UPDATE_USER";
    AuditAction["DELETE_USER"] = "DELETE_USER";
    AuditAction["CREATE_COURSE"] = "CREATE_COURSE";
    AuditAction["UPDATE_COURSE"] = "UPDATE_COURSE";
    AuditAction["DELETE_COURSE"] = "DELETE_COURSE";
    AuditAction["CREATE_COUPON"] = "CREATE_COUPON";
    AuditAction["UPDATE_COUPON"] = "UPDATE_COUPON";
    AuditAction["DELETE_COUPON"] = "DELETE_COUPON";
    AuditAction["CREATE_BLOG"] = "CREATE_BLOG";
    AuditAction["UPDATE_BLOG"] = "UPDATE_BLOG";
    AuditAction["DELETE_BLOG"] = "DELETE_BLOG";
    AuditAction["PUBLISH_BLOG"] = "PUBLISH_BLOG";
    AuditAction["UPDATE_SETTINGS"] = "UPDATE_SETTINGS";
    AuditAction["LOGIN_ADMIN"] = "LOGIN_ADMIN";
    AuditAction["ENABLE_2FA"] = "ENABLE_2FA";
    AuditAction["DISABLE_2FA"] = "DISABLE_2FA";
    AuditAction["VIEW_ANALYTICS"] = "VIEW_ANALYTICS";
    AuditAction["EXPORT_DATA"] = "EXPORT_DATA";
    AuditAction["CREATE_STUDY_ABROAD_LEAD"] = "CREATE_STUDY_ABROAD_LEAD";
    AuditAction["UPDATE_STUDY_ABROAD_LEAD"] = "UPDATE_STUDY_ABROAD_LEAD";
    AuditAction["DELETE_STUDY_ABROAD_LEAD"] = "DELETE_STUDY_ABROAD_LEAD";
    AuditAction["CREATE_STUDY_ABROAD_DESTINATION"] = "CREATE_STUDY_ABROAD_DESTINATION";
    AuditAction["UPDATE_STUDY_ABROAD_DESTINATION"] = "UPDATE_STUDY_ABROAD_DESTINATION";
    AuditAction["DELETE_STUDY_ABROAD_DESTINATION"] = "DELETE_STUDY_ABROAD_DESTINATION";
    AuditAction["CREATE_STUDY_ABROAD_PROGRAM"] = "CREATE_STUDY_ABROAD_PROGRAM";
    AuditAction["UPDATE_STUDY_ABROAD_PROGRAM"] = "UPDATE_STUDY_ABROAD_PROGRAM";
    AuditAction["DELETE_STUDY_ABROAD_PROGRAM"] = "DELETE_STUDY_ABROAD_PROGRAM";
    AuditAction["CREATE_STUDY_ABROAD_CONVERSION"] = "CREATE_STUDY_ABROAD_CONVERSION";
})(AuditAction || (exports.AuditAction = AuditAction = {}));
let AuditLogService = class AuditLogService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async log(input) {
        try {
            const ipAddress = this.extractIpAddress(input.request);
            const userAgent = input.request?.get('user-agent') || undefined;
            await this.prisma.auditLog.create({
                data: {
                    adminId: input.adminId,
                    action: input.action,
                    resource: input.resource,
                    resourceId: input.resourceId,
                    changes: input.changes ? JSON.stringify(input.changes) : undefined,
                    ipAddress,
                    userAgent,
                    status: input.status || 'SUCCESS',
                    details: input.details,
                },
            });
        }
        catch (error) {
            console.error('Error logging audit entry:', error);
        }
    }
    async getLogsForAdmin(adminId, limit = 50, offset = 0) {
        return this.prisma.auditLog.findMany({
            where: { adminId },
            orderBy: { createdAt: 'desc' },
            take: limit,
            skip: offset,
        });
    }
    async getLogs(filters, limit = 100, offset = 0) {
        const where = {};
        if (filters?.action)
            where.action = filters.action;
        if (filters?.resource)
            where.resource = filters.resource;
        if (filters?.adminId)
            where.adminId = filters.adminId;
        if (filters?.startDate || filters?.endDate) {
            where.createdAt = {};
            if (filters.startDate)
                where.createdAt.gte = filters.startDate;
            if (filters.endDate)
                where.createdAt.lte = filters.endDate;
        }
        return this.prisma.auditLog.findMany({
            where,
            orderBy: { createdAt: 'desc' },
            take: limit,
            skip: offset,
        });
    }
    async getSummary(adminId) {
        const where = adminId ? { adminId } : {};
        const [totalActions, failedActions, actionCounts] = await Promise.all([
            this.prisma.auditLog.count({ where }),
            this.prisma.auditLog.count({
                where: { ...where, status: 'FAILED' },
            }),
            this.prisma.auditLog.groupBy({
                by: ['action'],
                where,
                _count: true,
            }),
        ]);
        return {
            totalActions,
            failedActions,
            successRate: totalActions > 0
                ? (((totalActions - failedActions) / totalActions) * 100).toFixed(2)
                : '100.00',
            actionBreakdown: actionCounts.map((ac) => ({
                action: ac.action,
                count: ac._count,
            })),
        };
    }
    extractIpAddress(request) {
        if (!request)
            return undefined;
        return (request.headers['x-forwarded-for']?.split(',')[0] ||
            request.headers['x-real-ip'] ||
            request.socket?.remoteAddress ||
            undefined);
    }
    async cleanupOldLogs(daysToKeep = 90) {
        const cutoffDate = new Date(Date.now() - daysToKeep * 24 * 60 * 60 * 1000);
        const result = await this.prisma.auditLog.deleteMany({
            where: {
                createdAt: { lt: cutoffDate },
            },
        });
        return result.count;
    }
};
exports.AuditLogService = AuditLogService;
exports.AuditLogService = AuditLogService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], AuditLogService);
//# sourceMappingURL=audit-log.service.js.map