import {
  Injectable,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import {
  CreateStudyAbroadLeadDto,
  UpdateStudyAbroadLeadDto,
  CreateDestinationDto,
  UpdateDestinationDto,
  CreateProgramDto,
  UpdateProgramDto,
} from './dto';

export interface DestinationStat {
  destination: string;
  programCount: number;
  leadsInterested: number;
}

@Injectable()
export class StudyAbroadService {
  constructor(private prisma: PrismaService) {}

  // ===== LEADS MANAGEMENT =====
  async createLead(dto: CreateStudyAbroadLeadDto) {
    if (!dto.email || !dto.firstName || !dto.phoneNumber) {
      throw new BadRequestException(
        'Email, first name, and phone number are required',
      );
    }

    // Check if lead already exists
    const existingLead = await this.prisma.studyAbroadLead.findFirst({
      where: { email: dto.email },
    });

    if (existingLead) {
      throw new BadRequestException('Lead already exists with this email');
    }

    return this.prisma.studyAbroadLead.create({
      data: {
        firstName: dto.firstName,
        lastName: dto.lastName,
        email: dto.email,
        phoneNumber: dto.phoneNumber,
        preferredDestination: dto.preferredDestination,
        currentEducation: dto.currentEducation,
        targetExam: dto.targetExam,
        budget: dto.budget,
        interestedIn: dto.interestedIn,
        preferredCountries: dto.preferredCountries || [],
        status: 'NEW',
      },
    });
  }

  async getAllLeads(page = 1, pageSize = 20, status?: string) {
    const skip = (page - 1) * pageSize;

    const where = status ? { status } : {};

    const [leads, total] = await Promise.all([
      this.prisma.studyAbroadLead.findMany({
        where,
        skip,
        take: pageSize,
        include: { conversions: true },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.studyAbroadLead.count({ where }),
    ]);

    return {
      leads,
      pagination: {
        total,
        page,
        pageSize,
        pages: Math.ceil(total / pageSize),
      },
    };
  }

  async getLeadById(id: string) {
    const lead = await this.prisma.studyAbroadLead.findUnique({
      where: { id },
      include: { conversions: true },
    });

    if (!lead) {
      throw new NotFoundException('Lead not found');
    }

    return lead;
  }

  async updateLead(id: string, dto: UpdateStudyAbroadLeadDto) {
    const lead = await this.getLeadById(id);

    return this.prisma.studyAbroadLead.update({
      where: { id },
      data: {
        firstName: dto.firstName || lead.firstName,
        lastName: dto.lastName || lead.lastName,
        status: dto.status || lead.status,
        assignedTo: dto.assignedTo,
        notes: dto.notes,
        lastFollowUp: dto.lastFollowUp || new Date(),
        interestedIn: dto.interestedIn || lead.interestedIn,
        preferredCountries: dto.preferredCountries || lead.preferredCountries,
      },
      include: { conversions: true },
    });
  }

  async deleteLead(id: string) {
    await this.getLeadById(id);
    return this.prisma.studyAbroadLead.delete({ where: { id } });
  }

  async getLeadStats() {
    const total = await this.prisma.studyAbroadLead.count();
    const newLeads = await this.prisma.studyAbroadLead.count({
      where: { status: 'NEW' },
    });
    const qualified = await this.prisma.studyAbroadLead.count({
      where: { status: 'QUALIFIED' },
    });
    const converted = await this.prisma.studyAbroadLead.count({
      where: { status: 'CONVERTED' },
    });

    return {
      total,
      newLeads,
      qualified,
      converted,
      conversionRate: total > 0 ? ((converted / total) * 100).toFixed(2) : 0,
    };
  }

  // ===== DESTINATIONS MANAGEMENT =====
  async createDestination(dto: CreateDestinationDto) {
    if (!dto.country) {
      throw new BadRequestException('Country name is required');
    }

    const existing = await this.prisma.studyAbroadDestination.findUnique({
      where: { country: dto.country },
    });

    if (existing) {
      throw new BadRequestException('Destination already exists');
    }

    return this.prisma.studyAbroadDestination.create({
      data: {
        country: dto.country,
        description: dto.description,
        image: dto.image,
        fees: dto.fees,
        visaRequirements: dto.visaRequirements,
        scholarships: dto.scholarships,
        universities: dto.universities || 0,
        displayOrder: dto.displayOrder || 0,
      },
    });
  }

  async getAllDestinations(includeInactive = false) {
    const where = includeInactive ? {} : { isActive: true };

    return this.prisma.studyAbroadDestination.findMany({
      where,
      include: { programs: true },
      orderBy: { displayOrder: 'asc' },
    });
  }

  async getDestinationById(id: string) {
    const destination = await this.prisma.studyAbroadDestination.findUnique({
      where: { id },
      include: { programs: true },
    });

    if (!destination) {
      throw new NotFoundException('Destination not found');
    }

    return destination;
  }

  async updateDestination(id: string, dto: UpdateDestinationDto) {
    await this.getDestinationById(id);

    return this.prisma.studyAbroadDestination.update({
      where: { id },
      data: {
        description: dto.description,
        image: dto.image,
        fees: dto.fees,
        visaRequirements: dto.visaRequirements,
        scholarships: dto.scholarships,
        universities: dto.universities,
        displayOrder: dto.displayOrder,
        isActive: dto.isActive,
      },
      include: { programs: true },
    });
  }

  async deleteDestination(id: string) {
    await this.getDestinationById(id);
    return this.prisma.studyAbroadDestination.delete({ where: { id } });
  }

  // ===== PROGRAMS MANAGEMENT =====
  async createProgram(dto: CreateProgramDto) {
    if (!dto.destinationId || !dto.universityName || !dto.programName) {
      throw new BadRequestException(
        'Destination, university, and program name are required',
      );
    }

    // Verify destination exists
    await this.getDestinationById(dto.destinationId);

    return this.prisma.studyAbroadProgram.create({
      data: {
        destinationId: dto.destinationId,
        universityName: dto.universityName,
        programName: dto.programName,
        duration: dto.duration,
        fees: dto.fees,
        description: dto.description,
        requirements: dto.requirements,
      },
    });
  }

  async getProgramsByDestination(destinationId: string) {
    await this.getDestinationById(destinationId);

    return this.prisma.studyAbroadProgram.findMany({
      where: { destinationId, isActive: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getProgramById(id: string) {
    const program = await this.prisma.studyAbroadProgram.findUnique({
      where: { id },
      include: { destination: true },
    });

    if (!program) {
      throw new NotFoundException('Program not found');
    }

    return program;
  }

  async updateProgram(id: string, dto: UpdateProgramDto) {
    await this.getProgramById(id);

    return this.prisma.studyAbroadProgram.update({
      where: { id },
      data: {
        universityName: dto.universityName,
        programName: dto.programName,
        duration: dto.duration,
        fees: dto.fees,
        description: dto.description,
        requirements: dto.requirements,
        isActive: dto.isActive,
      },
      include: { destination: true },
    });
  }

  async deleteProgram(id: string) {
    await this.getProgramById(id);
    return this.prisma.studyAbroadProgram.delete({ where: { id } });
  }

  // ===== CONVERSIONS MANAGEMENT =====
  async createConversion(
    leadId: string,
    destinationId?: string,
    notes?: string,
  ) {
    // Verify lead exists
    const lead = await this.getLeadById(leadId);

    if (destinationId) {
      await this.getDestinationById(destinationId);
    }

    return this.prisma.studyAbroadConversion.create({
      data: {
        leadId,
        destinationId,
        conversionType: 'CONSULTATION_BOOKED',
        notes,
      },
      include: {
        lead: true,
        destination: true,
      },
    });
  }

  async getConversionsByLead(leadId: string) {
    return this.prisma.studyAbroadConversion.findMany({
      where: { leadId },
      include: {
        destination: true,
      },
      orderBy: { conversionDate: 'desc' },
    });
  }

  // ===== ANALYTICS =====
  async getDestinationStats() {
    const destinations = await this.prisma.studyAbroadDestination.findMany({
      include: {
        programs: true,
        _count: {
          select: {
            programs: true,
          },
        },
      },
    });

    const stats: DestinationStat[] = [];

    for (const dest of destinations) {
      const leadsInterested = await this.prisma.studyAbroadLead.count({
        where: {
          preferredCountries: {
            has: dest.country,
          },
        },
      });

      stats.push({
        destination: dest.country,
        programCount: dest._count.programs,
        leadsInterested,
      });
    }

    return stats;
  }

  async getLeadsByDestination(destinationId: string) {
    const destination = await this.getDestinationById(destinationId);

    const leads = await this.prisma.studyAbroadLead.findMany({
      where: {
        preferredCountries: {
          has: destination.country,
        },
      },
      include: {
        conversions: {
          where: { destinationId },
        },
      },
    });

    return leads;
  }
}
