import { Controller, Get, UseGuards, Query } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { AnalyticsService } from './analytics.service';
import { RolesGuard } from '../auth/guards/roles.guard';
import { PermissionsGuard } from '../auth/guards/permissions.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { RequirePermissions } from '../auth/decorators/permissions.decorator';
import { Role } from '@prisma/client';
import { Public } from '../auth/decorators/public.decorator';

@Controller('analytics')
@UseGuards(JwtAuthGuard, RolesGuard, PermissionsGuard)
export class AnalyticsController {
  constructor(private readonly analyticsService: AnalyticsService) {}

  @Get('stats')
  @RequirePermissions('view:marketing')
  getStats() {
    return this.analyticsService.getDashboardStats();
  }

  @Get('public-stats')
  @Public()
  async getPublicStats() {
    const stats = await this.analyticsService.getDashboardStats();
    return {
      totalUsers: stats.totalUsers,
      totalCourses: stats.totalCourses,
    };
  }

  @Get('activity')
  @RequirePermissions('view:audit_logs')
  getActivity() {
    return this.analyticsService.getRecentActivity();
  }

  @Get('revenue')
  @RequirePermissions('view:revenue')
  getRevenue(@Query('days') days?: string) {
    return this.analyticsService.getRevenueAnalytics(
      days ? parseInt(days) : 30,
    );
  }

  @Get('users')
  @RequirePermissions('view:users')
  getUserInsights() {
    return this.analyticsService.getUserInsights();
  }

  @Get('courses')
  @RequirePermissions('view:courses')
  getCoursePerformance() {
    return this.analyticsService.getCoursePerformance();
  }

  @Get('tests')
  @RequirePermissions('view:revenue') // Test analytics are often revenue related or high level
  getTestAnalytics() {
    return this.analyticsService.getTestAnalytics();
  }

  @Get('revenue/detailed')
  @Roles(Role.ADMIN, Role.SUPER_ADMIN, Role.MARKETING_MANAGER)
  getDetailedRevenue() {
    return this.analyticsService.getDetailedRevenue();
  }

  @Get('financial')
  @Roles(Role.ADMIN, Role.SUPER_ADMIN)
  getFinancialDashboard() {
    return this.analyticsService.getFinancialDashboard();
  }

  @Get('engagement')
  @Roles(Role.ADMIN, Role.SUPER_ADMIN, Role.MARKETING_MANAGER)
  getEngagementMetrics() {
    return this.analyticsService.getEngagementMetrics();
  }

  @Get('system')
  @Roles(Role.ADMIN, Role.SUPER_ADMIN)
  getSystemHealth() {
    return this.analyticsService.getSystemHealth();
  }

  @Get('alerts')
  @Roles(Role.ADMIN, Role.SUPER_ADMIN)
  getAlerts() {
    return this.analyticsService.getAlerts();
  }
}
