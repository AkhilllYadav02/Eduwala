import { Injectable, forwardRef, Inject } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { LeadService } from '../lead/lead.service';

@Injectable()
export class UsersService {
  constructor(
    private prisma: PrismaService,
    private leadService: LeadService,
  ) {}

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
    const [user, enrollmentsCount, testResultsCount, completedCoursesCount] =
      await Promise.all([
        this.prisma.user.findUnique({
          where: { id },
          select: { credits: true },
        }),
        this.prisma.enrollment.count({ where: { userId: id } }),
        this.prisma.testResult.count({ where: { userId: id } }),
        this.prisma.courseProgress.count({
          where: {
            userId: id,
            OR: [
              { progressPercent: { gte: 100 } },
              { completedAt: { not: null } },
            ],
          },
        }),
      ]);

    return {
      currentCourses: enrollmentsCount,
      aiTestsTaken: testResultsCount,
      certificationCredits: user?.credits || 0,
      certificatesEarned: completedCoursesCount,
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
                lessons: true,
              },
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
      select: {
        id: true,
        institutionId: true,
        creditReward: true,
      },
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

    const enrollment = await this.prisma.enrollment.create({
      data: {
        userId,
        courseId,
      },
    });

    if (course.creditReward && course.creditReward > 0) {
      try {
        await this.prisma.user.update({
          where: { id: userId },
          data: {
            credits: { increment: course.creditReward },
          },
        });
      } catch (error) {
        console.error('Failed to credit user for course enrollment', error);
      }
    }

    // Create a Lead if the course belongs to an institution
    if (course.institutionId) {
      try {
        const user = await this.findOne(userId);
        await this.leadService.create({
          courseId,
          name: user?.name || 'Anonymous Student',
          email: user?.email || '',
          phone: user?.phone || '',
          source: 'ENROLLMENT',
          status: 'NEW',
        });
      } catch (error) {
        console.error('Failed to create lead during enrollment', error);
        // Don't fail the enrollment if lead creation fails
      }
    }

    return enrollment;
  }
}
