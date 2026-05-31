import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma.service';

@Injectable()
export class LeadService {
  constructor(private prisma: PrismaService) {}

  async create(data: any) {
    const course = await this.prisma.course.findUnique({
      where: { id: data.courseId },
      select: { institutionId: true },
    });

    if (!course || !course.institutionId) {
      throw new NotFoundException('Course or Institution not found');
    }

    const { courseId, name, phone, email, message, source, city, qualification, budget, workExperience } = data;

    return this.prisma.lead.create({
      data: {
        courseId,
        institutionId: course.institutionId,
        name,
        phone,
        email,
        message,
        source,
        city,
        qualification,
        budget,
        workExperience,
      },
    });
  }

  async findByInstitution(institutionId: string, filters?: { status?: string; courseId?: string }) {
    const where: any = { institutionId };
    if (filters?.status) where.status = filters.status;
    if (filters?.courseId) where.courseId = filters.courseId;

    return this.prisma.lead.findMany({
      where,
      include: {
        course: { select: { title: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async updateStatus(id: string, institutionId: string, status: string) {
    const lead = await this.prisma.lead.findFirst({ where: { id, institutionId } });
    if (!lead) throw new NotFoundException('Lead not found');
    return this.prisma.lead.update({ where: { id }, data: { status } });
  }

  async findAll(filters?: { status?: string; institutionId?: string; courseId?: string }) {
    const where: any = {};
    if (filters?.status) where.status = filters.status;
    if (filters?.institutionId) where.institutionId = filters.institutionId;
    if (filters?.courseId) where.courseId = filters.courseId;

    return this.prisma.lead.findMany({
      where,
      include: {
        course: { select: { title: true } },
        institution: { select: { name: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async updateStatusByAdmin(id: string, status: string) {
    const lead = await this.prisma.lead.findUnique({ where: { id } });
    if (!lead) throw new NotFoundException('Lead not found');
    return this.prisma.lead.update({ where: { id }, data: { status } });
  }

  async updateEligibility(id: string, eligibilityStatus: string) {
    const lead = await this.prisma.lead.findUnique({ where: { id } });
    if (!lead) throw new NotFoundException('Lead not found');
    return this.prisma.lead.update({ where: { id }, data: { eligibilityStatus } });
  }

  async updateRemarks(id: string, remarks: string) {
    const lead = await this.prisma.lead.findUnique({ where: { id } });
    if (!lead) throw new NotFoundException('Lead not found');
    return this.prisma.lead.update({
      where: { id },
      data: { remarks, lastFollowUp: new Date() },
    });
  }

  async assignCounsellor(id: string, assignedTo: string) {
    const lead = await this.prisma.lead.findUnique({ where: { id } });
    if (!lead) throw new NotFoundException('Lead not found');
    return this.prisma.lead.update({ where: { id }, data: { assignedTo } });
  }

  async exportLeads(filters?: { institutionId?: string; status?: string }): Promise<string> {
    const leads = await this.findAll(filters);

    const headers = [
      'Name', 'Email', 'Phone', 'City', 'Qualification', 'Budget',
      'Work Experience', 'Course', 'Institution', 'Status',
      'Eligibility', 'Assigned To', 'Remarks', 'Source', 'Date',
    ];

    const rows = leads.map((l: any) => [
      l.name,
      l.email,
      l.phone,
      l.city || '',
      l.qualification || '',
      l.budget || '',
      l.workExperience || '',
      l.course?.title || '',
      l.institution?.name || '',
      l.status,
      l.eligibilityStatus || '',
      l.assignedTo || '',
      (l.remarks || '').replace(/,/g, ';'),
      l.source || '',
      new Date(l.createdAt).toLocaleDateString('en-IN'),
    ]);

    const csv = [headers, ...rows].map((r) => r.join(',')).join('\n');
    return csv;
  }
}
