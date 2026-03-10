import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  UseGuards,
  Request,
} from '@nestjs/common';
import { PaymentService } from './payment.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { PermissionsGuard } from '../auth/guards/permissions.guard';
import { RequirePermissions } from '../auth/decorators/permissions.decorator';
import { Public } from '../auth/decorators/public.decorator';

@Controller('payment')
@UseGuards(JwtAuthGuard, RolesGuard, PermissionsGuard)
export class PaymentController {
  constructor(private readonly paymentService: PaymentService) { }

  /**
   * GET /payment
   * Returns all transactions. Requires view:revenue permission.
   */
  @Get()
  @RequirePermissions('view:revenue')
  findAll() {
    return this.paymentService.findAll();
  }

  /**
   * GET /payment/admin/health
   * Returns payment health dashboard metrics.
   */
  @Get('admin/health')
  @RequirePermissions('view:revenue')
  getPaymentHealth() {
    return this.paymentService.getPaymentHealth();
  }

  /**
   * POST /payment/create-order
   * Creates a Razorpay order for the authenticated user.
   * Body: { amount: number, courseId?: string, currency?: string }
   */
  @Post('create-order')
  @UseGuards(JwtAuthGuard)
  async createOrder(
    @Body() body: { amount: number; courseId?: string; currency?: string },
    @Request() req: any,
  ) {
    return this.paymentService.createOrder({
      amount: body.amount,
      courseId: body.courseId,
      userId: req.user.id || req.user.sub,
      currency: body.currency,
    });
  }

  /**
   * POST /payment/verify
   * Verifies Razorpay payment signature.
   * Body: { razorpayOrderId, razorpayPaymentId, razorpaySignature, courseId? }
   */
  @Post('verify')
  @UseGuards(JwtAuthGuard)
  async verifyPayment(
    @Body()
    body: {
      razorpayOrderId: string;
      razorpayPaymentId: string;
      razorpaySignature: string;
      courseId?: string;
    },
    @Request() req: any,
  ) {
    return this.paymentService.verifyPayment({
      razorpayOrderId: body.razorpayOrderId,
      razorpayPaymentId: body.razorpayPaymentId,
      razorpaySignature: body.razorpaySignature,
      userId: req.user.id || req.user.sub,
      courseId: body.courseId,
    });
  }

  /**
   * GET /payment/:id
   * Returns a single transaction by ID.
   */
  @Get(':id')
  @RequirePermissions('view:revenue')
  findOne(@Param('id') id: string) {
    return this.paymentService.findOne(id);
  }
}
