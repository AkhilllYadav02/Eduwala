import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma.service';

@Injectable()
export class LeadService {
  constructor(private prisma: PrismaService) {}

  async create(data: any) {
    let courseId = data.courseId;
    let institutionId = data.institutionId;
    let course: any = null;

    // 1. If courseId is provided and valid (not starting with 'none-'), try to find it
    if (courseId && !courseId.startsWith('none-')) {
      course = await this.prisma.course.findUnique({
        where: { id: courseId },
        select: { id: true, institutionId: true },
      });
    }

    // 2. If course was found, make sure we have institutionId
    if (course && course.institutionId) {
      institutionId = course.institutionId;
      courseId = course.id;
    } else {
      // Course not found or not valid. We need institutionId to proceed.
      if (!institutionId) {
        throw new NotFoundException('Institution information is required to submit enquiry.');
      }

      // Find any course belonging to this institution
      let existingCourse = await this.prisma.course.findFirst({
        where: { institutionId },
        select: { id: true }
      });

      if (!existingCourse) {
        // Create a default placeholder course for this institution on the fly
        try {
          existingCourse = await this.prisma.course.create({
            data: {
              title: 'General Inquiry / Institutional Programs',
              description: 'Default placeholder course for institutional inquiries',
              institutionId: institutionId,
              published: true,
              isApproved: true,
              price: 0,
              category: 'General',
              instructor: 'Institution',
            },
            select: { id: true }
          });
        } catch (e) {
          console.error('Failed to create default shadow course for institution during lead creation:', e);
          throw new NotFoundException('Failed to initialize institution courses for enquiry.');
        }
      }

      courseId = existingCourse.id;
    }

    const { name, phone, email, message, source, city, qualification, budget, workExperience, referralCode } = data;

    let referralCodeId: string | null = null;
    if (referralCode) {
      const ref = await this.prisma.referralCode.findUnique({ where: { code: referralCode } });
      if (ref && ref.isActive) {
        referralCodeId = ref.id;
      }
    }

    return this.prisma.lead.create({
      data: {
        courseId,
        institutionId,
        name,
        phone,
        email,
        message,
        source,
        city,
        qualification,
        budget,
        workExperience,
        referralCodeId,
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
    const lead = await this.prisma.lead.findUnique({ 
      where: { id },
      include: { referralCode: true, course: true }
    });
    if (!lead) throw new NotFoundException('Lead not found');
    
    const updated = await this.prisma.lead.update({ where: { id }, data: { status } });

    // Auto-generate commission if marked as admission completed
    if (status === 'ADMISSION_COMPLETED' && lead.referralCodeId && lead.referralCode) {
       const existingComm = await this.prisma.commission.findUnique({ where: { leadId: id } });
       if (!existingComm) {
         await this.prisma.commission.create({
           data: {
             influencerId: lead.referralCode.influencerId,
             leadId: id,
             amount: lead.course?.commissionAmount || 1000, // Default to 1000 if not set
             status: 'PENDING'
           }
         });
       }
    }
    
    return updated;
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
