import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { CreateContactDto } from './dto/create-contact.dto';

@Injectable()
export class ContactService {
    constructor(private prisma: PrismaService) { }

    async create(createContactDto: CreateContactDto) {
        return this.prisma.contactMessage.create({
            data: createContactDto,
        });
    }

    async findAll(page = 1, limit = 10, status?: string) {
        const skip = (page - 1) * limit;
        const where = status ? { status } : {};

        const [items, total] = await Promise.all([
            this.prisma.contactMessage.findMany({
                where,
                skip,
                take: limit,
                orderBy: { createdAt: 'desc' },
            }),
            this.prisma.contactMessage.count({ where }),
        ]);

        return {
            items,
            meta: {
                total,
                page,
                lastPage: Math.ceil(total / limit),
            },
        };
    }

    async findOne(id: string) {
        const message = await this.prisma.contactMessage.findUnique({
            where: { id },
        });
        if (!message) throw new NotFoundException('Message not found');
        return message;
    }

    async updateStatus(id: string, status: string) {
        return this.prisma.contactMessage.update({
            where: { id },
            data: { status },
        });
    }

    async remove(id: string) {
        return this.prisma.contactMessage.delete({
            where: { id },
        });
    }
}
