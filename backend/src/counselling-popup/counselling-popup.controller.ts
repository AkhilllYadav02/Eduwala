import { Controller, Post, Get, Put, Body, Param, Query, UseGuards } from '@nestjs/common';
import { CounsellingPopupService } from './counselling-popup.service';
import { Public } from '../auth/decorators/public.decorator';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';

@Controller('counselling-popup')
export class CounsellingPopupController {
  constructor(private readonly service: CounsellingPopupService) {}

  /** Public: visitor submits lead form → gets Razorpay order details */
  @Public()
  @Post('initiate')
  initiate(@Body() body: { name: string; phone: string; email: string }) {
    return this.service.createLeadAndOrder(body);
  }

  /** Public: frontend calls this after Razorpay checkout succeeds */
  @Public()
  @Post('verify')
  verify(
    @Body()
    body: {
      leadId: string;
      razorpayOrderId: string;
      razorpayPaymentId: string;
      razorpaySignature: string;
    },
  ) {
    return this.service.verifyPayment(body);
  }

  /** Admin: list all counselling popup leads */
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  @Get('admin/leads')
  getLeads(@Query('status') status?: string) {
    return this.service.getAllLeads(status);
  }

  /** Admin: update lead status (CONTACTED, etc.) */
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  @Put('admin/leads/:id/status')
  updateStatus(@Param('id') id: string, @Body() body: { status: string }) {
    return this.service.updateStatus(id, body.status);
  }
}
