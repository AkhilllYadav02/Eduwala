import { OnModuleInit } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { Role } from '@prisma/client';
export declare class RolesService implements OnModuleInit {
    private prisma;
    constructor(prisma: PrismaService);
    onModuleInit(): Promise<void>;
    seedPermissions(): Promise<void>;
    getPermissionsForRole(role: Role): Promise<string[]>;
    getAllRolesWithPermissions(): Promise<{
        roles: {
            role: "STUDENT" | "ADMIN" | "SUPER_ADMIN" | "ACADEMIC_ADMIN" | "MARKETING_MANAGER" | "SALES_TEAM" | "SUPPORT_TEAM";
            permissions: string[];
        }[];
        allPermissions: {
            description: string | null;
            id: string;
            createdAt: Date;
            key: string;
        }[];
    }>;
    updateRolePermissions(role: Role, permissionKeys: string[]): Promise<string[]>;
    getAllPermissions(): Promise<{
        description: string | null;
        id: string;
        createdAt: Date;
        key: string;
    }[]>;
}
