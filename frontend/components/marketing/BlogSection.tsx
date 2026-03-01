"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Calendar, User, Loader2 } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import publicService from "@/services/public.service";
import { resolveImageUrl } from "@/utils/image";

interface BlogPost {
    id: string;
    title: string;
    category: string;
    createdAt: string;
    author: string;
    thumbnail?: string;
    slug: string;
}

export function BlogSection() {
    const [blogs, setBlogs] = useState<BlogPost[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchBlogs = async () => {
            try {
                const data = await publicService.getBlogs(3);
                setBlogs(data);
            } catch (error) {
                console.error("Failed to fetch blogs", error);
            } finally {
                setIsLoading(false);
            }
        };
        fetchBlogs();
    }, []);

    if (isLoading) {
        return (
            <div className="py-12 flex items-center justify-center">
                <Loader2 className="w-8 h-8 animate-spin text-accent" />
            </div>
        );
    }

    if (blogs.length === 0) {
        return null; // Or show "Coming Soon"
    }

    return (
        <section className="py-12 bg-white overflow-hidden">
            <div className="container">
                <div className="text-center mb-8">
                    <div className="inline-block px-3 py-1 rounded-sm bg-accent/10 text-accent text-[10px] font-bold uppercase tracking-widest mb-3 border border-accent/20">
                        Stay Informed
                    </div>
                    <h2 className="text-xl md:text-2xl font-bold text-primary tracking-tight">Latest Articles & News</h2>
                </div>

                <div className="grid md:grid-cols-3 gap-6">
                    {blogs.map((post) => (
                        <Card key={post.id} className="overflow-hidden border border-gray-100 shadow-sm hover:shadow-xl transition-all duration-500 group rounded-sm bg-white">
                            <div className="aspect-[16/10] bg-gray-100 relative overflow-hidden">
                                <Image
                                    src={resolveImageUrl(post.thumbnail)}
                                    alt={post.title}
                                    fill
                                    className="object-cover group-hover:scale-105 transition-transform duration-700"
                                    unoptimized={post.thumbnail?.endsWith('.svg') || post.thumbnail?.startsWith('/uploads/')}
                                />
                                <div className="absolute top-3 left-3 bg-accent text-white px-2 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider shadow-sm">
                                    {post.category || "General"}
                                </div>
                            </div>
                            <CardContent className="p-5">
                                <div className="flex items-center gap-4 text-[10px] font-bold text-gray-400 mb-3 uppercase tracking-wider">
                                    <div className="flex items-center gap-1.5 text-accent">
                                        <User className="h-3 w-3" />
                                        {post.author || "Admin"}
                                    </div>
                                    <div className="flex items-center gap-1.5">
                                        <Calendar className="h-3 w-3 text-primary" />
                                        {new Date(post.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                                    </div>
                                </div>
                                <Link href={`/blog/${post.slug}`}>
                                    <h3 className="text-base font-bold text-primary leading-tight mb-3 group-hover:text-accent transition-colors cursor-pointer line-clamp-2 min-h-[3.5rem]">
                                        {post.title}
                                    </h3>
                                </Link>
                                <Link href={`/blog/${post.slug}`}>
                                    <Button variant="link" className="p-0 h-auto font-bold text-accent hover:text-accent/80 text-xs uppercase tracking-wider">
                                        Read More &rarr;
                                    </Button>
                                </Link>
                            </CardContent>
                        </Card>
                    ))}
                </div>

                <div className="mt-12 text-center">
                    <Link href="/blog">
                        <Button variant="outline" className="rounded-sm px-8 border-2 border-primary text-primary font-bold hover:bg-primary hover:text-white transition-all text-xs uppercase tracking-widest">
                            View All Articles
                        </Button>
                    </Link>
                </div>
            </div>
        </section>
    );
}