export declare class CreateBlogDto {
    title: string;
    slug?: string;
    excerpt: string;
    content: string;
    category: string;
    author?: string;
    images?: string[];
    thumbnail?: string;
    published?: boolean;
}
