import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma.service';

@Injectable()
export class LeadService {
  constructor(private prisma: PrismaService) {}

  async create(data: any) {
    // Get institutionId from courseId
    const course = await this.prisma.course.findUnique({
      where: { id: data.courseId },
      select: { institutionId: true },
    });

    if (!course || !course.institutionId) {
      throw new NotFoundException('Course or Institution not found');
    }

    return this.prisma.lead.create({
      data: {
        ...data,
        institutionId: course.institutionId,
      },
    });
  }

  async findByInstitution(institutionId: string) {
    return this.prisma.lead.findMany({
      where: { 
        institutionId,
        status: { in: ['NEW', 'APPROVED'] } 
      },
      include: {
        course: {
          select: { title: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }


  async updateStatus(id: string, institutionId: string, status: string) {
    // Ensure the lead belongs to the institution
    const lead = await this.prisma.lead.findFirst({
      where: { id, institutionId },
    });

    if (!lead) {
      throw new NotFoundException('Lead not found');
    }

    return this.prisma.lead.update({
      where: { id },
      data: { status },
    });
  }

  async findAll() {
    return this.prisma.lead.findMany({
      include: {
        course: {
          select: { title: true },
        },
        institution: {
          select: { name: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async updateStatusByAdmin(id: string, status: string) {
    const lead = await this.prisma.lead.findUnique({
      where: { id },
    });

    if (!lead) {
      throw new NotFoundException('Lead not found');
    }

    return this.prisma.lead.update({
      where: { id },
      data: { status },
    });
  }
}

