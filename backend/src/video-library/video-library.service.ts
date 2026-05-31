import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma.service';

@Injectable()
export class VideoLibraryService {
  constructor(private prisma: PrismaService) {}

  async create(createVideoDto: any) {
    return this.prisma.video.create({
      data: {
        title: createVideoDto.title,
        url: createVideoDto.url,
        moduleId: createVideoDto.moduleId,
      },
      include: {
        module: {
          include: { course: { select: { id: true, title: true } } },
        },
      },
    });
  }

  async findAll() {
    return this.prisma.video.findMany({
      include: {
        module: {
          include: { course: { select: { id: true, title: true } } },
        },
      },
      orderBy: { id: 'desc' },
    });
  }

  async togglePreview(id: string, isPreview: boolean) {
    return this.prisma.video.update({
      where: { id },
      data: { isPreview },
    });
  }

  async remove(id: string) {
    return this.prisma.video.delete({
      where: { id },
    });
  }

  async findOneWithCourse(id: string) {
    return this.prisma.video.findUnique({
      where: { id },
      include: {
        module: {
          include: { course: { select: { id: true } } },
        },
      },
    });
  }

  async isEnrolled(userId: string, courseId: string): Promise<boolean> {
    const enrollment = await this.prisma.enrollment.findFirst({
      where: { userId, courseId },
    });
    return !!enrollment;
  }

  async getCoursesWithModules() {
    return this.prisma.course.findMany({
      select: {
        id: true,
        title: true,
        modules: { select: { id: true, title: true } },
      },
      where: { modules: { some: {} } },
      orderBy: { title: 'asc' },
    });
  }
}
