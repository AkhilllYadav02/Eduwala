import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma.service';

@Injectable()
export class AiCounselorService {
  constructor(private prisma: PrismaService) {}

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
}
