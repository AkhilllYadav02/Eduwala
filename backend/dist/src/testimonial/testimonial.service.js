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
exports.TestimonialService = void 0;
const common_1 = require("@nestjs/common");
const client_1 = require("@prisma/client");
const prisma_service_1 = require("../prisma.service");
let TestimonialService = class TestimonialService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async create(userId, dto) {
        const user = await this.prisma.user.findUnique({
            where: { id: userId },
            select: { id: true, role: true },
        });
        if (!user) {
            throw new common_1.NotFoundException('User not found');
        }
        if (user.role !== client_1.Role.STUDENT) {
            throw new common_1.UnauthorizedException('Only students can submit testimonials');
        }
        return this.prisma.testimonial.create({
            data: {
                userId,
                quote: dto.quote.trim(),
                rating: dto.rating,
                status: client_1.TestimonialStatus.PENDING,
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
    async getMine(userId) {
        return this.prisma.testimonial.findMany({
            where: { userId },
            orderBy: { createdAt: 'desc' },
        });
    }
    async getApprovedPublic() {
        return this.prisma.testimonial.findMany({
            where: { status: client_1.TestimonialStatus.APPROVED },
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
    async getForAdmin(status) {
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
    async updateStatus(id, dto, adminId) {
        const existing = await this.prisma.testimonial.findUnique({
            where: { id },
            select: { id: true },
        });
        if (!existing) {
            throw new common_1.NotFoundException('Testimonial not found');
        }
        const isApproved = dto.status === client_1.TestimonialStatus.APPROVED;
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
};
exports.TestimonialService = TestimonialService;
exports.TestimonialService = TestimonialService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], TestimonialService);
//# sourceMappingURL=testimonial.service.js.map