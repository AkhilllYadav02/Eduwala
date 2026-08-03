import blogService, { type Blog } from "@/services/blog.service";
import BlogDetailClient from "./BlogDetailClient";
import { Metadata } from "next";
import { resolveImageUrl } from "@/utils/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";

interface Props {
    params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const { slug } = await params;
    try {
        const blog = await blogService.getBlogBySlug(slug);
        if (!blog) throw new Error("Blog not found");
        
        return {
            title: blog.seoTitle || `${blog.title} | EduWala Blog`,
            description: blog.seoDescription || blog.excerpt || "Read the latest insights and education news on EduWala.",
            openGraph: {
                title: blog.seoTitle || blog.title,
                description: blog.seoDescription || blog.excerpt,
                type: 'article',
                publishedTime: blog.createdAt,
                authors: [blog.author],
                images: blog.thumbnail ? [resolveImageUrl(blog.thumbnail)] : [],
            },
            twitter: {
                card: 'summary_large_image',
                title: blog.seoTitle || blog.title,
                description: blog.seoDescription || blog.excerpt,
                images: blog.thumbnail ? [resolveImageUrl(blog.thumbnail)] : [],
            }
        };
    } catch (error) {
        return {
            title: "Blog Post | EduWala",
            description: "Read the latest insights and education news on EduWala.",
        };
    }
}

export default async function BlogDetailPage({ params }: Props) {
    const { slug } = await params;
    try {
        const blog = await blogService.getBlogBySlug(slug);
        
        if (!blog) {
            return (
                <div className="min-h-screen bg-muted flex items-center justify-center">
                    <div className="text-center">
                        <h1 className="text-4xl font-normal text-primary mb-4">Post Not Found</h1>
                        <p className="text-gray-500 mb-8">We couldn't find the article you're looking for.</p>
                        <Link href="/blog">
                            <Button>Back to all posts</Button>
                        </Link>
                    </div>
                </div>
            );
        }

        // Load related blogs from same category
        let relatedBlogs: Blog[] = [];
        try {
            const related = await blogService.getBlogsByCategory(blog.category);
            relatedBlogs = related.filter(b => b.id !== blog.id).slice(0, 2);
        } catch (e) {
            console.error("Failed to load related blogs", e);
        }

        return <BlogDetailClient blog={blog} relatedBlogs={relatedBlogs} />;
    } catch (error) {
        console.error("Error in BlogDetailPage:", error);
        return (
            <div className="min-h-screen bg-muted flex items-center justify-center">
                <div className="text-center">
                    <h1 className="text-4xl font-normal text-primary mb-4">Post Not Found</h1>
                    <p className="text-gray-500">There was an error loading this post. Please try again later.</p>
                </div>
            </div>
        );
    }
}
