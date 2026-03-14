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
exports.BlogService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma.service");
let BlogService = class BlogService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    generateSlug(title) {
        return title
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/^-+|-+$/g, '');
    }
    async create(createBlogDto) {
        const slug = createBlogDto.slug || this.generateSlug(createBlogDto.title);
        return this.prisma.blog.create({
            data: {
                ...createBlogDto,
                slug,
            },
        });
    }
    async findAllPublished() {
        return this.prisma.blog.findMany({
            where: { published: true },
            orderBy: { createdAt: 'desc' },
        });
    }
    async findAll() {
        return this.prisma.blog.findMany({
            orderBy: { createdAt: 'desc' },
        });
    }
    async findBySlug(slug) {
        return this.prisma.blog.findUnique({
            where: { slug },
        });
    }
    async findOne(id) {
        return this.prisma.blog.findUnique({
            where: { id },
        });
    }
    async update(id, updateBlogDto) {
        if (updateBlogDto.title && !updateBlogDto.slug) {
            updateBlogDto.slug = this.generateSlug(updateBlogDto.title);
        }
        return this.prisma.blog.update({
            where: { id },
            data: updateBlogDto,
        });
    }
    async remove(id) {
        return this.prisma.blog.delete({
            where: { id },
        });
    }
    async togglePublish(id) {
        const blog = await this.prisma.blog.findUnique({ where: { id } });
        if (!blog) {
            throw new Error('Blog not found');
        }
        return this.prisma.blog.update({
            where: { id },
            data: { published: !blog.published },
        });
    }
    async findByCategory(category) {
        return this.prisma.blog.findMany({
            where: { category, published: true },
            orderBy: { createdAt: 'desc' },
        });
    }
};
exports.BlogService = BlogService;
exports.BlogService = BlogService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], BlogService);
//# sourceMappingURL=blog.service.js.map