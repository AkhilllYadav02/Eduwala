import {
  BadRequestException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { Role, TestimonialStatus } from '@prisma/client';
import { PrismaService } from '../prisma.service';
import { CreateTestimonialDto } from './dto/create-testimonial.dto';
import { UpdateTestimonialStatusDto } from './dto/update-testimonial-status.dto';

@Injectable()
export class TestimonialService {
  constructor(private readonly prisma: PrismaService) {}

  async create(userId: string, dto: CreateTestimonialDto) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, role: true },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    if (user.role !== Role.STUDENT) {
      throw new UnauthorizedException(
        'Only students can submit testimonials',
      );
    }

    return this.prisma.testimonial.create({
      data: {
        userId,
        quote: dto.quote.trim(),
        rating: dto.rating,
        status: TestimonialStatus.PENDING,
      },
      include: {
        user: {
          select: {
            name: true,
            currentClass: true,
          },
        },
      },
    });
  }

  async getMine(userId: string) {
    return this.prisma.testimonial.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getApprovedPublic() {
    return this.prisma.testimonial.findMany({
      where: { status: TestimonialStatus.APPROVED },
      include: {
        user: {
          select: {
            name: true,
            currentClass: true,
          },
        },
      },
      orderBy: [{ approvedAt: 'desc' }, { createdAt: 'desc' }],
      take: 20,
    });
  }

  async getForAdmin(status?: TestimonialStatus) {
    return this.prisma.testimonial.findMany({
      where: status ? { status } : undefined,
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            currentClass: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async updateStatus(
    id: string,
    dto: UpdateTestimonialStatusDto,
    adminId: string,
  ) {
    const existing = await this.prisma.testimonial.findUnique({
      where: { id },
      select: { id: true },
    });

    if (!existing) {
      throw new NotFoundException('Testimonial not found');
    }

    const isApproved = dto.status === TestimonialStatus.APPROVED;

    return this.prisma.testimonial.update({
      where: { id },
      data: {
        status: dto.status,
        adminNote: dto.adminNote?.trim() || null,
        approvedBy: isApproved ? adminId : null,
        approvedAt: isApproved ? new Date() : null,
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            currentClass: true,
          },
        },
      },
    });
  }
}