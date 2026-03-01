import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { CreateBlogDto } from './dto/create-blog.dto';
import { UpdateBlogDto } from './dto/update-blog.dto';

@Injectable()
export class BlogService {
  constructor(private prisma: PrismaService) {}

  // Helper function to generate slug from title
  private generateSlug(title: string): string {
    return title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
  }

  // Create a new blog post
  async create(createBlogDto: CreateBlogDto) {
    const slug = createBlogDto.slug || this.generateSlug(createBlogDto.title);

    return this.prisma.blog.create({
      data: {
        ...createBlogDto,
        slug,
      },
    });
  }

  // Get all published blogs (public)
  async findAllPublished() {
    return this.prisma.blog.findMany({
      where: { published: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  // Get all blogs including drafts (admin)
  async findAll() {
    return this.prisma.blog.findMany({
      orderBy: { createdAt: 'desc' },
    });
  }

  // Get single blog by slug (public)
  async findBySlug(slug: string) {
    return this.prisma.blog.findUnique({
      where: { slug },
    });
  }

  // Get single blog by ID (admin)
  async findOne(id: string) {
    return this.prisma.blog.findUnique({
      where: { id },
    });
  }

  // Update blog
  async update(id: string, updateBlogDto: UpdateBlogDto) {
    // If updating title and no slug provided, regenerate slug
    if (updateBlogDto.title && !updateBlogDto.slug) {
      updateBlogDto.slug = this.generateSlug(updateBlogDto.title);
    }

    return this.prisma.blog.update({
      where: { id },
      data: updateBlogDto,
    });
  }

  // Delete blog
  async remove(id: string) {
    return this.prisma.blog.delete({
      where: { id },
    });
  }

  // Toggle publish status
  async togglePublish(id: string) {
    const blog = await this.prisma.blog.findUnique({ where: { id } });
    if (!blog) {
      throw new Error('Blog not found');
    }
    return this.prisma.blog.update({
      where: { id },
      data: { published: !blog.published },
    });
  }

  // Get blogs by category
  async findByCategory(category: string) {
    return this.prisma.blog.findMany({
      where: { category, published: true },
      orderBy: { createdAt: 'desc' },
    });
  }
}
