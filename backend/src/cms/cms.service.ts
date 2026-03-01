import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma.service';

@Injectable()
export class CmsService {
  constructor(private prisma: PrismaService) {}

  async create(createPageDto: any) {
    return this.prisma.page.create({
      data: createPageDto,
    });
  }

  async findAll() {
    return this.prisma.page.findMany({
      orderBy: { updatedAt: 'desc' },
    });
  }

  async findOne(slug: string) {
    return this.prisma.page.findUnique({
      where: { slug },
    });
  }

  async update(id: string, updatePageDto: any) {
    return this.prisma.page.update({
      where: { id },
      data: updatePageDto,
    });
  }

  async remove(id: string) {
    return this.prisma.page.delete({
      where: { id },
    });
  }
}
