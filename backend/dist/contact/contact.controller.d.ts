import { ContactService } from './contact.service';
import { CreateContactDto } from './dto/create-contact.dto';
export declare class ContactController {
    private readonly contactService;
    constructor(contactService: ContactService);
    create(createContactDto: CreateContactDto): Promise<{
        name: string;
        id: string;
        email: string;
        createdAt: Date;
        updatedAt: Date;
        message: string;
        status: string;
        subject: string | null;
    }>;
    findAll(page?: string, limit?: string, status?: string): Promise<{
        items: {
            name: string;
            id: string;
            email: string;
            createdAt: Date;
            updatedAt: Date;
            message: string;
            status: string;
            subject: string | null;
        }[];
        meta: {
            total: number;
            page: number;
            lastPage: number;
        };
    }>;
    findOne(id: string): Promise<{
        name: string;
        id: string;
        email: string;
        createdAt: Date;
        updatedAt: Date;
        message: string;
        status: string;
        subject: string | null;
    }>;
    updateStatus(id: string, status: string): Promise<{
        name: string;
        id: string;
        email: string;
        createdAt: Date;
        updatedAt: Date;
        message: string;
        status: string;
        subject: string | null;
    }>;
    remove(id: string): Promise<{
        name: string;
        id: string;
        email: string;
        createdAt: Date;
        updatedAt: Date;
        message: string;
        status: string;
        subject: string | null;
    }>;
}
