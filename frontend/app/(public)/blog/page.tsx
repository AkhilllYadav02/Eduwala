"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Calendar } from "lucide-react";
import Link from "next/link";
import blogService, { type Blog } from "@/services/blog.service";
import Image from "next/image";
import { resolveImageUrl } from "@/utils/image";

export default function BlogListingPage() {
    const [blogs, setBlogs] = useState<Blog[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadBlogs();
    }, []);

    const loadBlogs = async () => {
        try {
            const data = await blogService.getPublishedBlogs();
            setBlogs(data);
        } catch (error) {
            console.error("Failed to load blogs:", error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-muted relative overflow-hidden">
            {/* Background Accents */}
            <div className="absolute top-0 left-0 w-[500px] h-[500px] bg-[rgba(0,208,132,0.05)] rounded-full blur-[120px] -z-10" />
            <div className="absolute bottom-0 right-0 w-[600px] h-[600px] bg-[rgba(70,53,177,0.05)] rounded-full blur-[120px] -z-10" />

            <div className="container py-24 px-4 md:px-6 relative">
                <div className="text-center space-y-6 mb-20">
                    <div className="inline-block px-4 py-1.5 rounded-sm bg-[rgba(0,208,132,0.1)] text-accent text-[10px] font-bold uppercase tracking-widest border border-[rgba(0,208,132,0.2)]">
                        Education & News
                    </div>
                    <h1 className="text-3xl md:text-5xl font-black tracking-tight text-primary">
                        Latest <span className="text-accent">Insights</span>
                    </h1>
                    <p className="text-muted-foreground text-sm md:text-base max-w-2xl mx-auto leading-relaxed">
                        Expert perspectives on career growth, exam strategies, and the future of AI-driven education.
                    </p>
                </div>

                {loading ? (
                    <div className="text-center py-20 text-gray-500">Loading blogs...</div>
                ) : blogs.length === 0 ? (
                    <div className="text-center py-20 text-gray-500">No blog posts yet. Check back soon!</div>
                ) : (
                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-10">
                        {blogs.map((post) => (
                            <Link href={`/blog/${post.slug}`} key={post.id} className="block group">
                                <Card className="overflow-hidden border-none shadow-[0_10px_30px_-15px_rgba(0,0,0,0.08)] hover:shadow-[0_25px_50px_-12px_rgba(0,0,0,0.12)] transition-all duration-500 rounded-sm bg-white flex flex-col h-full">
                                    <div className="aspect-[16/10] relative overflow-hidden">
                                        {/* Category Badge */}
                                        <div className="absolute top-5 left-5 z-10">
                                            <span className="bg-[rgba(255,255,255,0.9)] backdrop-blur px-4 py-1.5 rounded-sm text-[10px] font-black text-accent uppercase tracking-widest shadow-sm">
                                                {post.category}
                                            </span>
                                        </div>

                                        {/* Image or Gradient */}
                                        {post.thumbnail ? (
                                            <Image
                                                src={resolveImageUrl(post.thumbnail)}
                                                alt={post.title}
                                                width={400}
                                                height={250}
                                                className="absolute inset-0 w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                                            />
                                        ) : (
                                            <div className="absolute inset-0 bg-gradient-to-br from-primary to-slate-900 group-hover:scale-110 transition-transform duration-700 flex items-center justify-center opacity-90">
                                                <div className="w-full h-full flex items-center justify-center text-[rgba(255,255,255,0.1)] font-black text-4xl italic tracking-tighter opacity-20 group-hover:opacity-40 transition-opacity">
                                                    EDUWALA BLOG
                                                </div>
                                            </div>
                                        )}
                                    </div>

                                    <CardContent className="p-8 flex-1">
                                        <div className="flex items-center gap-4 text-xs font-bold text-gray-400 mb-4">
                                            <div className="flex items-center gap-2">
                                                <div className="h-2 w-2 rounded-full bg-accent" />
                                                {post.author}
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <Calendar className="h-3 w-3 text-accent" />
                                                {new Date(post.createdAt).toLocaleDateString('en-US', {
                                                    month: 'short',
                                                    day: 'numeric',
                                                    year: 'numeric'
                                                })}
                                            </div>
                                        </div>
                                        <h3 className="text-xl font-black text-primary leading-tight mb-4 group-hover:text-accent transition-colors">
                                            {post.title}
                                        </h3>
                                        <p className="text-sm text-gray-500 font-medium leading-relaxed line-clamp-3">
                                            {post.excerpt}
                                        </p>
                                    </CardContent>

                                    <CardFooter className="p-8 pt-0 mt-auto">
                                        <div className="w-full">
                                            <Button variant="ghost" className="w-full p-0 h-auto justify-start font-black text-primary group-hover:text-accent flex items-center gap-2 text-sm uppercase tracking-widest bg-transparent hover:bg-transparent">
                                                Read Analysis <span className="p-1.5 rounded-sm bg-[rgba(0,208,132,0.1)] text-accent group-hover:translate-x-2 transition-transform duration-300">&rarr;</span>
                                            </Button>
                                        </div>
                                    </CardFooter>
                                </Card>
                            </Link>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
