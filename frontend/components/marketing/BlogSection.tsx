"use client";

import { Button } from "@/components/ui/button";
import { Calendar, Clock, User, Loader2, ArrowRight, FileText, BookOpen, RefreshCw, Users, Bookmark } from "lucide-react";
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
    excerpt?: string;
    readTime?: number;
}

export function BlogSection({ initialBlogs }: { initialBlogs?: BlogPost[] }) {
    const [blogs, setBlogs] = useState<BlogPost[]>(initialBlogs || []);
    const [isLoading, setIsLoading] = useState(!initialBlogs);

    useEffect(() => {
        if (initialBlogs && initialBlogs.length > 0) return;
        const fetchBlogs = async () => {
            try {
                const data = await publicService.getBlogs(5);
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
                <Loader2 className="w-8 h-8 animate-spin text-indigo-600" />
            </div>
        );
    }

    if (blogs.length === 0) return null;

    const [featured, ...rest] = blogs;
    const sidePosts = rest.slice(0, 4);

    const formatDate = (dateStr: string) =>
        new Date(dateStr).toLocaleDateString("en-GB", {
            day: "numeric",
            month: "short",
            year: "numeric",
        });

    return (
        <section className="py-16 bg-gray-50 overflow-hidden">
            <div className="container">
                {/* Header Row */}
                <div className="flex flex-col md:flex-row md:items-start justify-between mb-10 gap-6">
                    <div>
                        {/* Badge */}
                        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-md bg-indigo-50 border border-indigo-100 text-indigo-600 text-[10px] font-normal uppercase tracking-widest mb-4">
                            <FileText className="w-3 h-3" />
                            Insights &amp; Knowledge
                        </div>
                        <h2 className="text-4xl md:text-5xl font-normal text-gray-900 tracking-tight leading-tight mb-3">
                            Latest from{" "}
                            <span className="text-indigo-600">EduWala</span>
                        </h2>
                        <p className="text-gray-500 text-base leading-relaxed max-w-md">
                            Stay ahead with expert articles on career guidance, technical skills,
                            and educational trends.
                        </p>
                    </div>
                    <div className="md:mt-2 flex-shrink-0">
                        <Link href="/blog">
                            <Button
                                variant="outline"
                                className="rounded-lg px-6 h-12 border border-indigo-300 text-indigo-600 font-semibold text-sm hover:bg-indigo-600 hover:text-white hover:border-indigo-600 transition-all"
                            >
                                Explore All Posts
                                <ArrowRight className="ml-2 w-4 h-4" />
                            </Button>
                        </Link>
                    </div>
                </div>

                {/* Main Grid: Featured Left + List Right */}
                <div className="grid grid-cols-1 lg:grid-cols-[1fr_1fr] gap-5 mb-5">
                    {/* Featured Post */}
                    <div className="bg-white rounded-xl overflow-hidden shadow-sm border border-gray-100 flex flex-col">
                        <div className="relative aspect-[16/10] overflow-hidden bg-gray-100">
                            <Image
                                src={resolveImageUrl(featured.thumbnail)}
                                alt={featured.title}
                                fill
                                className="object-cover"
                                unoptimized={featured.thumbnail?.endsWith(".svg")}
                            />
                            {/* FEATURED badge */}
                            <div className="absolute top-4 left-4 bg-indigo-600 text-white px-3 py-1 rounded-md text-[10px] font-normal uppercase tracking-wider">
                                FEATURED
                            </div>
                        </div>
                        <div className="p-6 flex flex-col flex-1">
                            <p className="text-indigo-600 text-xs font-normal uppercase tracking-widest mb-2">
                                {featured.category || "General"}
                            </p>
                            <h3 className="text-2xl font-normal text-gray-900 leading-tight mb-3">
                                {featured.title}
                            </h3>
                            {featured.excerpt && (
                                <p className="text-gray-500 text-sm leading-relaxed mb-4 line-clamp-2">
                                    {featured.excerpt}
                                </p>
                            )}
                            {/* Meta */}
                            <div className="flex items-center gap-4 text-xs text-gray-400 mb-6 mt-auto">
                                <span className="flex items-center gap-1.5">
                                    <Clock className="w-3.5 h-3.5" />
                                    {featured.readTime ?? 5} min read
                                </span>
                                <span className="text-gray-200">|</span>
                                <span className="flex items-center gap-1.5">
                                    <Calendar className="w-3.5 h-3.5" />
                                    {formatDate(featured.createdAt)}
                                </span>
                                <span className="text-gray-200">|</span>
                                <span className="flex items-center gap-1.5">
                                    <User className="w-3.5 h-3.5" />
                                    By {featured.author || "Admin"}
                                </span>
                            </div>
                            <Link href={`/blog/${featured.slug}`}>
                                <Button className="rounded-lg h-10 px-6 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm w-fit">
                                    Read Article
                                    <ArrowRight className="ml-2 w-4 h-4" />
                                </Button>
                            </Link>
                        </div>
                    </div>

                    {/* Side Post List */}
                    <div className="bg-white rounded-xl shadow-sm border border-gray-100 divide-y divide-gray-100 flex flex-col justify-between">
                        {sidePosts.map((post) => (
                            <Link
                                key={post.id}
                                href={`/blog/${post.slug}`}
                                className="flex items-center gap-4 p-5 hover:bg-gray-50 transition-colors group"
                            >
                                {/* Thumbnail */}
                                <div className="relative w-20 h-16 flex-shrink-0 rounded-xl overflow-hidden bg-gray-100">
                                    <Image
                                        src={resolveImageUrl(post.thumbnail)}
                                        alt={post.title}
                                        fill
                                        className="object-cover"
                                        unoptimized={post.thumbnail?.endsWith(".svg")}
                                    />
                                </div>
                                {/* Content */}
                                <div className="flex-1 min-w-0">
                                    <p className="text-indigo-600 text-[10px] font-normal uppercase tracking-widest mb-1">
                                        {post.category || "General"}
                                    </p>
                                    <h4 className="text-sm font-normal text-gray-900 leading-snug line-clamp-2 group-hover:text-indigo-600 transition-colors mb-2">
                                        {post.title}
                                    </h4>
                                    <div className="flex items-center gap-3 text-[11px] text-gray-400">
                                        <span className="flex items-center gap-1">
                                            <Clock className="w-3 h-3" />
                                            {post.readTime ?? 4} min read
                                        </span>
                                        <span className="text-gray-200">|</span>
                                        <span className="flex items-center gap-1">
                                            <Calendar className="w-3 h-3" />
                                            {formatDate(post.createdAt)}
                                        </span>
                                    </div>
                                </div>
                                {/* Chevron */}
                                <ArrowRight className="w-4 h-4 text-gray-300 flex-shrink-0 group-hover:text-indigo-500 transition-colors" />
                            </Link>
                        ))}
                    </div>
                </div>

                {/* Bottom Stats Bar */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {[
                        { icon: BookOpen, color: "text-indigo-500 bg-indigo-50", label: "5+ Articles", sub: "In-depth guides and insights" },
                        { icon: RefreshCw, color: "text-green-500 bg-green-50", label: "Updated Weekly", sub: "Fresh content every week" },
                        { icon: Users, color: "text-orange-500 bg-orange-50", label: "Expert Contributors", sub: "Industry experts & mentors" },
                        { icon: Bookmark, color: "text-purple-500 bg-purple-50", label: "Save & Bookmark", sub: "Bookmark your favorite reads" },
                    ].map(({ icon: Icon, color, label, sub }) => (
                        <div key={label} className="bg-white rounded-xl px-5 py-4 flex items-center gap-4 border border-gray-100 shadow-sm">
                            <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${color}`}>
                                <Icon className="w-5 h-5" />
                            </div>
                            <div>
                                <p className="text-sm font-normal text-gray-800">{label}</p>
                                <p className="text-xs text-gray-400">{sub}</p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}
