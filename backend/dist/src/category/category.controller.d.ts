import { CategoryService } from './category.service';
import { CreateCategoryDto, UpdateCategoryDto } from './category.dto';
export declare class CategoryController {
    private readonly categoryService;
    constructor(categoryService: CategoryService);
    findAll(): Promise<({
        _count: {
            courses: number;
        };
    } & {
        id: string;
        updatedAt: Date;
        name: string;
        createdAt: Date;
        description: string | null;
    })[]>;
    findOne(id: string): Promise<{
        courses: {
            category: string;
            id: string;
            updatedAt: Date;
            createdAt: Date;
            title: string;
            description: string;
            price: number;
            categoryId: string | null;
            thumbnail: string | null;
            instructor: string;
            published: boolean;
            isFeatured: boolean;
        }[];
    } & {
        id: string;
        updatedAt: Date;
        name: string;
        createdAt: Date;
        description: string | null;
    }>;
    create(dto: CreateCategoryDto): Promise<{
        id: string;
        updatedAt: Date;
        name: string;
        createdAt: Date;
        description: string | null;
    }>;
    update(id: string, dto: UpdateCategoryDto): Promise<{
        id: string;
        updatedAt: Date;
        name: string;
        createdAt: Date;
        description: string | null;
    }>;
    remove(id: string): Promise<{
        id: string;
        updatedAt: Date;
        name: string;
        createdAt: Date;
        description: string | null;
    }>;
}
