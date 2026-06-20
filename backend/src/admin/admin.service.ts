import { Injectable, ConflictException, BadRequestException, InternalServerErrorException } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { Role } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

@Injectable()
export class AdminService {
  constructor(private prisma: PrismaService) {}

  async getDashboardStats() {
    const totalUsers = await this.prisma.user.count({
      where: {
        role: {
          notIn: [Role.ADMIN, Role.MARKETING_MANAGER, Role.INSTITUTION],
        },
      },
    });
    const totalCourses = await this.prisma.course.count();

    // Get transaction statistics
    const transactionStats = await this.prisma.transaction.aggregate({
      where: { status: 'SUCCESS' },
      _sum: { amount: true },
      _count: true,
    });

    const totalRevenue = transactionStats._sum.amount || 0;
    const totalTransactions = transactionStats._count || 0;

    const featuredCourses = await this.prisma.course.count({
      where: { isFeatured: true },
    });
    const totalCmsPages = await this.prisma.page.count();

    return {
      totalRevenue,
      totalUsers,
      totalCourses,
      totalTransactions,
      featuredCourses,
      totalCmsPages,
    };
  }

  async getAllUsers(page: number = 1, pageSize: number = 20) {
    const skip = (page - 1) * pageSize;

    const totalUsers = await this.prisma.user.count();

    const users = await this.prisma.user.findMany({
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        createdAt: true,
        careerGoal: true,
        targetExam: true,
        currentClass: true,
        medium: true,
        preferredLanguage: true,
        targetLocation: true,
        budgetRange: true,
        _count: {
          select: {
            enrollments: true,
            testResults: true,
            transactions: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
      skip,
      take: pageSize,
    });

    // Calculate total spent per user
    const usersWithSpent = await Promise.all(
      users.map(async (user) => {
        const totalSpent = await this.prisma.transaction.aggregate({
          where: {
            userId: user.id,
            status: 'SUCCESS',
          },
          _sum: {
            amount: true,
          },
        });

        return {
          ...user,
          totalSpent: totalSpent._sum.amount || 0,
          enrollmentCount: user._count.enrollments,
          testsTaken: user._count.testResults,
          purchaseCount: user._count.transactions,
        };
      }),
    );

    const data = usersWithSpent.map(({ _count: _unused, ...user }) => user);

    return {
      data,
      pagination: {
        currentPage: page,
        pageSize,
        totalItems: totalUsers,
        totalPages: Math.ceil(totalUsers / pageSize),
      },
    };
  }

  async getUserById(id: string) {
    const user = await this.prisma.user.findUnique({
      where: { id },
      include: {
        enrollments: {
          include: {
            course: {
              select: {
                id: true,
                title: true,
                price: true,
              },
            },
          },
        },
        testResults: {
          select: {
            id: true,
            score: true,
            total: true,
            createdAt: true,
            test: {
              select: {
                title: true,
              },
            },
          },
          take: 10,
          orderBy: { createdAt: 'desc' },
        },
        transactions: {
          select: {
            id: true,
            amount: true,
            status: true,
            createdAt: true,
            course: {
              select: {
                title: true,
              },
            },
          },
          orderBy: { createdAt: 'desc' },
        },
      },
    });

    if (!user) return null;

    const totalSpent = await this.prisma.transaction.aggregate({
      where: {
        userId: id,
        status: 'SUCCESS',
      },
      _sum: {
        amount: true,
      },
    });

    return {
      ...user,
      totalSpent: totalSpent._sum.amount || 0,
    };
  }

  async getUserDemographics() {
    const adminRoles: Role[] = [Role.ADMIN, Role.MARKETING_MANAGER];
    const whereClause = {
      role: {
        notIn: adminRoles,
      },
    };

    const [
      totalUsers,
      careerGoals,
      targetExams,
      classes,
      mediums,
      locations,
      budgetRanges,
      leadDestinations,
    ] = await Promise.all([
      this.prisma.user.count({ where: whereClause }),
      this.prisma.user.groupBy({
        by: ['careerGoal'],
        where: whereClause,
        _count: { _all: true },
      }),
      this.prisma.user.groupBy({
        by: ['targetExam'],
        where: whereClause,
        _count: { _all: true },
      }),
      this.prisma.user.groupBy({
        by: ['currentClass'],
        where: whereClause,
        _count: { _all: true },
      }),
      this.prisma.user.groupBy({
        by: ['medium'],
        where: whereClause,
        _count: { _all: true },
      }),
      this.prisma.user.groupBy({
        by: ['targetLocation'],
        where: whereClause,
        _count: { _all: true },
      }),
      this.prisma.user.groupBy({
        by: ['budgetRange'],
        where: whereClause,
        _count: { _all: true },
      }),
      this.prisma.studyAbroadLead.groupBy({
        by: ['preferredDestination'],
        _count: { _all: true },
      }),
    ]);

    const formatData = (data: any[], key: string) =>
      data
        .map((item) => ({
          name: item[key] || 'Unspecified',
          value: item._count._all,
        }))
        .sort((a, b) => b.value - a.value);

    return {
      totalUsers,
      careerGoals: formatData(careerGoals, 'careerGoal'),
      targetExams: formatData(targetExams, 'targetExam'),
      classes: formatData(classes, 'currentClass'),
      mediums: formatData(mediums, 'medium'),
      locations: formatData(locations, 'targetLocation'),
      budgetRanges: formatData(budgetRanges, 'budgetRange'),
      leadDestinations: formatData(leadDestinations, 'preferredDestination'),
    };
  }

  async deleteUser(id: string) {
    const user = await this.prisma.user.findUnique({ where: { id } });
    if (!user) throw new BadRequestException('User not found');

    try {
      await this.prisma.course.updateMany({
        where: { institutionId: id },
        data: { institutionId: null },
      });
      return await this.prisma.user.delete({ where: { id } });
    } catch (error: any) {
      const code = error?.code;
      if (code === 'P2003') {
        throw new BadRequestException(
          'Cannot delete this user — they have linked records that must be removed first.',
        );
      }
      if (code === 'P2025') {
        throw new BadRequestException('User not found or already deleted.');
      }
      throw new InternalServerErrorException(
        `Delete failed: ${error?.message ?? 'unknown error'}`,
      );
    }
  }

  async deleteBulkUsers(ids: string[]) {
    if (!ids?.length) throw new BadRequestException('No user IDs provided');

    try {
      await this.prisma.course.updateMany({
        where: { institutionId: { in: ids } },
        data: { institutionId: null },
      });
      return await this.prisma.user.deleteMany({
        where: { id: { in: ids } },
      });
    } catch (error: any) {
      const code = error?.code;
      if (code === 'P2003') {
        throw new BadRequestException(
          'One or more users have linked records that prevent deletion. Try deleting them individually to identify which ones.',
        );
      }
      throw new InternalServerErrorException(
        `Bulk delete failed: ${error?.message ?? 'unknown error'}`,
      );
    }
  }

  async updateUserRole(id: string, role: Role) {
    return this.prisma.user.update({
      where: { id },
      data: { role },
    });
  }

  async updateUser(id: string, data: { name?: string; email?: string }) {
    return this.prisma.user.update({
      where: { id },
      data,
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        createdAt: true,
      },
    });
  }

  async createUser(data: {
    email: string;
    password: string;
    name?: string;
    role?: Role;
  }) {
    // Check for existing user
    const existing = await this.prisma.user.findUnique({
      where: { email: data.email },
    });
    if (existing) {
      throw new ConflictException(
        `User with email ${data.email} already exists`,
      );
    }

    const hashedPassword = await bcrypt.hash(data.password, 10);
    return this.prisma.user.create({
      data: {
        email: data.email,
        password: hashedPassword,
        name: data.name,
        role: data.role ?? Role.STUDENT,
      },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        createdAt: true,
      },
    });
  }

  async resetUserPassword(id: string, newPassword: string) {
    const hashedPassword = await bcrypt.hash(newPassword, 10);
    return this.prisma.user.update({
      where: { id },
      data: { password: hashedPassword },
      select: { id: true, email: true, name: true, role: true },
    });
  }

  async getAllInstitutions(page: number = 1, pageSize: number = 20) {
    const skip = (page - 1) * pageSize;

    const totalInstitutions = await this.prisma.user.count({
      where: { role: Role.INSTITUTION },
    });

    const institutions = await this.prisma.user.findMany({
      where: { role: Role.INSTITUTION },
      include: {
        institutionProfile: true,
        _count: {
          select: {
            managedCourses: true,
            receivedLeads: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
      skip,
      take: pageSize,
    });

    return {
      data: institutions.map((inst) => ({
        id: inst.id,
        email: inst.email,
        name: inst.name,
        role: inst.role,
        createdAt: inst.createdAt,
        profile: inst.institutionProfile,
        courseCount: inst._count.managedCourses,
        leadCount: inst._count.receivedLeads,
      })),
      pagination: {
        currentPage: page,
        pageSize,
        totalItems: totalInstitutions,
        totalPages: Math.ceil(totalInstitutions / pageSize),
      },
    };
  }

  async getPendingInstitutionCourses(page: number = 1, pageSize: number = 20) {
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

  async approveInstitutionCourse(
    id: string,
    payload: { creditReward?: number; publish?: boolean },
  ) {
    const course = await this.prisma.course.findUnique({
      where: { id },
    });

    if (!course) {
      throw new Error('Course not found');
    }

    if (!course.institutionId) {
      throw new Error('Only institutional courses can be approved here');
    }

    const shouldPublish = payload.publish ?? true;
    const updateData: any = {
      isApproved: true,
      published: shouldPublish,
      status: shouldPublish ? 'ACTIVE' : 'INACTIVE',
    };

    if (payload.creditReward !== undefined) {
      updateData.creditReward = payload.creditReward;
    }

    return this.prisma.course.update({
      where: { id },
      data: updateData,
    });
  }

  async getInstitutionByUserId(userId: string) {
    const institution = await this.prisma.user.findUnique({
      where: { id: userId },
      include: {
        institutionProfile: true,
        managedCourses: true,
        _count: {
          select: {
            managedCourses: true,
            receivedLeads: true,
          },
        },
      },
    });

    if (!institution || institution.role !== Role.INSTITUTION) {
      return null;
    }

    return institution;
  }

  async updateInstitutionProfile(userId: string, data: any) {
    // Check if profile exists
    const profile = await this.prisma.institutionProfile.findUnique({
      where: { userId },
    });

    const processedData = this.processInstitutionImages(data);

    if (profile) {
      return this.prisma.institutionProfile.update({
        where: { userId },
        data: processedData,
      });
    } else {
      return this.prisma.institutionProfile.create({
        data: {
          ...processedData,
          userId,
        },
      });
    }
  }

  private processInstitutionImages(data: any): any {
    const processed = { ...data };
    const publicUrl = process.env.NEXT_PUBLIC_API_URL;

    if (!publicUrl) {
      return processed;
    }

    const resolveUrl = (path: string) => {
      if (!path || path.startsWith('http')) return path;
      if (path.startsWith('/uploads/')) {
        return `${publicUrl.replace(/\/$/, '')}${path}`;
      }
      return path;
    };

    const normalizeImageField = (item: any) => {
      if (!item || typeof item !== 'object') return item;
      const imageValue = item.imageUrl || item.image || item.logo || item.badgeUrl;
      return {
        ...item,
        imageUrl: imageValue ? resolveUrl(imageValue) : item.imageUrl,
      };
    };

    if (Array.isArray(processed.rankings)) {
      processed.rankings = processed.rankings.map(normalizeImageField);
    }

    if (Array.isArray(processed.benefits)) {
      processed.benefits = processed.benefits.map(normalizeImageField);
    }

    if (Array.isArray(processed.hiringPartners)) {
      processed.hiringPartners = processed.hiringPartners.map(normalizeImageField);
    }

    if (processed.degreeCertificate?.imageUrl) {
      processed.degreeCertificate = {
        ...processed.degreeCertificate,
        imageUrl: resolveUrl(processed.degreeCertificate.imageUrl),
      };
    }

    if (Array.isArray(processed.gallery)) {
      processed.gallery = processed.gallery.map(resolveUrl);
    }

    return processed;
  }

  async getUserChurnAnalysis() {
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const sixtyDaysAgo = new Date(Date.now() - 60 * 24 * 60 * 60 * 1000);
    const ninetyDaysAgo = new Date(Date.now() - 90 * 24 * 60 * 60 * 1000);

    // Get all users (excluding admin roles)
    const totalUsers = await this.prisma.user.count({
      where: {
        role: {
          notIn: [Role.ADMIN, Role.MARKETING_MANAGER, Role.INSTITUTION],
        },
      },
    });

    // Get churned users (no activity in 30, 60, 90 days)
    const churnedUsers30 = await this.prisma.user.count({
      where: {
        AND: [
          { role: 'STUDENT' },
          {
            OR: [
              { testResults: { none: { createdAt: { gte: thirtyDaysAgo } } } },
              { enrollments: { none: { createdAt: { gte: thirtyDaysAgo } } } },
              { transactions: { none: { createdAt: { gte: thirtyDaysAgo } } } },
            ],
          },
        ],
      },
    });

    const churnedUsers60 = await this.prisma.user.count({
      where: {
        AND: [
          { role: 'STUDENT' },
          {
            OR: [
              { testResults: { none: { createdAt: { gte: sixtyDaysAgo } } } },
              { enrollments: { none: { createdAt: { gte: sixtyDaysAgo } } } },
              { transactions: { none: { createdAt: { gte: sixtyDaysAgo } } } },
            ],
          },
        ],
      },
    });

    const churnedUsers90 = await this.prisma.user.count({
      where: {
        AND: [
          { role: 'STUDENT' },
          {
            OR: [
              { testResults: { none: { createdAt: { gte: ninetyDaysAgo } } } },
              { enrollments: { none: { createdAt: { gte: ninetyDaysAgo } } } },
              { transactions: { none: { createdAt: { gte: ninetyDaysAgo } } } },
            ],
          },
        ],
      },
    });

    // Get at-risk users (activity in 30 days but not in last 14 days)
    const fourteenDaysAgo = new Date(Date.now() - 14 * 24 * 60 * 60 * 1000);
    const atRiskUsers = await this.prisma.user.findMany({
      where: {
        AND: [
          { role: 'STUDENT' },
          {
            OR: [
              {
                testResults: {
                  some: {
                    createdAt: { gte: thirtyDaysAgo, lt: fourteenDaysAgo },
                  },
                },
              },
              {
                enrollments: {
                  some: {
                    createdAt: { gte: thirtyDaysAgo, lt: fourteenDaysAgo },
                  },
                },
              },
              {
                transactions: {
                  some: {
                    createdAt: { gte: thirtyDaysAgo, lt: fourteenDaysAgo },
                  },
                },
              },
            ],
          },
        ],
      },
      select: {
        id: true,
        email: true,
        name: true,
        careerGoal: true,
        targetExam: true,
        createdAt: true,
        testResults: {
          select: { createdAt: true },
          orderBy: { createdAt: 'desc' },
          take: 1,
        },
        enrollments: {
          select: { createdAt: true },
          orderBy: { createdAt: 'desc' },
          take: 1,
        },
        transactions: {
          select: { createdAt: true },
          orderBy: { createdAt: 'desc' },
          take: 1,
        },
      },
      take: 20,
    });

    // Get high-value churned users
    const highValueChurned = await this.prisma.user.findMany({
      where: {
        AND: [
          { role: 'STUDENT' },
          {
            transactions: {
              some: { status: 'SUCCESS', amount: { gte: 1000 } },
            },
          },
          {
            OR: [
              { testResults: { none: { createdAt: { gte: thirtyDaysAgo } } } },
              { enrollments: { none: { createdAt: { gte: thirtyDaysAgo } } } },
              { transactions: { none: { createdAt: { gte: thirtyDaysAgo } } } },
            ],
          },
        ],
      },
      select: {
        id: true,
        email: true,
        name: true,
        transactions: {
          where: { status: 'SUCCESS' },
          select: { amount: true },
        },
      },
      take: 20,
    });

    // Calculate churn rates
    const studentUsers = await this.prisma.user.count({
      where: { role: 'STUDENT' },
    });

    return {
      summary: {
        totalUsers,
        totalStudents: studentUsers,
        churnedCount30Days: churnedUsers30,
        churnedCount60Days: churnedUsers60,
        churnedCount90Days: churnedUsers90,
        churnRate30Days:
          studentUsers > 0
            ? ((churnedUsers30 / studentUsers) * 100).toFixed(2)
            : '0.00',
        churnRate60Days:
          studentUsers > 0
            ? ((churnedUsers60 / studentUsers) * 100).toFixed(2)
            : '0.00',
        churnRate90Days:
          studentUsers > 0
            ? ((churnedUsers90 / studentUsers) * 100).toFixed(2)
            : '0.00',
        atRiskCount: atRiskUsers.length,
        atRiskPercentage:
          studentUsers > 0
            ? ((atRiskUsers.length / studentUsers) * 100).toFixed(2)
            : '0.00',
        highValueChurnedCount: highValueChurned.length,
      },
      atRiskUsers: atRiskUsers.map((user) => ({
        ...user,
        lastActivity: new Date(
          Math.max(
            user.testResults[0]?.createdAt?.getTime() || 0,
            user.enrollments[0]?.createdAt?.getTime() || 0,
            user.transactions[0]?.createdAt?.getTime() || 0,
          ),
        ),
      })),
      highValueChurned: highValueChurned.map((user) => ({
        ...user,
        totalSpent: user.transactions.reduce((sum, t) => sum + t.amount, 0),
      })),
    };
  }
}
