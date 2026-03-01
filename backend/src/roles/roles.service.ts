import { Injectable, OnModuleInit } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { Role } from '@prisma/client';

// ─── Default Permission Definitions ────────────────────────────────────────────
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

// ─── Default Role → Permissions Matrix ─────────────────────────────────────────
const DEFAULT_ROLE_MATRIX: Record<Role, string[]> = {
  STUDENT: [],
  ADMIN: ALL_PERMISSIONS.map((p) => p.key).filter(
    (k) =>
      ![
        'manage:integrations',
        'manage:server',
        'manage:ai',
        'manage:payments',
      ].includes(k),
  ),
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

@Injectable()
export class RolesService implements OnModuleInit {
  constructor(private prisma: PrismaService) { }

  // Seed default permissions + role mappings on startup
  async onModuleInit() {
    await this.seedPermissions();
  }

  async seedPermissions() {
    // Upsert all permission keys
    for (const perm of ALL_PERMISSIONS) {
      await this.prisma.permission.upsert({
        where: { key: perm.key },
        update: { description: perm.description },
        create: { key: perm.key, description: perm.description },
      });
    }

    // Upsert role-permission mappings
    for (const [role, keys] of Object.entries(DEFAULT_ROLE_MATRIX)) {
      const permissions = await this.prisma.permission.findMany({
        where: { key: { in: keys } },
      });
      for (const perm of permissions) {
        await this.prisma.rolePermission.upsert({
          where: {
            role_permissionId: { role: role as Role, permissionId: perm.id },
          },
          update: {},
          create: { role: role as Role, permissionId: perm.id },
        });
      }
    }
  }

  // Get all permissions for a role (used in JWT enrichment)
  async getPermissionsForRole(role: Role): Promise<string[]> {
    const rolePerms = await this.prisma.rolePermission.findMany({
      where: { role },
      include: { permission: true },
    });
    return rolePerms.map((rp) => rp.permission.key);
  }

  // Get all roles with their permissions (for admin UI)
  async getAllRolesWithPermissions() {
    const allPerms = await this.prisma.permission.findMany({
      orderBy: { key: 'asc' },
    });
    const rolesWithPerms = await Promise.all(
      Object.values(Role).map(async (role) => {
        const assigned = await this.getPermissionsForRole(role);
        return { role, permissions: assigned };
      }),
    );
    return { roles: rolesWithPerms, allPermissions: allPerms };
  }

  // Update permissions for a specific role
  async updateRolePermissions(role: Role, permissionKeys: string[]) {
    // Delete all current permissions for this role
    await this.prisma.rolePermission.deleteMany({ where: { role } });

    // Re-add the selected ones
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

  // List all available permissions
  async getAllPermissions() {
    return this.prisma.permission.findMany({ orderBy: { key: 'asc' } });
  }
}
