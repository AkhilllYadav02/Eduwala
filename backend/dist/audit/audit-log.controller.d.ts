import { AuditLogService } from './audit-log.service';
export declare class AuditLogController {
    private auditLogService;
    constructor(auditLogService: AuditLogService);
    getLogs(action?: string, resource?: string, adminId?: string, limit?: string, offset?: string): Promise<{
        id: string;
        createdAt: Date;
        status: string;
        ipAddress: string | null;
        userAgent: string | null;
        details: string | null;
        adminId: string;
        action: string;
        resource: string;
        resourceId: string;
        changes: import("@prisma/client/runtime/library").JsonValue | null;
    }[]>;
    getMyLogs(req: any, limit?: string, offset?: string): Promise<{
        id: string;
        createdAt: Date;
        status: string;
        ipAddress: string | null;
        userAgent: string | null;
        details: string | null;
        adminId: string;
        action: string;
        resource: string;
        resourceId: string;
        changes: import("@prisma/client/runtime/library").JsonValue | null;
    }[]>;
    getSummary(adminId?: string): Promise<{
        totalActions: number;
        failedActions: number;
        successRate: string;
        actionBreakdown: {
            action: string;
            count: number;
        }[];
    }>;
    getMySummary(req: any): Promise<{
        totalActions: number;
        failedActions: number;
        successRate: string;
        actionBreakdown: {
            action: string;
            count: number;
        }[];
    }>;
}
