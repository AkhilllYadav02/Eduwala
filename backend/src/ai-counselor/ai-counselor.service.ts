import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma.service';

@Injectable()
export class AiCounselorService {
  constructor(private prisma: PrismaService) {}

  // ── Profile ──────────────────────────────────────────────

  async getProfile(email: string) {
    const user = await this.prisma.user.findUnique({ where: { email } });
    if (!user) return null;

    return this.prisma.studentIntelligenceProfile.findUnique({
      where: { userId: user.id },
    });
  }

  async getAllProfiles() {
    return this.prisma.studentIntelligenceProfile.findMany({
      include: {
        user: {
          select: {
            name: true,
            email: true,
          }
        }
      },
      orderBy: {
        updatedAt: 'desc'
      }
    });
  }

  async updateProfile(email: string, data: any) {
    // Find or create the user by email
    let user = await this.prisma.user.findUnique({ where: { email } });
    
    if (!user) {
      user = await this.prisma.user.create({
        data: {
          email,
          name: data.name || 'Guest Student',
          role: 'STUDENT',
        },
      });
    }

    return this.prisma.studentIntelligenceProfile.upsert({
      where: { userId: user.id },
      create: {
        userId: user.id,
        academicBackground: data.academicBackground,
        percentage: data.percentage,
        interest: data.interest,
        budget: data.budget,
        locationPreference: data.locationPreference,
        goals: data.goals || [],
        confidenceScore: data.confidenceScore || 0.0,
      },
      update: {
        academicBackground: data.academicBackground,
        percentage: data.percentage,
        interest: data.interest,
        budget: data.budget,
        locationPreference: data.locationPreference,
        goals: data.goals || [],
        confidenceScore: data.confidenceScore || 0.0,
      },
    });
  }

  // ── Conversation History ─────────────────────────────────

  async getConversationHistory(email: string) {
    const user = await this.prisma.user.findUnique({ where: { email } });
    if (!user) return [];

    return this.prisma.aiConversationSummary.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: 'desc' },
    });
  }

  async saveConversationSummary(email: string, data: { topic: string; summary: string }) {
    let user = await this.prisma.user.findUnique({ where: { email } });

    if (!user) {
      user = await this.prisma.user.create({
        data: {
          email,
          name: 'Guest Student',
          role: 'STUDENT',
        },
      });
    }

    return this.prisma.aiConversationSummary.create({
      data: {
        userId: user.id,
        topic: data.topic,
        summary: data.summary,
      },
    });
  }

  // ── Recommendations ──────────────────────────────────────

  async getRecommendations(email: string) {
    const user = await this.prisma.user.findUnique({ where: { email } });
    if (!user) return [];

    return this.prisma.aiRecommendation.findMany({
      where: { userId: user.id },
      orderBy: { matchScore: 'desc' },
    });
  }

  async saveRecommendations(email: string, recommendations: any[]) {
    let user = await this.prisma.user.findUnique({ where: { email } });

    if (!user) {
      user = await this.prisma.user.create({
        data: {
          email,
          name: 'Guest Student',
          role: 'STUDENT',
        },
      });
    }

    // Delete old recommendations and replace with new ones
    await this.prisma.aiRecommendation.deleteMany({
      where: { userId: user.id },
    });

    const created = await this.prisma.aiRecommendation.createMany({
      data: recommendations.map((rec) => ({
        userId: user.id,
        collegeName: rec.collegeName,
        courseName: rec.courseName,
        matchScore: rec.matchScore,
        reasons: rec.reasons || [],
        fees: rec.fees,
        location: rec.location,
        placementInfo: rec.placementInfo,
      })),
    });

    return { count: created.count };
  }
}
