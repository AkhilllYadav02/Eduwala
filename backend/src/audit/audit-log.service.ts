import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { Request } from 'express';

export enum AuditAction {
  CREATE_USER = 'CREATE_USER',
  UPDATE_USER = 'UPDATE_USER',
  DELETE_USER = 'DELETE_USER',
  CREATE_COURSE = 'CREATE_COURSE',
  UPDATE_COURSE = 'UPDATE_COURSE',
  DELETE_COURSE = 'DELETE_COURSE',
  CREATE_COUPON = 'CREATE_COUPON',
  UPDATE_COUPON = 'UPDATE_COUPON',
  DELETE_COUPON = 'DELETE_COUPON',
  CREATE_BLOG = 'CREATE_BLOG',
  UPDATE_BLOG = 'UPDATE_BLOG',
  DELETE_BLOG = 'DELETE_BLOG',
  PUBLISH_BLOG = 'PUBLISH_BLOG',
  UPDATE_SETTINGS = 'UPDATE_SETTINGS',
  LOGIN_ADMIN = 'LOGIN_ADMIN',
  ENABLE_2FA = 'ENABLE_2FA',
  DISABLE_2FA = 'DISABLE_2FA',
  VIEW_ANALYTICS = 'VIEW_ANALYTICS',
  EXPORT_DATA = 'EXPORT_DATA',
  CREATE_STUDY_ABROAD_LEAD = 'CREATE_STUDY_ABROAD_LEAD',
  UPDATE_STUDY_ABROAD_LEAD = 'UPDATE_STUDY_ABROAD_LEAD',
  DELETE_STUDY_ABROAD_LEAD = 'DELETE_STUDY_ABROAD_LEAD',
  CREATE_STUDY_ABROAD_DESTINATION = 'CREATE_STUDY_ABROAD_DESTINATION',
  UPDATE_STUDY_ABROAD_DESTINATION = 'UPDATE_STUDY_ABROAD_DESTINATION',
  DELETE_STUDY_ABROAD_DESTINATION = 'DELETE_STUDY_ABROAD_DESTINATION',
  CREATE_STUDY_ABROAD_PROGRAM = 'CREATE_STUDY_ABROAD_PROGRAM',
  UPDATE_STUDY_ABROAD_PROGRAM = 'UPDATE_STUDY_ABROAD_PROGRAM',
  DELETE_STUDY_ABROAD_PROGRAM = 'DELETE_STUDY_ABROAD_PROGRAM',
  CREATE_STUDY_ABROAD_CONVERSION = 'CREATE_STUDY_ABROAD_CONVERSION',
}

export interface AuditLogInput {
  adminId: string;
  action: AuditAction | string;
  resource: string;
  resourceId: string;
  changes?: { before?: any; after?: any };
  status?: 'SUCCESS' | 'FAILED';
  details?: string;
  request?: Request;
}

@Injectable()
export class AuditLogService {
  constructor(private prisma: PrismaService) {}

  /**
   * Log an admin action
   */
  async log(input: AuditLogInput): Promise<void> {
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
    } catch (error) {
      // Log service errors should not break the app
      console.error('Error logging audit entry:', error);
    }
  }

  /**
   * Get audit logs for an admin (optional)
   */
  async getLogsForAdmin(
    adminId: string,
    limit: number = 50,
    offset: number = 0,
  ) {
    return this.prisma.auditLog.findMany({
      where: { adminId },
      orderBy: { createdAt: 'desc' },
      take: limit,
      skip: offset,
    });
  }

  /**
   * Get all audit logs with optional filtering
   */
  async getLogs(
    filters?: {
      action?: string;
      resource?: string;
      adminId?: string;
      startDate?: Date;
      endDate?: Date;
    },
    limit: number = 100,
    offset: number = 0,
  ) {
    const where: any = {};

    if (filters?.action) where.action = filters.action;
    if (filters?.resource) where.resource = filters.resource;
    if (filters?.adminId) where.adminId = filters.adminId;

    if (filters?.startDate || filters?.endDate) {
      where.createdAt = {};
      if (filters.startDate) where.createdAt.gte = filters.startDate;
      if (filters.endDate) where.createdAt.lte = filters.endDate;
    }

    return this.prisma.auditLog.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      take: limit,
      skip: offset,
    });
  }

  /**
   * Get summary statistics for audit logs
   */
  async getSummary(adminId?: string) {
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
      successRate:
        totalActions > 0
          ? (((totalActions - failedActions) / totalActions) * 100).toFixed(2)
          : '100.00',
      actionBreakdown: actionCounts.map((ac) => ({
        action: ac.action,
        count: ac._count,
      })),
    };
  }

  /**
   * Extract IP address from request
   */
  private extractIpAddress(request?: Request): string | undefined {
    if (!request) return undefined;

    return (
      (request.headers['x-forwarded-for'] as string)?.split(',')[0] ||
      (request.headers['x-real-ip'] as string) ||
      request.socket?.remoteAddress ||
      undefined
    );
  }

  /**
   * Clean up old audit logs (older than N days)
   */
  async cleanupOldLogs(daysToKeep: number = 90): Promise<number> {
    const cutoffDate = new Date(Date.now() - daysToKeep * 24 * 60 * 60 * 1000);

    const result = await this.prisma.auditLog.deleteMany({
      where: {
        createdAt: { lt: cutoffDate },
      },
    });

    return result.count;
  }
}
