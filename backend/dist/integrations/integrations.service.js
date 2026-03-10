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
exports.IntegrationsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma.service");
const client_1 = require("@prisma/client");
const DEFAULT_INTEGRATIONS = [
    {
        name: 'Razorpay',
        slug: 'razorpay',
        dashboardUrl: 'https://dashboard.razorpay.com',
        apiKeyRef: 'RAZORPAY_KEY_ID',
        description: 'Payment gateway for course purchases',
        icon: '💳',
        visibleToRole: client_1.Role.SUPER_ADMIN,
    },
    {
        name: 'OpenAI',
        slug: 'openai',
        dashboardUrl: 'https://platform.openai.com/usage',
        apiKeyRef: 'OPENAI_API_KEY',
        description: 'AI services for mock tests and tutoring',
        icon: '🤖',
        visibleToRole: client_1.Role.SUPER_ADMIN,
    },
    {
        name: 'Google Gemini',
        slug: 'gemini',
        dashboardUrl: 'https://aistudio.google.com',
        apiKeyRef: 'GEMINI_API_KEY',
        description: 'Google AI for diagnostic and tutoring',
        icon: '✨',
        visibleToRole: client_1.Role.SUPER_ADMIN,
    },
    {
        name: 'Hostinger / VPS',
        slug: 'hostinger',
        dashboardUrl: 'https://hpanel.hostinger.com',
        description: 'Hosting and VPS management',
        icon: '🖥',
        visibleToRole: client_1.Role.SUPER_ADMIN,
    },
    {
        name: 'SMTP / Email',
        slug: 'smtp',
        apiKeyRef: 'SMTP_PASS',
        description: 'Email delivery configuration',
        icon: '📧',
        visibleToRole: client_1.Role.SUPER_ADMIN,
    },
    {
        name: 'Cloudinary',
        slug: 'cloudinary',
        dashboardUrl: 'https://cloudinary.com/console',
        apiKeyRef: 'CLOUDINARY_API_KEY',
        description: 'Cloud storage for images and videos',
        icon: '☁️',
        visibleToRole: client_1.Role.SUPER_ADMIN,
    },
];
let IntegrationsService = class IntegrationsService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async onModuleInit() {
        for (const integration of DEFAULT_INTEGRATIONS) {
            await this.prisma.integration.upsert({
                where: { slug: integration.slug },
                update: {},
                create: integration,
            });
        }
    }
    async findAll(role) {
        return this.prisma.integration.findMany({
            where: role && role !== client_1.Role.SUPER_ADMIN && role !== client_1.Role.ADMIN
                ? { visibleToRole: role }
                : undefined,
            orderBy: { name: 'asc' },
        });
    }
    async findOne(id) {
        const item = await this.prisma.integration.findUnique({ where: { id } });
        if (!item)
            throw new common_1.NotFoundException(`Integration ${id} not found`);
        return item;
    }
    async create(data) {
        return this.prisma.integration.create({ data });
    }
    async update(id, data) {
        await this.findOne(id);
        return this.prisma.integration.update({ where: { id }, data });
    }
    async remove(id) {
        await this.findOne(id);
        return this.prisma.integration.delete({ where: { id } });
    }
    async toggleActive(id) {
        const item = await this.findOne(id);
        return this.prisma.integration.update({
            where: { id },
            data: { isActive: !item.isActive },
        });
    }
};
exports.IntegrationsService = IntegrationsService;
exports.IntegrationsService = IntegrationsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], IntegrationsService);
//# sourceMappingURL=integrations.service.js.map