import {
  Body,
  Controller,
  Get,
  Param,
  ParseEnumPipe,
  Patch,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { Role, TestimonialStatus } from '@prisma/client';
import { Public } from '../auth/decorators/public.decorator';
import { Roles } from '../auth/decorators/roles.decorator';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { CreateTestimonialDto } from './dto/create-testimonial.dto';
import { UpdateTestimonialStatusDto } from './dto/update-testimonial-status.dto';
import { TestimonialService } from './testimonial.service';

const ADMIN_ROLES: Role[] = [
  Role.ADMIN,
  Role.SUPER_ADMIN,
  Role.ACADEMIC_ADMIN,
  Role.MARKETING_MANAGER,
  Role.SALES_TEAM,
  Role.SUPPORT_TEAM,
];

@Controller('testimonials')
export class TestimonialController {
  constructor(private readonly testimonialService: TestimonialService) {}

  @Public()
  @Get('public')
  getApprovedPublic() {
    return this.testimonialService.getApprovedPublic();
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.STUDENT)
  @Post()
  create(@Req() req: any, @Body() dto: CreateTestimonialDto) {
    return this.testimonialService.create(req.user.id, dto);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.STUDENT)
  @Get('mine')
  getMine(@Req() req: any) {
    return this.testimonialService.getMine(req.user.id);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(...ADMIN_ROLES)
  @Get('admin')
  getForAdmin(
    @Query(
      'status',
      new ParseEnumPipe(TestimonialStatus, { optional: true }),
    )
    status?: TestimonialStatus,
  ) {
    return this.testimonialService.getForAdmin(status);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(...ADMIN_ROLES)
  @Patch('admin/:id/status')
  updateStatus(
    @Req() req: any,
    @Body() dto: UpdateTestimonialStatusDto,
    @Param('id') id: string,
  ) {
    return this.testimonialService.updateStatus(id, dto, req.user.id);
  }
}
