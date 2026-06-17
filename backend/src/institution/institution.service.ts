import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma.service';

@Injectable()
export class InstitutionService {
  constructor(private prisma: PrismaService) {}

  async getProfile(userId: string) {
    const profile = await this.prisma.institutionProfile.findUnique({
      where: { userId },
    });
    // Return empty defaults so the frontend form renders even before first save
    if (!profile) {
      return { userId, instituteName: '' };
    }
    return profile;
  }

  async updateProfile(userId: string, data: any) {
    const processedData = this.processImageUrls(data);
    return this.prisma.institutionProfile.upsert({
      where: { userId },
      update: processedData,
      create: { ...processedData, userId },
    });
  }

  private processImageUrls(data: any): any {
    const processed = { ...data };
    const fieldsToProcess = ['rankings', 'hiringPartners', 'gallery', 'benefits', 'degreeCertificate'];
    const publicUrl = process.env.NEXT_PUBLIC_API_URL;

    if (!publicUrl) {
      console.error("NEXT_PUBLIC_API_URL is not set. Cannot fully resolve image URLs.");
      return data;
    }

    const resolveUrl = (path: string) => {
      if (!path || path.startsWith('http')) return path;
      if (path.startsWith('/uploads/')) {
        return `${publicUrl.replace(/\/$/, '')}${path}`;
      }
      return path;
    }

    // Process gallery (array of strings)
    if (Array.isArray(processed.gallery)) {
      processed.gallery = processed.gallery.map(resolveUrl);
    }

    // Process degreeCertificate (object with imageUrl)
    if (processed.degreeCertificate && processed.degreeCertificate.imageUrl) {
      processed.degreeCertificate.imageUrl = resolveUrl(processed.degreeCertificate.imageUrl);
    }

    // Process rankings, hiringPartners, benefits (array of objects with imageUrl)
    ['rankings', 'hiringPartners', 'benefits'].forEach(field => {
      if (Array.isArray(processed[field])) {
        processed[field] = processed[field].map((item: any) => ({
          ...item,
          imageUrl: item.imageUrl ? resolveUrl(item.imageUrl) : undefined,
        }));
      }
    });

    return processed;
  }

  async getStats(institutionId: string) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    // Run all DB queries in parallel
    const [
      totalCourses,
      totalLeads,
      newLeadsToday,
      recentLeads,
      transactions,
      trendLeads,
      leadsWithCategory,
    ] = await Promise.all([
      this.prisma.course.count({ where: { institutionId } }),
      this.prisma.lead.count({ where: { institutionId } }),
      this.prisma.lead.count({ where: { institutionId, createdAt: { gte: today } } }),
      this.prisma.lead.findMany({
        where: { institutionId },
        orderBy: { createdAt: 'desc' },
        take: 5,
        include: { course: { select: { title: true } } },
      }),
      this.prisma.transaction.aggregate({
        where: { status: { in: ['SUCCESS', 'PAID', 'COMPLETED'] }, course: { institutionId } },
        _sum: { amount: true },
      }),
      this.prisma.lead.findMany({
        where: { institutionId, createdAt: { gte: sixMonthsAgo } },
        select: { createdAt: true },
      }),
      this.prisma.lead.findMany({
        where: { institutionId },
        select: { course: { select: { category: true } } },
      }),
    ]);

    const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
    const enrollmentTrendMap = new Map<string, number>();
    for (let i = 0; i < 6; i++) {
      const d = new Date();
      d.setMonth(d.getMonth() - i);
      enrollmentTrendMap.set(months[d.getMonth()], 0);
    }
    trendLeads.forEach((lead) => {
      const month = months[new Date(lead.createdAt).getMonth()];
      if (enrollmentTrendMap.has(month)) {
        enrollmentTrendMap.set(month, (enrollmentTrendMap.get(month) ?? 0) + 1);
      }
    });
    const enrollmentTrend = Array.from(enrollmentTrendMap.entries())
      .map(([name, leads]) => ({ name, revenue: leads * 1000, value: leads }))
      .reverse();

    const categoryCounts: Record<string, number> = {};
    leadsWithCategory.forEach((l) => {
      const cat = (l as any).course?.category || 'General';
      categoryCounts[cat] = (categoryCounts[cat] || 0) + 1;
    });
    const categoryDistribution = Object.entries(categoryCounts).map(([name, value]) => ({ name, value }));

    return {
      totalCourses,
      totalLeads,
      newLeadsToday,
      totalRevenue: transactions._sum.amount || 0,
      recentLeads,
      enrollmentTrend,
      categoryDistribution,
    };
  }

  async getMyCourses(institutionId: string) {
    return this.prisma.course.findMany({
      where: { institutionId },
      include: {
        _count: {
          select: { leads: true },
        },
      },
    });
  }

  // Public: list all institutions with published profiles
  async getPublicInstitutions() {
    const profiles = await this.prisma.institutionProfile.findMany({
      where: {},
      include: {
        user: {
          select: {
            id: true,
            managedCourses: {
              where: {},
              select: { id: true, title: true, price: true, category: true, duration: true, mode: true },
            },
          },
        },
      },
      orderBy: { updatedAt: 'desc' },
    });

    const parseJson = (json: any) => {
      try {
        return typeof json === 'string' ? JSON.parse(json) : json;
      } catch (e) {
        return [];
      }
    };

    return profiles.map((p) => {
      const feesList = parseJson(p.fees) || [];
      return {
        id: p.userId,
        profileId: p.id,
        instituteName: p.instituteName,
        logo: p.logo,
        banner: p.banner,
        description: p.description,
        address: p.address,
        mode: p.mode,
        courseCount: feesList.length > 0 ? feesList.length : p.user.managedCourses.length,
        courses: p.user.managedCourses,
        fees: feesList,
        rankings: parseJson(p.rankings),
      };
    });
  }

  // Public: single institution detail by userId
  async getPublicInstitutionById(userId: string) {
    const profile = await this.prisma.institutionProfile.findUnique({
      where: { userId },
      include: {
        user: {
          select: {
            id: true,
            managedCourses: {
              where: {},
              select: {
                id: true,
                title: true,
                description: true,
                price: true,
                category: true,
                duration: true,
                mode: true,
                location: true,
                level: true,
                thumbnail: true,
                rating: true,
                studentsCount: true,
              },
            },
          },
        },
      },
    });

    if (!profile) {
      throw new NotFoundException('Institution not found');
    }

    let courses = profile.user.managedCourses;
    if (courses.length === 0) {
      try {
        const defaultCourse = await this.prisma.course.create({
          data: {
            title: 'General Inquiry / Institutional Programs',
            description: 'Default placeholder course for institutional inquiries',
            institutionId: userId,
            published: true,
            isApproved: true,
            price: 0,
            category: 'General',
            instructor: 'Institution',
          },
        });
        courses = [{
          id: defaultCourse.id,
          title: defaultCourse.title,
          description: defaultCourse.description,
          price: defaultCourse.price,
          category: defaultCourse.category,
          duration: defaultCourse.duration,
          mode: defaultCourse.mode,
          location: defaultCourse.location,
          level: defaultCourse.level,
          thumbnail: defaultCourse.thumbnail,
          rating: 0 as any,
          studentsCount: 0,
        }];
      } catch (e) {
        console.error('Failed to create default shadow course for institution', e);
      }
    }

    const parseJson = (json: any) => {
      try {
        return typeof json === 'string' ? JSON.parse(json) : json;
      } catch (e) {
        return [];
      }
    };

    return {
      id: profile.userId,
      profileId: profile.id,
      instituteName: profile.instituteName,
      logo: profile.logo,
      banner: profile.banner,
      description: profile.description,
      address: profile.address,
      contactNumber: profile.contactNumber,
      email: profile.email,
      website: profile.website,
      admissionDeadline: profile.admissionDeadline,
      placementDetails: profile.placementDetails,
      certifications: profile.certifications,
      accreditation: profile.accreditation,
      careerOpportunities: profile.careerOpportunities,
      whatYouLearn: profile.whatYouLearn,
      mode: profile.mode,
      brochureUrl: profile.brochureUrl,
      gallery: profile.gallery,
      rankings: parseJson((profile as any).rankings),
      benefits: parseJson((profile as any).benefits),
      hiringPartners: parseJson((profile as any).hiringPartners),
      faq: parseJson((profile as any).faq),
      admissionProcess: parseJson((profile as any).admissionProcess),
      fees: parseJson((profile as any).fees),
      degreeCertificate: parseJson((profile as any).degreeCertificate),
      courses,
    };
  }
}