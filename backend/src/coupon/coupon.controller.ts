import {
  Controller,
  Get,
  Post,
  Body,
  Delete,
  Param,
  Patch,
  UseGuards,
} from '@nestjs/common';
import { CouponService } from './coupon.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { PermissionsGuard } from '../auth/guards/permissions.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { RequirePermissions } from '../auth/decorators/permissions.decorator';
import { Role } from '@prisma/client';

@Controller('coupon')
@UseGuards(JwtAuthGuard, RolesGuard, PermissionsGuard)
export class CouponController {
  constructor(private readonly couponService: CouponService) {}

  @Post()
  @RequirePermissions('manage:coupons')
  create(@Body() createCouponDto: any) {
    return this.couponService.create(createCouponDto);
  }

  @Get()
  findAll() {
    return this.couponService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.couponService.findOne(id);
  }

  @Patch(':id')
  @RequirePermissions('manage:coupons')
  update(@Param('id') id: string, @Body() updateCouponDto: any) {
    return this.couponService.update(id, updateCouponDto);
  }

  @Delete(':id')
  @RequirePermissions('manage:coupons')
  remove(@Param('id') id: string) {
    return this.couponService.remove(id);
  }

  @Get('admin/analytics')
  @RequirePermissions('view:marketing')
  getCouponAnalytics() {
    return this.couponService.getCouponAnalytics();
  }
}
