import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma.service';

@Injectable()
export class CourseInquiryService {
  constructor(private prisma: PrismaService) {}

  async create(userId: string, courseId: string, data: any) {
    return this.prisma.courseInquiry.create({
      data: {
        userId,
        courseId,
        data,
      },
    });
  }

  async findByCourse(courseId: string) {
    return this.prisma.courseInquiry.findMany({
      where: { courseId },
      include: {
        user: {
          select: {
            name: true,
            email: true,
            phone: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findAll() {
    return this.prisma.courseInquiry.findMany({
      include: {
        user: {
          select: {
            name: true,
            email: true,
          },
        },
        course: {
          select: {
            title: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }
}
