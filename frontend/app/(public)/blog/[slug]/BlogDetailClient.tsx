"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Calendar, User, ArrowLeft, Share2 } from "lucide-react";
import Link from "next/link";
import { type Blog } from "@/services/blog.service";
import Image from "next/image";
import { resolveImageUrl } from "@/utils/image";

interface BlogDetailClientProps {
    blog: Blog;
    relatedBlogs: Blog[];
}

export default function BlogDetailClient({ blog, relatedBlogs }: BlogDetailClientProps) {
    const renderContent = (content: string) => {
        return content.split('\n').map((paragraph, index) => {
            // Handle headings
            if (paragraph.startsWith('# ')) {
                return <h1 key={index} className="text-3xl font-black text-primary mt-8 mb-4">{paragraph.substring(2)}</h1>;
            }
            if (paragraph.startsWith('## ')) {
                return <h2 key={index} className="text-2xl font-black text-primary mt-8 mb-4">{paragraph.substring(3)}</h2>;
            }
            if (paragraph.startsWith('### ')) {
                return <h3 key={index} className="text-xl font-bold text-primary mt-6 mb-3">{paragraph.substring(4)}</h3>;
            }

            // Handle lists
            if (paragraph.startsWith('- ')) {
                return <li key={index} className="text-gray-600 ml-4 mb-2">{paragraph.substring(2)}</li>;
            }
            if (/^\d+\./.test(paragraph)) {
                return <li key={index} className="text-gray-600 ml-4 mb-2">{paragraph.substring(paragraph.indexOf('.') + 2)}</li>;
            }

            // Handle bold text
            const boldRegex = /\*\*(.*?)\*\*/g;
            if (boldRegex.test(paragraph)) {
                const parts = paragraph.split(boldRegex);
                return (
                    <p key={index} className="text-gray-600 leading-relaxed mb-4">
                        {parts.map((part, i) =>
                            i % 2 === 0 ? part : <strong key={i} className="font-bold text-primary">{part}</strong>
                        )}
                    </p>
                );
            }

            // Regular paragraphs
            if (paragraph.trim()) {
                return <p key={index} className="text-gray-600 leading-relaxed mb-4">{paragraph}</p>;
            }

            return null;
        });
    };

    return (
        <div className="min-h-screen bg-muted relative overflow-hidden">
            {/* Background Accents */}
            <div className="absolute top-0 left-0 w-[500px] h-[500px] bg-[rgba(0,208,132,0.05)] rounded-full blur-[120px] -z-10" />
            <div className="absolute bottom-0 right-0 w-[600px] h-[600px] bg-[rgba(70,53,177,0.05)] rounded-full blur-[120px] -z-10" />

            <div className="container py-12 px-4 md:px-6 relative">
                {/* Back Button */}
                <Link href="/blog" className="inline-flex items-center gap-2 text-sm font-bold text-gray-500 hover:text-primary transition-colors mb-8">
                    <ArrowLeft className="h-4 w-4" />
                    Back to all posts
                </Link>

                {/* Article Header */}
                <div className="max-w-4xl mx-auto mb-12">
                    <div className="inline-block px-4 py-1.5 rounded-sm bg-[rgba(0,208,132,0.1)] text-accent text-[10px] font-bold uppercase tracking-widest border border-[rgba(0,208,132,0.2)] mb-6">
                        {blog.category}
                    </div>

                    <h1 className="text-3xl md:text-5xl font-black tracking-tight text-primary mb-6 leading-tight">
                        {blog.title}
                    </h1>

                    <div className="flex items-center gap-6 text-xs md:text-sm font-bold text-gray-400 mb-8">
                        <div className="flex items-center gap-2">
                            <User className="h-4 w-4 text-accent" />
                            {blog.author}
                        </div>
                        <div className="flex items-center gap-2">
                            <Calendar className="h-4 w-4 text-accent" />
                            {new Date(blog.createdAt).toLocaleDateString('en-US', {
                                month: 'long',
                                day: 'numeric',
                                year: 'numeric'
                            })}
                        </div>
                        <button className="flex items-center gap-2 hover:text-primary transition-colors ml-auto">
                            <Share2 className="h-4 w-4" />
                            Share
                        </button>
                    </div>

                    {/* Featured Image */}
                    <div className="aspect-[21/9] rounded-sm overflow-hidden mb-12 relative">
                        {blog.thumbnail ? (
                            <Image
                                src={resolveImageUrl(blog.thumbnail)}
                                alt={blog.title}
                                fill
                                className="object-cover"
                                priority
                            />
                        ) : (
                            <div className="w-full h-full bg-gradient-to-br from-primary to-slate-900 flex items-center justify-center">
                                <div className="text-[rgba(255,255,255,0.1)] font-black text-6xl italic tracking-tighter opacity-20">
                                    EDUWALA
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                {/* Article Content */}
                <Card className="max-w-4xl mx-auto border-none shadow-[0_10px_30px_-15px_rgba(0,0,0,0.08)] rounded-sm bg-white">
                    <CardContent className="p-8 md:p-12">
                        <div className="prose prose-lg max-w-none">
                            {renderContent(blog.content)}
                        </div>

                        {/* Additional Images */}
                        {blog.images && blog.images.length > 0 && (
                            <div className="mt-12 grid grid-cols-1 md:grid-cols-2 gap-4">
                                {blog.images.map((img, idx) => (
                                    <Image
                                        key={idx}
                                        src={resolveImageUrl(img)}
                                        alt={`${blog.title} - Image ${idx + 1}`}
                                        width={700}
                                        height={500}
                                        className="rounded-sm w-full h-auto object-cover"
                                    />
                                ))}
                            </div>
                        )}
                    </CardContent>
                </Card>

                {/* Related Posts */}
                {relatedBlogs.length > 0 && (
                    <div className="max-w-4xl mx-auto mt-20">
                        <h2 className="text-2xl font-black text-primary mb-8">Continue Reading</h2>
                        <div className="grid md:grid-cols-2 gap-6">
                            {relatedBlogs.map(relatedPost => (
                                <Link href={`/blog/${relatedPost.slug}`} key={relatedPost.id}>
                                    <Card className="border-none shadow-[0_10px_30px_-15px_rgba(0,0,0,0.08)] hover:shadow-[0_25px_50px_-12px_rgba(0,0,0,0.12)] transition-all duration-300 rounded-sm bg-white overflow-hidden group h-full flex flex-col">
                                        <div className="aspect-[16/9] relative">
                                            {relatedPost.thumbnail ? (
                                                <Image
                                                    src={resolveImageUrl(relatedPost.thumbnail)}
                                                    alt={relatedPost.title}
                                                    fill
                                                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                                                />
                                            ) : (
                                                <div className="w-full h-full bg-gradient-to-br from-primary to-slate-900 flex items-center justify-center">
                                                    <div className="text-[rgba(255,255,255,0.1)] font-black text-3xl italic tracking-tighter opacity-20">
                                                        EDUWALA
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                        <CardContent className="p-6 flex-1 flex flex-col">
                                            <div className="text-xs font-bold text-accent mb-2 uppercase tracking-widest">
                                                {relatedPost.category}
                                            </div>
                                            <h3 className="text-xl font-black text-primary group-hover:text-accent transition-colors mb-2">
                                                {relatedPost.title}
                                            </h3>
                                            <p className="text-sm text-gray-500 line-clamp-2 mt-auto">{relatedPost.excerpt}</p>
                                        </CardContent>
                                    </Card>
                                </Link>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
