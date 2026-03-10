import { IntegrationsService } from './integrations.service';
import { AuditLogService } from '../audit/audit-log.service';
export declare class IntegrationsController {
    private readonly integrationsService;
    private readonly auditLogService;
    constructor(integrationsService: IntegrationsService, auditLogService: AuditLogService);
    findAll(): Promise<{
        id: string;
        updatedAt: Date;
        name: string;
        createdAt: Date;
        description: string | null;
        isActive: boolean;
        slug: string;
        apiKeyRef: string | null;
        dashboardUrl: string | null;
        visibleToRole: import(".prisma/client").$Enums.Role;
        icon: string | null;
    }[]>;
    findOne(id: string): Promise<{
        id: string;
        updatedAt: Date;
        name: string;
        createdAt: Date;
        description: string | null;
        isActive: boolean;
        slug: string;
        apiKeyRef: string | null;
        dashboardUrl: string | null;
        visibleToRole: import(".prisma/client").$Enums.Role;
        icon: string | null;
    }>;
    create(body: any, req: any): Promise<{
        id: string;
        updatedAt: Date;
        name: string;
        createdAt: Date;
        description: string | null;
        isActive: boolean;
        slug: string;
        apiKeyRef: string | null;
        dashboardUrl: string | null;
        visibleToRole: import(".prisma/client").$Enums.Role;
        icon: string | null;
    }>;
    update(id: string, body: any, req: any): Promise<{
        id: string;
        updatedAt: Date;
        name: string;
        createdAt: Date;
        description: string | null;
        isActive: boolean;
        slug: string;
        apiKeyRef: string | null;
        dashboardUrl: string | null;
        visibleToRole: import(".prisma/client").$Enums.Role;
        icon: string | null;
    }>;
    toggleActive(id: string, req: any): Promise<{
        id: string;
        updatedAt: Date;
        name: string;
        createdAt: Date;
        description: string | null;
        isActive: boolean;
        slug: string;
        apiKeyRef: string | null;
        dashboardUrl: string | null;
        visibleToRole: import(".prisma/client").$Enums.Role;
        icon: string | null;
    }>;
    remove(id: string, req: any): Promise<{
        id: string;
        updatedAt: Date;
        name: string;
        createdAt: Date;
        description: string | null;
        isActive: boolean;
        slug: string;
        apiKeyRef: string | null;
        dashboardUrl: string | null;
        visibleToRole: import(".prisma/client").$Enums.Role;
        icon: string | null;
    }>;
}
