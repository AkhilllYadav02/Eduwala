import { Injectable, forwardRef, Inject } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { LeadService } from '../lead/lead.service';
import { MailerService } from '../mailer/mailer.service';

@Injectable()
export class UsersService {
  constructor(
    private prisma: PrismaService,
    private leadService: LeadService,
    private mailerService: MailerService,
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
            _count: {
              select: { modules: true },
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

    // Send enrollment confirmation email (non-blocking)
    try {
      const [user, courseDetails] = await Promise.all([
        this.prisma.user.findUnique({
          where: { id: userId },
          select: { name: true, email: true },
        }),
        this.prisma.course.findUnique({
          where: { id: courseId },
          select: { title: true },
        }),
      ]);

      if (user?.email && courseDetails?.title) {
        await this.mailerService.sendMail({
          to: user.email,
          subject: `Enrollment Confirmed: Welcome to ${courseDetails.title}!`,
          html: `
            <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;padding:20px;border:1px solid #e2e8f0;border-radius:12px;background-color:#ffffff;">
              <div style="text-align:center;margin-bottom:24px;">
                <h2 style="color:#4F46E5;margin:0;">Enrollment Confirmed! 🎉</h2>
                <p style="color:#64748b;margin:4px 0 0 0;">You're ready to start your learning journey</p>
              </div>
              
              <p>Hi ${user.name || 'there'},</p>
              <p>Congratulations! You have successfully enrolled in <strong>${courseDetails.title}</strong>.</p>
              
              <div style="background-color:#f8fafc;padding:16px;border-radius:8px;margin:20px 0;">
                <h3 style="margin-top:0;color:#0f172a;font-size:16px;">Course Access Details</h3>
                <table style="width:100%;font-size:14px;color:#475569;">
                  <tr>
                    <td style="padding:4px 0;font-weight:bold;width:80px;">Program:</td>
                    <td style="padding:4px 0;">${courseDetails.title}</td>
                  </tr>
                  <tr>
                    <td style="padding:4px 0;font-weight:bold;width:80px;">Access:</td>
                    <td style="padding:4px 0;">Lifetime / Self-paced</td>
                  </tr>
                </table>
              </div>
              
              <p style="text-align:center;margin:30px 0;">
                <a href="${process.env.FRONTEND_URL || 'http://localhost:3000'}/my-learning/${courseId}"
                   style="display:inline-block;background:#4F46E5;color:#ffffff;padding:14px 28px;border-radius:8px;text-decoration:none;font-weight:bold;box-shadow:0 4px 6px -1px rgba(79, 70, 229, 0.2);">
                  Continue Learning →
                </a>
              </p>
              
              <p style="color:#64748b;font-size:14px;line-height:1.5;">
                To resume your progress anytime, click the link above or head to your dashboard under "My Learning".
              </p>
              
              <hr style="border:0;border-top:1px solid #e2e8f0;margin:24px 0;" />
              <p style="color:#94a3b8;font-size:12px;text-align:center;margin:0;">
                Happy learning!<br/>The Eduwala Team
              </p>
            </div>
          `,
        });
      }
    } catch (error) {
      console.error('Failed to send enrollment confirmation email:', error);
    }

    return enrollment;
  }

  async getModuleCompletions(userId: string, courseId: string): Promise<string[]> {
    try {
      const completions = await this.prisma.moduleCompletion.findMany({
        where: { userId, courseId },
        select: { moduleId: true },
      });
      return completions.map((c) => c.moduleId);
    } catch (error) {
      console.error('Failed to fetch module completions', error);
      return [];
    }
  }

  async markModuleComplete(userId: string, moduleId: string): Promise<{
    alreadyCompleted: boolean;
    nextModuleUnlocked: boolean;
    allModulesCompleted: boolean;
    nextModuleId: string | null;
  }> {
    // Verify the module exists and get its course + order
    const module = await this.prisma.module.findUnique({
      where: { id: moduleId },
      include: {
        course: {
          include: {
            modules: { orderBy: { orderNumber: 'asc' } },
          },
        },
      },
    });

    if (!module) {
      throw new Error('Module not found');
    }

    // Check enrollment
    const enrollment = await this.prisma.enrollment.findFirst({
      where: { userId, courseId: module.courseId },
    });
    if (!enrollment) {
      throw new Error('User is not enrolled in this course');
    }

    // Idempotent: if already completed, return early
    const existing = await this.prisma.moduleCompletion.findUnique({
      where: { userId_moduleId: { userId, moduleId } },
    });
    if (existing) {
      return { alreadyCompleted: true, nextModuleUnlocked: false, allModulesCompleted: false, nextModuleId: null };
    }

    // Record completion
    await this.prisma.moduleCompletion.create({
      data: { userId, moduleId, courseId: module.courseId },
    });

    const allModules = module.course.modules;
    const currentIndex = allModules.findIndex((m) => m.id === moduleId);
    const nextModule = currentIndex >= 0 ? allModules[currentIndex + 1] : null;

    let nextModuleUnlocked = false;
    let nextModuleId: string | null = null;

    // Unlock the next module for this user by removing its locked state
    // We track unlocks at the module level (isLocked=false means globally unlocked by admin)
    // Sequential unlock: store per-user unlock via completing prev module
    if (nextModule) {
      nextModuleId = nextModule.id;
      nextModuleUnlocked = true;
    }

    // Check if all modules are now completed for this user
    const completedCount = await this.prisma.moduleCompletion.count({
      where: { userId, courseId: module.courseId },
    });
    const allModulesCompleted = completedCount >= allModules.length;

    // Update course progress based on completion ratio
    if (allModules.length > 0) {
      const progressPercent = Math.round((completedCount / allModules.length) * 100);
      try {
        await this.upsertCourseProgress(userId, module.courseId, progressPercent);
      } catch (error) {
        console.error('Failed to update course progress after module completion', error);
      }
    }

    return { alreadyCompleted: false, nextModuleUnlocked, allModulesCompleted, nextModuleId };
  }
}
