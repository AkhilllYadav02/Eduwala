import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma.service';

@Injectable()
export class CourseService {
  constructor(private prisma: PrismaService) {}

  async create(createCourseDto: any) {
    const data: any = { ...createCourseDto };

    if (data.category) {
      const cat = await this.prisma.category.findUnique({ where: { name: data.category } });
      if (cat) data.categoryId = cat.id;
    }

    return this.prisma.course.create({ data });
  }

  findAll(publishedOnly = false, isFeatured = false, institutionId?: string) {
    const where: any = {};
    if (publishedOnly) {
      where.published = true;
      where.OR = [{ institutionId: null }, { isApproved: true }];
    }
    if (isFeatured) where.isFeatured = true;
    if (institutionId) where.institutionId = institutionId;

    return this.prisma.course.findMany({
       where,
       include: { 
         _count: { select: { enrollments: true, leads: true } },
       },
     });
  }

  findOne(id: string) {
    return this.prisma.course.findUnique({
      where: { id },
      include: {
        modules: {
          include: { videos: true },
          orderBy: { orderNumber: 'asc' },
        },
        institution: {
          select: { name: true, image: true, institutionProfile: true },
        },
        _count: { select: { enrollments: true, leads: true } },
      },
    });
  }

  async update(id: string, updateCourseDto: any) {
    // Pull out only the scalar fields Prisma accepts; exclude relation objects
    const {
      title, description, price, category, instructor, thumbnail,
      duration, videoUrl, published, type, level, highlights,
      isFeatured, shortDesc, fullDesc, mode, location, status,
      isApproved, creditReward, mentorName, mentorBio, mentorImage,
      pageConfig,
    } = updateCourseDto;

    const data: any = {
      ...(title !== undefined && { title }),
      ...(description !== undefined && { description }),
      ...(price !== undefined && { price: Number(price) }),
      ...(instructor !== undefined && { instructor }),
      ...(thumbnail !== undefined && { thumbnail }),
      ...(duration !== undefined && { duration }),
      ...(videoUrl !== undefined && { videoUrl }),
      ...(published !== undefined && { published }),
      ...(type !== undefined && { type }),
      ...(level !== undefined && { level }),
      ...(highlights !== undefined && { highlights }),
      ...(isFeatured !== undefined && { isFeatured }),
      ...(shortDesc !== undefined && { shortDesc }),
      ...(fullDesc !== undefined && { fullDesc }),
      ...(mode !== undefined && { mode }),
      ...(location !== undefined && { location }),
      ...(status !== undefined && { status }),
      ...(isApproved !== undefined && { isApproved }),
      ...(creditReward !== undefined && { creditReward }),
      ...(mentorName !== undefined && { mentorName }),
      ...(mentorBio !== undefined && { mentorBio }),
      ...(mentorImage !== undefined && { mentorImage }),
      ...(pageConfig !== undefined && { pageConfig }),
    };

    // Resolve category name → categoryId and update both fields
    if (category !== undefined) {
      data.category = category;
      if (category) {
        const cat = await this.prisma.category.findUnique({ where: { name: category } });
        if (cat) data.categoryId = cat.id;
      } else {
        data.categoryId = null;
      }
    }

    return this.prisma.course.update({ where: { id }, data });
  }

  remove(id: string) {
    return this.prisma.course.delete({
      where: { id },
    });
  }

  async checkEnrollment(userId: string, courseId: string) {
    return this.prisma.enrollment.findFirst({
      where: {
        userId,
        courseId,
      },
    });
  }


  async getModules(courseId: string) {
    return this.prisma.module.findMany({
      where: { courseId },
      include: { _count: { select: { videos: true } } },
      orderBy: { orderNumber: 'asc' },
    });
  }

  async createModule(courseId: string, title: string, description?: string) {
    // Auto-assign orderNumber = count of existing modules
    const count = await this.prisma.module.count({ where: { courseId } });
    // First module (orderNumber 0) is unlocked by default, rest are locked
    const isFirstModule = count === 0;
    return this.prisma.module.create({
      data: {
        courseId,
        title,
        // description: description?.trim() || null,
        orderNumber: count,
        isLocked: !isFirstModule,
      },
      include: { _count: { select: { videos: true } } },
    });
  }

  async updateModule(moduleId: string, data: { title?: string; description?: string | null; isLocked?: boolean; orderNumber?: number }) {
    const normalizedData = {
      ...data,
      ...(data.description !== undefined && { description: data.description?.trim() || null }),
    };
    return this.prisma.module.update({
      where: { id: moduleId },
      data: normalizedData,
      include: { _count: { select: { videos: true } } },
    });
  }

  async deleteModule(moduleId: string) {
    return this.prisma.module.delete({ where: { id: moduleId } });
  }

  async reorderModules(courseId: string, items: { id: string; orderNumber: number }[]) {
    await this.prisma.$transaction(
      items.map(({ id, orderNumber }) =>
        this.prisma.module.update({
          where: { id, courseId },
          data: { orderNumber },
        }),
      ),
    );
    return this.getModules(courseId);
  }

  async getAnalytics() {
    const courses = await this.prisma.course.findMany({
      include: {
        _count: { select: { enrollments: true } },
        enrollments: true,
        transactions: {
          where: { status: 'SUCCESS' },
          select: { amount: true },
        },
        progress: {
          select: {
            progressPercent: true,
            completedAt: true,
            lastActivity: true,
          },
        },
      },
    });

    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);

    return courses.map((course) => {
      const totalEnrollments = course._count.enrollments;
      const completedCount = course.progress.filter(
        (p) => p.completedAt || p.progressPercent >= 90,
      ).length;
      const dropoutCount = course.progress.filter(
        (p) => p.progressPercent < 10 && p.lastActivity < thirtyDaysAgo,
      ).length;
      const averageProgress =
        course.progress.length > 0
          ? course.progress.reduce((sum, p) => sum + p.progressPercent, 0) /
            course.progress.length
          : 0;

      return {
        id: course.id,
        title: course.title,
        category: course.category,
        instructor: course.instructor,
        price: course.price,
        published: course.published,
        isFeatured: course.isFeatured,
        enrollmentCount: totalEnrollments,
        revenue: course.transactions.reduce((sum, t) => sum + t.amount, 0),
        completionRate:
          totalEnrollments > 0
            ? Math.round((completedCount / totalEnrollments) * 100)
            : 0,
        dropoutRate:
          totalEnrollments > 0
            ? Math.round((dropoutCount / totalEnrollments) * 100)
            : 0,
        averageProgress: Math.round(averageProgress),
        createdAt: course.createdAt,
      };
    });
  }

  async getInstitutionalShowcase() {
    return this.prisma.course.findMany({
      where: {
        institutionId: { not: null },
        published: true,
        isApproved: true,
      },
      include: {
        institution: {
          select: {
            name: true,
            image: true,
            institutionProfile: true,
          },
        },
        _count: {
          select: { enrollments: true },
        },
      },
      orderBy: { createdAt: 'desc' },
      take: 20,
    });
  }

  async getPendingInstitutionalCourses(
    page: number = 1,
    pageSize: number = 20,
  ) {
    const skip = (page - 1) * pageSize;
    const where = {
      institutionId: { not: null },
      isApproved: false,
    };

    const totalItems = await this.prisma.course.count({ where });

    const courses = await this.prisma.course.findMany({
      where,
      include: {
        institution: {
          select: {
            id: true,
            name: true,
            institutionProfile: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
      skip,
      take: pageSize,
    });

    return {
      data: courses,
      pagination: {
        currentPage: page,
        pageSize,
        totalItems,
        totalPages: Math.ceil(totalItems / pageSize),
      },
    };
  }

  async getVideoEngagement(institutionId?: string) {
    const videoWhere: any = {};
    if (institutionId) {
      videoWhere.module = {
        course: {
          institutionId: institutionId,
        },
      };
    }

    const videos = await this.prisma.video.findMany({
      where: videoWhere,
      include: {
        module: {
          select: {
            id: true,
            title: true,
            course: { select: { id: true, title: true } },
          },
        },
        progress: {
          select: {
            progressPercent: true,
            completedAt: true,
            lastWatchedAt: true,
          },
        },
      },
    });

    const videoStats = videos.map((video) => {
      const views = video.progress.length;
      const completed = video.progress.filter(
        (p) => p.completedAt || p.progressPercent >= 90,
      ).length;
      const avgProgress =
        views > 0
          ? video.progress.reduce((sum, p) => sum + p.progressPercent, 0) /
            views
          : 0;

      return {
        id: video.id,
        title: video.title,
        moduleId: video.module?.id,
        moduleTitle: video.module?.title,
        courseId: video.module?.course?.id,
        courseTitle: video.module?.course?.title,
        views,
        completions: completed,
        completionRate: views > 0 ? Math.round((completed / views) * 100) : 0,
        averageProgress: Math.round(avgProgress),
      };
    });

    const topVideos = [...videoStats]
      .sort((a, b) => b.views - a.views)
      .slice(0, 10);

    const moduleMap: Record<
      string,
      {
        id: string;
        title: string;
        courseTitle?: string;
        totalVideos: number;
        totalViews: number;
        avgProgressSum: number;
        completed: number;
      }
    > = {};
    for (const v of videoStats) {
      if (!v.moduleId) continue;
      if (!moduleMap[v.moduleId]) {
        moduleMap[v.moduleId] = {
          id: v.moduleId,
          title: v.moduleTitle || 'Unknown',
          courseTitle: v.courseTitle,
          totalVideos: 0,
          totalViews: 0,
          avgProgressSum: 0,
          completed: 0,
        };
      }
      moduleMap[v.moduleId].totalVideos += 1;
      moduleMap[v.moduleId].totalViews += v.views;
      moduleMap[v.moduleId].avgProgressSum += v.averageProgress;
      moduleMap[v.moduleId].completed += v.completions;
    }

    const moduleProgress = Object.values(moduleMap).map((m) => ({
      id: m.id,
      title: m.title,
      courseTitle: m.courseTitle,
      totalVideos: m.totalVideos,
      totalViews: m.totalViews,
      averageProgress:
        m.totalVideos > 0 ? Math.round(m.avgProgressSum / m.totalVideos) : 0,
      completionCount: m.completed,
    }));

    return {
      topVideos,
      moduleProgress,
    };
  }
}
