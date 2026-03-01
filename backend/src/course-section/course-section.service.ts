import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import {
  CreateCourseSectionDto,
  UpdateCourseSectionDto,
  CreateLessonDto,
  UpdateLessonDto,
} from './course-section.dto';

@Injectable()
export class CourseSectionService {
  constructor(private prisma: PrismaService) {}

  // ─── Sections ─────────────────────────────────────────────────────────────

  async findSectionsByCourse(courseId: string) {
    return this.prisma.courseSection.findMany({
      where: { courseId },
      orderBy: { orderNumber: 'asc' },
      include: {
        lessons: { orderBy: { orderNumber: 'asc' } },
      },
    });
  }

  async findSectionById(id: string) {
    const section = await this.prisma.courseSection.findUnique({
      where: { id },
      include: { lessons: { orderBy: { orderNumber: 'asc' } } },
    });
    if (!section) throw new NotFoundException(`Section ${id} not found`);
    return section;
  }

  async createSection(dto: CreateCourseSectionDto) {
    return this.prisma.courseSection.create({ data: dto });
  }

  async updateSection(id: string, dto: UpdateCourseSectionDto) {
    await this.findSectionById(id);
    return this.prisma.courseSection.update({ where: { id }, data: dto });
  }

  async removeSection(id: string) {
    await this.findSectionById(id);
    return this.prisma.courseSection.delete({ where: { id } });
  }

  // ─── Lessons ──────────────────────────────────────────────────────────────

  async findLessonsBySection(sectionId: string) {
    return this.prisma.lesson.findMany({
      where: { sectionId },
      orderBy: { orderNumber: 'asc' },
    });
  }

  async findLessonById(id: string) {
    const lesson = await this.prisma.lesson.findUnique({ where: { id } });
    if (!lesson) throw new NotFoundException(`Lesson ${id} not found`);
    return lesson;
  }

  async createLesson(dto: CreateLessonDto) {
    return this.prisma.lesson.create({ data: dto });
  }

  async updateLesson(id: string, dto: UpdateLessonDto) {
    await this.findLessonById(id);
    return this.prisma.lesson.update({ where: { id }, data: dto });
  }

  async removeLesson(id: string) {
    await this.findLessonById(id);
    return this.prisma.lesson.delete({ where: { id } });
  }
}
