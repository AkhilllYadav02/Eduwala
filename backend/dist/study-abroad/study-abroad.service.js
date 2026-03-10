"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.StudyAbroadService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma.service");
let StudyAbroadService = class StudyAbroadService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async createLead(dto) {
        if (!dto.email || !dto.firstName || !dto.phoneNumber) {
            throw new common_1.BadRequestException('Email, first name, and phone number are required');
        }
        const existingLead = await this.prisma.studyAbroadLead.findFirst({
            where: { email: dto.email },
        });
        if (existingLead) {
            throw new common_1.BadRequestException('Lead already exists with this email');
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
    async getAllLeads(page = 1, pageSize = 20, status) {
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
    async getLeadById(id) {
        const lead = await this.prisma.studyAbroadLead.findUnique({
            where: { id },
            include: { conversions: true },
        });
        if (!lead) {
            throw new common_1.NotFoundException('Lead not found');
        }
        return lead;
    }
    async updateLead(id, dto) {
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
    async deleteLead(id) {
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
    async createDestination(dto) {
        if (!dto.country) {
            throw new common_1.BadRequestException('Country name is required');
        }
        const existing = await this.prisma.studyAbroadDestination.findUnique({
            where: { country: dto.country },
        });
        if (existing) {
            throw new common_1.BadRequestException('Destination already exists');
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
    async getDestinationById(id) {
        const destination = await this.prisma.studyAbroadDestination.findUnique({
            where: { id },
            include: { programs: true },
        });
        if (!destination) {
            throw new common_1.NotFoundException('Destination not found');
        }
        return destination;
    }
    async updateDestination(id, dto) {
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
    async deleteDestination(id) {
        await this.getDestinationById(id);
        return this.prisma.studyAbroadDestination.delete({ where: { id } });
    }
    async createProgram(dto) {
        if (!dto.destinationId || !dto.universityName || !dto.programName) {
            throw new common_1.BadRequestException('Destination, university, and program name are required');
        }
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
    async getProgramsByDestination(destinationId) {
        await this.getDestinationById(destinationId);
        return this.prisma.studyAbroadProgram.findMany({
            where: { destinationId, isActive: true },
            orderBy: { createdAt: 'desc' },
        });
    }
    async getProgramById(id) {
        const program = await this.prisma.studyAbroadProgram.findUnique({
            where: { id },
            include: { destination: true },
        });
        if (!program) {
            throw new common_1.NotFoundException('Program not found');
        }
        return program;
    }
    async updateProgram(id, dto) {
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
    async deleteProgram(id) {
        await this.getProgramById(id);
        return this.prisma.studyAbroadProgram.delete({ where: { id } });
    }
    async createConversion(leadId, destinationId, notes) {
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
    async getConversionsByLead(leadId) {
        return this.prisma.studyAbroadConversion.findMany({
            where: { leadId },
            include: {
                destination: true,
            },
            orderBy: { conversionDate: 'desc' },
        });
    }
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
        const stats = [];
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
    async getLeadsByDestination(destinationId) {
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
};
exports.StudyAbroadService = StudyAbroadService;
exports.StudyAbroadService = StudyAbroadService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], StudyAbroadService);
//# sourceMappingURL=study-abroad.service.js.map