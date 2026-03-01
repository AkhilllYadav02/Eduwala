import { PrismaService } from '../prisma.service';
import { CreateContactDto } from './dto/create-contact.dto';
export declare class ContactService {
    private prisma;
    constructor(prisma: PrismaService);
    create(createContactDto: CreateContactDto): Promise<{
        id: string;
        updatedAt: Date;
        name: string;
        message: string;
        status: string;
        createdAt: Date;
        email: string;
        subject: string | null;
    }>;
    findAll(page?: number, limit?: number, status?: string): Promise<{
        items: {
            id: string;
            updatedAt: Date;
            name: string;
            message: string;
            status: string;
            createdAt: Date;
            email: string;
            subject: string | null;
        }[];
        meta: {
            total: number;
            page: number;
            lastPage: number;
        };
    }>;
    findOne(id: string): Promise<{
        id: string;
        updatedAt: Date;
        name: string;
        message: string;
        status: string;
        createdAt: Date;
        email: string;
        subject: string | null;
    }>;
    updateStatus(id: string, status: string): Promise<{
        id: string;
        updatedAt: Date;
        name: string;
        message: string;
        status: string;
        createdAt: Date;
        email: string;
        subject: string | null;
    }>;
    remove(id: string): Promise<{
        id: string;
        updatedAt: Date;
        name: string;
        message: string;
        status: string;
        createdAt: Date;
        email: string;
        subject: string | null;
    }>;
}
