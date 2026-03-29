import { Injectable, NotFoundException, OnModuleInit } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { Role } from '@prisma/client';
import { EncryptionService } from '../auth/encryption.service';

const DEFAULT_INTEGRATIONS = [
  {
    name: 'Razorpay',
    slug: 'razorpay',
    dashboardUrl: 'https://dashboard.razorpay.com',
    apiKeyRef: 'razorpay_id,razorpay_secret',
    description: 'Payment gateway for course purchases',
    icon: '💳',
    visibleToRole: Role.ADMIN,
  },
  {
    name: 'OpenAI',
    slug: 'openai',
    dashboardUrl: 'https://platform.openai.com/usage',
    apiKeyRef: 'openai_api_key',
    description: 'AI services for mock tests and tutoring',
    icon: '🤖',
    visibleToRole: Role.ADMIN,
  },
  {
    name: 'Google Gemini',
    slug: 'gemini',
    dashboardUrl: 'https://aistudio.google.com',
    apiKeyRef: 'gemini_api_key',
    description: 'Google AI for diagnostic and tutoring',
    icon: '✨',
    visibleToRole: Role.ADMIN,
  },
  {
    name: 'Hostinger / VPS',
    slug: 'hostinger',
    dashboardUrl: 'https://hpanel.hostinger.com',
    description: 'Hosting and VPS management',
    icon: '🖥',
    visibleToRole: Role.ADMIN,
  },
  {
    name: 'SMTP / Email',
    slug: 'smtp',
    apiKeyRef: 'email_host,email_port,email_user,email_pass',
    description: 'Email delivery configuration',
    icon: '📧',
    visibleToRole: Role.ADMIN,
  },
  {
    name: 'Cloudinary',
    slug: 'cloudinary',
    dashboardUrl: 'https://cloudinary.com/console',
    apiKeyRef: 'cloudinary_cloud_name,cloudinary_api_key,cloudinary_api_secret',
    description: 'Cloud storage for images and videos',
    icon: '☁️',
    visibleToRole: Role.ADMIN,
  },
  {
    name: 'OpenRouter',
    slug: 'openrouter',
    dashboardUrl: 'https://openrouter.ai/keys',
    apiKeyRef: 'openrouter_api_key',
    description: 'Unified AI gateway for accessing multiple LLM providers',
    icon: '🔀',
    visibleToRole: Role.ADMIN,
  },
];

@Injectable()
export class IntegrationsService implements OnModuleInit {
  constructor(
    private prisma: PrismaService,
    private encryptionService: EncryptionService,
  ) {}

  async onModuleInit() {
    for (const integration of DEFAULT_INTEGRATIONS) {
      await this.prisma.integration.upsert({
        where: { slug: integration.slug },
        update: {
          name: integration.name,
          dashboardUrl: integration.dashboardUrl,
          apiKeyRef: integration.apiKeyRef,
          description: integration.description,
          icon: integration.icon,
        },
        create: integration,
      });
    }
  }

  async findAll(role?: Role) {
    return this.prisma.integration.findMany({
      where:
        role && role !== Role.ADMIN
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

  async findBySlug(slug: string) {
    const item = await this.prisma.integration.findUnique({ where: { slug } });
    if (!item) throw new NotFoundException(`Integration ${slug} not found`);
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

  async getSecrets(slug: string): Promise<Record<string, string>> {
    const integration = await this.findBySlug(slug);
    if (!integration.apiKeyRef) return {};

    const keys = integration.apiKeyRef.split(',').map(k => k.trim());
    const secrets: Record<string, string> = {};

    for (const key of keys) {
      const entry = await this.prisma.integrations.findUnique({
        where: { name: key },
      });
      if (entry?.value) {
        try {
          secrets[key] = this.encryptionService.decrypt(entry.value);
        } catch (e) {
          secrets[key] = 'DECRYPTION_ERROR';
        }
      } else {
        secrets[key] = '';
      }
    }

    return secrets;
  }

  async updateSecrets(slug: string, data: Record<string, string>) {
    const integration = await this.findBySlug(slug);
    if (!integration.apiKeyRef) return { message: 'No secrets to update' };

    const allowedKeys = integration.apiKeyRef.split(',').map(k => k.trim());

    for (const key of allowedKeys) {
      if (data[key] !== undefined && data[key] !== '') {
        const encryptedValue = this.encryptionService.encrypt(data[key]);
        await this.prisma.integrations.upsert({
          where: { name: key },
          update: { value: encryptedValue },
          create: { name: key, value: encryptedValue },
        });
      }
    }

    return { message: `${integration.name} secrets updated successfully` };
  }
}
