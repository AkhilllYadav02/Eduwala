import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma.service';

@Injectable()
export class VideoLibraryService {
  constructor(private prisma: PrismaService) {}

  async create(createVideoDto: any) {
    return this.prisma.videoAsset.create({
      data: {
        ...createVideoDto,
        size: createVideoDto.size ?? 0,
        duration: createVideoDto.duration ?? 0,
      },
    });
  }

  async findAll() {
    return this.prisma.videoAsset.findMany({
      orderBy: { createdAt: 'desc' },
    });
  }

  async remove(id: string) {
    return this.prisma.videoAsset.delete({
      where: { id },
    });
  }
}
