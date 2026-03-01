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
exports.RolesService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma.service");
const client_1 = require("@prisma/client");
const ALL_PERMISSIONS = [
    { key: 'manage:users', description: 'Create, edit, delete users' },
    { key: 'view:users', description: 'View user list and profiles' },
    { key: 'manage:courses', description: 'Create, edit, delete courses' },
    { key: 'view:courses', description: 'View course list' },
    { key: 'manage:categories', description: 'Create, edit, delete categories' },
    { key: 'manage:quizzes', description: 'Create and manage quizzes' },
    { key: 'view:student_progress', description: 'View student progress' },
    { key: 'manage:certificates', description: 'Issue and revoke certificates' },
    { key: 'view:revenue', description: 'View revenue and financial reports' },
    { key: 'manage:payments', description: 'Manage payment gateway settings' },
    { key: 'view:enrollments', description: 'View course enrollments' },
    { key: 'manage:coupons', description: 'Create and manage coupons' },
    { key: 'view:marketing', description: 'View marketing analytics' },
    { key: 'manage:campaigns', description: 'Manage email campaigns' },
    { key: 'view:leads', description: 'View lead database' },
    { key: 'manage:leads', description: 'Add notes and update lead status' },
    { key: 'view:student_profile', description: 'View student profiles' },
    { key: 'manage:tickets', description: 'Handle support tickets' },
    { key: 'manage:roles', description: 'Manage role permissions' },
    { key: 'view:audit_logs', description: 'View audit logs' },
    {
        key: 'manage:integrations',
        description: 'Manage third-party integrations',
    },
    { key: 'view:server', description: 'View server / VPS info' },
    { key: 'manage:server', description: 'Manage server configuration' },
    { key: 'view:ai_usage', description: 'View AI API usage stats' },
    { key: 'manage:ai', description: 'Configure AI settings' },
    { key: 'manage:blog', description: 'Create and publish blog posts' },
    { key: 'manage:cms', description: 'Edit CMS pages' },
    { key: 'view:monitoring', description: 'View monitoring dashboard' },
    { key: 'view:payment_status', description: 'View payment confirmation' },
    { key: 'view:conversion_rates', description: 'View landing page analytics' },
    { key: 'view:course_performance', description: 'View enrollment stats' },
    { key: 'view:traffic_source', description: 'View traffic source data' },
    { key: 'view:login_history', description: 'View student login history' },
    { key: 'view:contact_messages', description: 'View general contact inquiries' },
    { key: 'manage:contact_messages', description: 'Update status/delete contact inquiries' },
];
const DEFAULT_ROLE_MATRIX = {
    STUDENT: [],
    ADMIN: ALL_PERMISSIONS.map((p) => p.key).filter((k) => ![
        'manage:integrations',
        'manage:server',
        'manage:ai',
        'manage:payments',
    ].includes(k)),
    SUPER_ADMIN: ALL_PERMISSIONS.map((p) => p.key),
    ACADEMIC_ADMIN: [
        'manage:courses',
        'view:courses',
        'manage:categories',
        'manage:quizzes',
        'view:student_progress',
        'manage:certificates',
        'view:enrollments',
        'manage:blog',
        'manage:cms',
    ],
    MARKETING_MANAGER: [
        'view:courses',
        'view:enrollments',
        'view:revenue',
        'view:marketing',
        'manage:campaigns',
        'manage:coupons',
        'view:leads',
        'view:conversion_rates',
        'view:course_performance',
        'view:traffic_source',
    ],
    SALES_TEAM: [
        'view:leads',
        'manage:leads',
        'view:enrollments',
        'manage:coupons',
        'view:student_profile',
        'view:payment_status',
    ],
    SUPPORT_TEAM: [
        'view:student_profile',
        'view:enrollments',
        'manage:tickets',
        'view:student_progress',
        'view:payment_status',
        'view:users',
        'view:login_history',
        'view:contact_messages',
        'manage:contact_messages',
    ],
};
let RolesService = class RolesService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async onModuleInit() {
        await this.seedPermissions();
    }
    async seedPermissions() {
        for (const perm of ALL_PERMISSIONS) {
            await this.prisma.permission.upsert({
                where: { key: perm.key },
                update: { description: perm.description },
                create: { key: perm.key, description: perm.description },
            });
        }
        for (const [role, keys] of Object.entries(DEFAULT_ROLE_MATRIX)) {
            const permissions = await this.prisma.permission.findMany({
                where: { key: { in: keys } },
            });
            for (const perm of permissions) {
                await this.prisma.rolePermission.upsert({
                    where: {
                        role_permissionId: { role: role, permissionId: perm.id },
                    },
                    update: {},
                    create: { role: role, permissionId: perm.id },
                });
            }
        }
    }
    async getPermissionsForRole(role) {
        const rolePerms = await this.prisma.rolePermission.findMany({
            where: { role },
            include: { permission: true },
        });
        return rolePerms.map((rp) => rp.permission.key);
    }
    async getAllRolesWithPermissions() {
        const allPerms = await this.prisma.permission.findMany({
            orderBy: { key: 'asc' },
        });
        const rolesWithPerms = await Promise.all(Object.values(client_1.Role).map(async (role) => {
            const assigned = await this.getPermissionsForRole(role);
            return { role, permissions: assigned };
        }));
        return { roles: rolesWithPerms, allPermissions: allPerms };
    }
    async updateRolePermissions(role, permissionKeys) {
        await this.prisma.rolePermission.deleteMany({ where: { role } });
        const permissions = await this.prisma.permission.findMany({
            where: { key: { in: permissionKeys } },
        });
        for (const perm of permissions) {
            await this.prisma.rolePermission.create({
                data: { role, permissionId: perm.id },
            });
        }
        return this.getPermissionsForRole(role);
    }
    async getAllPermissions() {
        return this.prisma.permission.findMany({ orderBy: { key: 'asc' } });
    }
};
exports.RolesService = RolesService;
exports.RolesService = RolesService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], RolesService);
//# sourceMappingURL=roles.service.js.map