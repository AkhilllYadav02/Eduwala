import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma.service';

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) { }

  async create(data: any) {
    return this.prisma.user.create({
      data,
    });
  }

  async findByEmail(email: string) {
    return this.prisma.user.findUnique({
      where: { email },
    });
  }

  async findOne(id: string) {
    return this.prisma.user.findUnique({
      where: { id },
    });
  }

  async update(id: string, data: any) {
    return this.prisma.user.update({
      where: { id },
      data,
    });
  }

  async getStudentStats(id: string) {
    const [enrollmentsCount, testResultsCount, completedCoursesCount] = await Promise.all([
      this.prisma.enrollment.count({ where: { userId: id } }),
      this.prisma.testResult.count({ where: { userId: id } }),
      this.prisma.courseProgress.count({
        where: {
          userId: id,
          OR: [
            { progressPercent: { gte: 100 } },
            { completedAt: { not: null } }
          ]
        }
      })
    ]);

    return {
      currentCourses: enrollmentsCount,
      aiTestsTaken: testResultsCount,
      certificationCredits: completedCoursesCount, // Now dynamic based on completed courses
      learningHours: 0, // Placeholder for future logic
    };
  }

  async getEnrolledCourses(id: string) {
    return this.prisma.enrollment.findMany({
      where: { userId: id },
      include: {
        course: {
          include: {
            sections: {
              include: {
                lessons: true
              }
            },
            progress: {
              where: { userId: id },
              select: {
                progressPercent: true,
                completedAt: true,
                lastActivity: true,
              },
            },
          },
        },
      },
    });
  }

  async upsertCourseProgress(
    userId: string,
    courseId: string,
    progressPercent: number,
  ) {
    const percent = Math.max(0, Math.min(100, progressPercent));
    const existing = await this.prisma.courseProgress.findUnique({
      where: { userId_courseId: { userId, courseId } },
    });

    return this.prisma.courseProgress.upsert({
      where: { userId_courseId: { userId, courseId } },
      update: {
        progressPercent: percent,
        lastActivity: new Date(),
        completedAt:
          percent >= 90
            ? existing?.completedAt || new Date()
            : existing?.completedAt || null,
      },
      create: {
        userId,
        courseId,
        progressPercent: percent,
        lastActivity: new Date(),
        completedAt: percent >= 90 ? new Date() : null,
      },
    });
  }

  async upsertVideoProgress(
    userId: string,
    videoId: string,
    progressPercent: number,
  ) {
    const percent = Math.max(0, Math.min(100, progressPercent));
    const existing = await this.prisma.videoProgress.findUnique({
      where: { userId_videoId: { userId, videoId } },
    });

    return this.prisma.videoProgress.upsert({
      where: { userId_videoId: { userId, videoId } },
      update: {
        progressPercent: percent,
        lastWatchedAt: new Date(),
        completedAt:
          percent >= 90
            ? existing?.completedAt || new Date()
            : existing?.completedAt || null,
      },
      create: {
        userId,
        videoId,
        progressPercent: percent,
        lastWatchedAt: new Date(),
        completedAt: percent >= 90 ? new Date() : null,
      },
    });
  }
  async enrollCourse(userId: string, courseId: string) {
    // Check if course exists
    const course = await this.prisma.course.findUnique({
      where: { id: courseId },
    });
    if (!course) {
      throw new Error('Course not found');
    }

    // Check if already enrolled
    const existingEnrollment = await this.prisma.enrollment.findFirst({
      where: {
        userId,
        courseId,
      },
    });

    if (existingEnrollment) {
      return existingEnrollment;
    }

    return this.prisma.enrollment.create({
      data: {
        userId,
        courseId,
      },
    });
  }
}
