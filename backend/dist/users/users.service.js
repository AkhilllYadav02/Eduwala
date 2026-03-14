"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.UsersService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma.service");
let UsersService = class UsersService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async create(data) {
        return this.prisma.user.create({
            data,
        });
    }
    async findByEmail(email) {
        return this.prisma.user.findUnique({
            where: { email },
        });
    }
    async findOne(id) {
        return this.prisma.user.findUnique({
            where: { id },
        });
    }
    async update(id, data) {
        return this.prisma.user.update({
            where: { id },
            data,
        });
    }
    async getStudentStats(id) {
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
            certificationCredits: completedCoursesCount,
            learningHours: 0,
        };
    }
    async getEnrolledCourses(id) {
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
    async upsertCourseProgress(userId, courseId, progressPercent) {
        const percent = Math.max(0, Math.min(100, progressPercent));
        const existing = await this.prisma.courseProgress.findUnique({
            where: { userId_courseId: { userId, courseId } },
        });
        return this.prisma.courseProgress.upsert({
            where: { userId_courseId: { userId, courseId } },
            update: {
                progressPercent: percent,
                lastActivity: new Date(),
                completedAt: percent >= 90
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
    async upsertVideoProgress(userId, videoId, progressPercent) {
        const percent = Math.max(0, Math.min(100, progressPercent));
        const existing = await this.prisma.videoProgress.findUnique({
            where: { userId_videoId: { userId, videoId } },
        });
        return this.prisma.videoProgress.upsert({
            where: { userId_videoId: { userId, videoId } },
            update: {
                progressPercent: percent,
                lastWatchedAt: new Date(),
                completedAt: percent >= 90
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
    async enrollCourse(userId, courseId) {
        const course = await this.prisma.course.findUnique({
            where: { id: courseId },
        });
        if (!course) {
            throw new Error('Course not found');
        }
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
};
exports.UsersService = UsersService;
exports.UsersService = UsersService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], UsersService);
//# sourceMappingURL=users.service.js.map