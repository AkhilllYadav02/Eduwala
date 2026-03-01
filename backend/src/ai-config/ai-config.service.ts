import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma.service';

@Injectable()
export class AiConfigService {
  constructor(private prisma: PrismaService) {}

  async create(createAiConfigDto: any) {
    return this.prisma.aIConfig.create({
      data: createAiConfigDto,
    });
  }

  async findAll() {
    return this.prisma.aIConfig.findMany();
  }

  async findOne(key: string) {
    return this.prisma.aIConfig.findUnique({
      where: { key },
    });
  }

  async update(key: string, updateAiConfigDto: any) {
    return this.prisma.aIConfig.update({
      where: { key },
      data: updateAiConfigDto,
    });
  }

  async remove(key: string) {
    return this.prisma.aIConfig.delete({
      where: { key },
    });
  }
}
