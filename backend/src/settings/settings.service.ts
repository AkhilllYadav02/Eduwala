import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma.service';

@Injectable()
export class SettingsService {
  constructor(private prisma: PrismaService) {}

  async findAll() {
    return this.prisma.aIConfig.findMany({
      orderBy: { key: 'asc' },
    });
  }

  async update(key: string, value: string) {
    return this.prisma.aIConfig.upsert({
      where: { key },
      update: { value },
      create: { key, value },
    });
  }

  async remove(key: string) {
    return this.prisma.aIConfig.delete({
      where: { key },
    });
  }
}
