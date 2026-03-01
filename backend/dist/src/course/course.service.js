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
exports.CourseService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma.service");
let CourseService = class CourseService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    create(createCourseDto) {
        return this.prisma.course.create({
            data: createCourseDto,
        });
    }
    findAll(publishedOnly = false, isFeatured = false) {
        const where = {};
        if (publishedOnly)
            where.published = true;
        if (isFeatured)
            where.isFeatured = true;
        return this.prisma.course.findMany({
            where,
            include: { _count: { select: { enrollments: true } } },
        });
    }
    findOne(id) {
        return this.prisma.course.findUnique({
            where: { id },
            include: {
                modules: { include: { videos: true } },
                _count: { select: { enrollments: true } },
            },
        });
    }
    update(id, updateCourseDto) {
        return this.prisma.course.update({
            where: { id },
            data: updateCourseDto,
        });
    }
    remove(id) {
        return this.prisma.course.delete({
            where: { id },
        });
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
            const completedCount = course.progress.filter((p) => p.completedAt || p.progressPercent >= 90).length;
            const dropoutCount = course.progress.filter((p) => p.progressPercent < 10 && p.lastActivity < thirtyDaysAgo).length;
            const averageProgress = course.progress.length > 0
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
                completionRate: totalEnrollments > 0
                    ? Math.round((completedCount / totalEnrollments) * 100)
                    : 0,
                dropoutRate: totalEnrollments > 0
                    ? Math.round((dropoutCount / totalEnrollments) * 100)
                    : 0,
                averageProgress: Math.round(averageProgress),
                createdAt: course.createdAt,
            };
        });
    }
    async getVideoEngagement() {
        const videos = await this.prisma.video.findMany({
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
            const completed = video.progress.filter((p) => p.completedAt || p.progressPercent >= 90).length;
            const avgProgress = views > 0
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
        const moduleMap = {};
        for (const v of videoStats) {
            if (!v.moduleId)
                continue;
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
            averageProgress: m.totalVideos > 0 ? Math.round(m.avgProgressSum / m.totalVideos) : 0,
            completionCount: m.completed,
        }));
        return {
            topVideos,
            moduleProgress,
        };
    }
};
exports.CourseService = CourseService;
exports.CourseService = CourseService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], CourseService);
//# sourceMappingURL=course.service.js.map