import { Controller, Get, UseGuards } from '@nestjs/common';
import {
  TrafficService,
  TrafficMetrics,
  TrafficTrend,
} from './traffic.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { PermissionsGuard } from '../auth/guards/permissions.guard';
import { RequirePermissions } from '../auth/decorators/permissions.decorator';

@Controller('traffic')
@UseGuards(JwtAuthGuard, RolesGuard, PermissionsGuard)
export class TrafficController {
  constructor(private trafficService: TrafficService) {}

  @Get('sources')
  @RequirePermissions('view:traffic_source')
  async getTrafficSources(): Promise<TrafficMetrics[]> {
    return this.trafficService.getTrafficSourceMetrics();
  }

  @Get('trends')
  @RequirePermissions('view:traffic_source')
  async getTrafficTrends(): Promise<TrafficTrend[]> {
    return this.trafficService.getTrafficTrends();
  }
}
