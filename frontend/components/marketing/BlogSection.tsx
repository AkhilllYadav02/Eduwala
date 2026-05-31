"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Calendar, User, Loader2, ArrowRight, FileText } from "lucide-react";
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

export function BlogSection({ initialBlogs }: { initialBlogs?: BlogPost[] }) {
    const [blogs, setBlogs] = useState<BlogPost[]>(initialBlogs || []);
    const [isLoading, setIsLoading] = useState(!initialBlogs);

    useEffect(() => {
        if (initialBlogs && initialBlogs.length > 0) return;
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
        <section className="py-24 bg-gray-50/50 overflow-hidden relative">
            <div className="absolute top-0 left-0 w-full h-full bg-[url('/assets/grid-light.svg')] opacity-5 -z-10" />
            <div className="container relative">
                <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-6">
                    <div className="max-w-2xl">
                        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 text-primary text-[10px] font-black uppercase tracking-[0.2em] mb-6 border border-primary/20 backdrop-blur-sm">
                            <FileText className="w-3.5 h-3.5" />
                            Insights & Knowledge
                        </div>
                        <h2 className="text-4xl md:text-5xl font-black text-primary tracking-tight leading-tight mb-4">
                            Latest from <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-blue-600">EduWala</span>
                        </h2>
                        <p className="text-gray-500 font-medium text-lg leading-relaxed">
                            Stay ahead with expert articles on career guidance, technical skills, and educational trends.
                        </p>
                    </div>
                    <Link href="/blog">
                        <Button variant="outline" className="group rounded-2xl px-10 h-14 border-2 border-primary/20 text-primary font-black hover:bg-primary hover:text-white hover:border-primary transition-all duration-300 text-sm uppercase tracking-wider shadow-sm">
                            Explore All Posts
                            <ArrowRight className="ml-2 w-4 h-4 transition-transform group-hover:translate-x-1" />
                        </Button>
                    </Link>
                </div>

                <div className="grid md:grid-cols-3 gap-10">
                    {blogs.map((post) => (
                        <Card key={post.id} className="overflow-hidden border-none shadow-[0_4px_20px_-10px_rgba(0,0,0,0.1)] hover:shadow-[0_20px_40px_-15px_rgba(0,0,0,0.15)] transition-all duration-700 group rounded-3xl bg-white flex flex-col h-full active:scale-[0.98]">
                            <div className="aspect-[16/10] bg-gray-100 relative overflow-hidden">
                                <Image
                                    src={resolveImageUrl(post.thumbnail)}
                                    alt={post.title}
                                    fill
                                    className="object-cover group-hover:scale-110 transition-transform duration-1000"
                                    unoptimized={post.thumbnail?.endsWith('.svg')}
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                                <div className="absolute top-4 left-4 bg-white/95 backdrop-blur-md text-primary px-3 py-1 rounded-xl text-[10px] font-black uppercase tracking-widest shadow-lg border border-white/20">
                                    {post.category || "General"}
                                </div>
                            </div>
                            <CardContent className="p-8 flex-1 flex flex-col">
                                <div className="flex items-center gap-6 text-[11px] font-black text-gray-400 mb-6 uppercase tracking-wider">
                                    <div className="flex items-center gap-2 text-primary/80">
                                        <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center">
                                            <User className="h-3 w-3" />
                                        </div>
                                        {post.author || "Admin"}
                                    </div>
                                    <div className="flex items-center gap-1.5 border-l pl-6">
                                        <Calendar className="h-3.5 w-3.5 text-blue-500" />
                                        {new Date(post.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                                    </div>
                                </div>
                                <Link href={`/blog/${post.slug}`}>
                                    <h3 className="text-xl font-black text-primary leading-tight mb-4 group-hover:text-blue-600 transition-all cursor-pointer line-clamp-2 min-h-[3.5rem] decoration-blue-600/30 group-hover:underline decoration-2 underline-offset-4">
                                        {post.title}
                                    </h3>
                                </Link>
                                <div className="mt-auto pt-6 border-t border-gray-50">
                                    <Link href={`/blog/${post.slug}`} className="inline-flex items-center gap-2 text-primary font-black text-xs uppercase tracking-widest group/link transition-all hover:gap-3">
                                        Read Analysis
                                        <div className="w-6 h-6 rounded-full bg-gray-100 flex items-center justify-center group-hover/link:bg-primary group-hover/link:text-white transition-all">
                                            <ArrowRight className="w-3.5 h-3.5" />
                                        </div>
                                    </Link>
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            </div>
        </section>
    );
}