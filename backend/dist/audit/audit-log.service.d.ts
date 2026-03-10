import { PrismaService } from '../prisma.service';
import { Request } from 'express';
export declare enum AuditAction {
    CREATE_USER = "CREATE_USER",
    UPDATE_USER = "UPDATE_USER",
    DELETE_USER = "DELETE_USER",
    CREATE_COURSE = "CREATE_COURSE",
    UPDATE_COURSE = "UPDATE_COURSE",
    DELETE_COURSE = "DELETE_COURSE",
    CREATE_COUPON = "CREATE_COUPON",
    UPDATE_COUPON = "UPDATE_COUPON",
    DELETE_COUPON = "DELETE_COUPON",
    CREATE_BLOG = "CREATE_BLOG",
    UPDATE_BLOG = "UPDATE_BLOG",
    DELETE_BLOG = "DELETE_BLOG",
    PUBLISH_BLOG = "PUBLISH_BLOG",
    UPDATE_SETTINGS = "UPDATE_SETTINGS",
    LOGIN_ADMIN = "LOGIN_ADMIN",
    ENABLE_2FA = "ENABLE_2FA",
    DISABLE_2FA = "DISABLE_2FA",
    VIEW_ANALYTICS = "VIEW_ANALYTICS",
    EXPORT_DATA = "EXPORT_DATA",
    CREATE_STUDY_ABROAD_LEAD = "CREATE_STUDY_ABROAD_LEAD",
    UPDATE_STUDY_ABROAD_LEAD = "UPDATE_STUDY_ABROAD_LEAD",
    DELETE_STUDY_ABROAD_LEAD = "DELETE_STUDY_ABROAD_LEAD",
    CREATE_STUDY_ABROAD_DESTINATION = "CREATE_STUDY_ABROAD_DESTINATION",
    UPDATE_STUDY_ABROAD_DESTINATION = "UPDATE_STUDY_ABROAD_DESTINATION",
    DELETE_STUDY_ABROAD_DESTINATION = "DELETE_STUDY_ABROAD_DESTINATION",
    CREATE_STUDY_ABROAD_PROGRAM = "CREATE_STUDY_ABROAD_PROGRAM",
    UPDATE_STUDY_ABROAD_PROGRAM = "UPDATE_STUDY_ABROAD_PROGRAM",
    DELETE_STUDY_ABROAD_PROGRAM = "DELETE_STUDY_ABROAD_PROGRAM",
    CREATE_STUDY_ABROAD_CONVERSION = "CREATE_STUDY_ABROAD_CONVERSION"
}
export interface AuditLogInput {
    adminId: string;
    action: AuditAction | string;
    resource: string;
    resourceId: string;
    changes?: {
        before?: any;
        after?: any;
    };
    status?: 'SUCCESS' | 'FAILED';
    details?: string;
    request?: Request;
}
export declare class AuditLogService {
    private prisma;
    constructor(prisma: PrismaService);
    log(input: AuditLogInput): Promise<void>;
    getLogsForAdmin(adminId: string, limit?: number, offset?: number): Promise<{
        id: string;
        status: string;
        createdAt: Date;
        ipAddress: string | null;
        userAgent: string | null;
        details: string | null;
        adminId: string;
        action: string;
        resource: string;
        resourceId: string;
        changes: import("@prisma/client/runtime/library").JsonValue | null;
    }[]>;
    getLogs(filters?: {
        action?: string;
        resource?: string;
        adminId?: string;
        startDate?: Date;
        endDate?: Date;
    }, limit?: number, offset?: number): Promise<{
        id: string;
        status: string;
        createdAt: Date;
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
    private extractIpAddress;
    cleanupOldLogs(daysToKeep?: number): Promise<number>;
}
