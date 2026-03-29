import api from '../lib/api';

interface Blog {
    id: string;
    title: string;
    slug: string;
    excerpt: string;
    content: string;
    category: string;
    author: string;
    images: string[];
    thumbnail?: string;
    published: boolean;
    seoTitle?: string;
    seoDescription?: string;
    createdAt: string;
    updatedAt: string;
}

interface CreateBlogData {
    title: string;
    excerpt: string;
    content: string;
    category: string;
    author?: string;
    images?: string[];
    thumbnail?: string;
    published?: boolean;
    seoTitle?: string;
    seoDescription?: string;
}

const blogService = {
    // Public endpoints
    getPublishedBlogs: async (): Promise<Blog[]> => {
        const response = await api.get('/blog');
        return response.data;
    },

    getBlogBySlug: async (slug: string): Promise<Blog> => {
        const response = await api.get(`/blog/slug/${slug}`);
        return response.data;
    },

    getBlogsByCategory: async (category: string): Promise<Blog[]> => {
        const response = await api.get(`/blog/category/${category}`);
        return response.data;
    },

    // Admin endpoints
    getAllBlogs: async (): Promise<Blog[]> => {
        const response = await api.get('/blog/admin/all');
        return response.data;
    },

    getBlogById: async (id: string): Promise<Blog> => {
        const response = await api.get(`/blog/${id}`);
        return response.data;
    },

    createBlog: async (data: CreateBlogData): Promise<Blog> => {
        const response = await api.post('/blog', data);
        return response.data;
    },

    updateBlog: async (id: string, data: Partial<CreateBlogData>): Promise<Blog> => {
        const response = await api.patch(`/blog/${id}`, data);
        return response.data;
    },

    deleteBlog: async (id: string): Promise<void> => {
        await api.delete(`/blog/${id}`);
    },

    togglePublish: async (id: string): Promise<Blog> => {
        const response = await api.patch(`/blog/${id}/toggle-publish`);
        return response.data;
    }
};

export default blogService;
export type { Blog, CreateBlogData };
