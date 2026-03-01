import { Injectable, NotFoundException, OnModuleInit } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { Role } from '@prisma/client';

const DEFAULT_INTEGRATIONS = [
  {
    name: 'Razorpay',
    slug: 'razorpay',
    dashboardUrl: 'https://dashboard.razorpay.com',
    apiKeyRef: 'RAZORPAY_KEY_ID',
    description: 'Payment gateway for course purchases',
    icon: '💳',
    visibleToRole: Role.SUPER_ADMIN,
  },
  {
    name: 'OpenAI',
    slug: 'openai',
    dashboardUrl: 'https://platform.openai.com/usage',
    apiKeyRef: 'OPENAI_API_KEY',
    description: 'AI services for mock tests and tutoring',
    icon: '🤖',
    visibleToRole: Role.SUPER_ADMIN,
  },
  {
    name: 'Google Gemini',
    slug: 'gemini',
    dashboardUrl: 'https://aistudio.google.com',
    apiKeyRef: 'GEMINI_API_KEY',
    description: 'Google AI for diagnostic and tutoring',
    icon: '✨',
    visibleToRole: Role.SUPER_ADMIN,
  },
  {
    name: 'Hostinger / VPS',
    slug: 'hostinger',
    dashboardUrl: 'https://hpanel.hostinger.com',
    description: 'Hosting and VPS management',
    icon: '🖥',
    visibleToRole: Role.SUPER_ADMIN,
  },
  {
    name: 'SMTP / Email',
    slug: 'smtp',
    apiKeyRef: 'SMTP_PASS',
    description: 'Email delivery configuration',
    icon: '📧',
    visibleToRole: Role.SUPER_ADMIN,
  },
  {
    name: 'Cloudinary',
    slug: 'cloudinary',
    dashboardUrl: 'https://cloudinary.com/console',
    apiKeyRef: 'CLOUDINARY_API_KEY',
    description: 'Cloud storage for images and videos',
    icon: '☁️',
    visibleToRole: Role.SUPER_ADMIN,
  },
];

@Injectable()
export class IntegrationsService implements OnModuleInit {
  constructor(private prisma: PrismaService) {}

  async onModuleInit() {
    for (const integration of DEFAULT_INTEGRATIONS) {
      await this.prisma.integration.upsert({
        where: { slug: integration.slug },
        update: {},
        create: integration,
      });
    }
  }

  async findAll(role?: Role) {
    return this.prisma.integration.findMany({
      where:
        role && role !== Role.SUPER_ADMIN && role !== Role.ADMIN
          ? { visibleToRole: role }
          : undefined,
      orderBy: { name: 'asc' },
    });
  }

  async findOne(id: string) {
    const item = await this.prisma.integration.findUnique({ where: { id } });
    if (!item) throw new NotFoundException(`Integration ${id} not found`);
    return item;
  }

  async create(data: any) {
    return this.prisma.integration.create({ data });
  }

  async update(id: string, data: any) {
    await this.findOne(id);
    return this.prisma.integration.update({ where: { id }, data });
  }

  async remove(id: string) {
    await this.findOne(id);
    return this.prisma.integration.delete({ where: { id } });
  }

  async toggleActive(id: string) {
    const item = await this.findOne(id);
    return this.prisma.integration.update({
      where: { id },
      data: { isActive: !item.isActive },
    });
  }
}
