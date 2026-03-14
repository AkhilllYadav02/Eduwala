import { OnModuleInit } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { Role } from '@prisma/client';
export declare class IntegrationsService implements OnModuleInit {
    private prisma;
    constructor(prisma: PrismaService);
    onModuleInit(): Promise<void>;
    findAll(role?: Role): Promise<{
        description: string | null;
        name: string;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        isActive: boolean;
        slug: string;
        apiKeyRef: string | null;
        dashboardUrl: string | null;
        visibleToRole: import(".prisma/client").$Enums.Role;
        icon: string | null;
    }[]>;
    findOne(id: string): Promise<{
        description: string | null;
        name: string;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        isActive: boolean;
        slug: string;
        apiKeyRef: string | null;
        dashboardUrl: string | null;
        visibleToRole: import(".prisma/client").$Enums.Role;
        icon: string | null;
    }>;
    create(data: any): Promise<{
        description: string | null;
        name: string;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        isActive: boolean;
        slug: string;
        apiKeyRef: string | null;
        dashboardUrl: string | null;
        visibleToRole: import(".prisma/client").$Enums.Role;
        icon: string | null;
    }>;
    update(id: string, data: any): Promise<{
        description: string | null;
        name: string;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        isActive: boolean;
        slug: string;
        apiKeyRef: string | null;
        dashboardUrl: string | null;
        visibleToRole: import(".prisma/client").$Enums.Role;
        icon: string | null;
    }>;
    remove(id: string): Promise<{
        description: string | null;
        name: string;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        isActive: boolean;
        slug: string;
        apiKeyRef: string | null;
        dashboardUrl: string | null;
        visibleToRole: import(".prisma/client").$Enums.Role;
        icon: string | null;
    }>;
    toggleActive(id: string): Promise<{
        description: string | null;
        name: string;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        isActive: boolean;
        slug: string;
        apiKeyRef: string | null;
        dashboardUrl: string | null;
        visibleToRole: import(".prisma/client").$Enums.Role;
        icon: string | null;
    }>;
}
