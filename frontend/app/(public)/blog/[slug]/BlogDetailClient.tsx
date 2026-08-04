"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, BookOpen, Calendar, Clock, Loader2, Share2, Star, User } from "lucide-react";
import { type Blog } from "@/services/blog.service";
import publicService from "@/services/public.service";
import { resolveImageUrl } from "@/utils/image";
import { type ICourse } from "@/types/course";
import { Card, CardContent } from "@/components/ui/card";
import { BlogLeadForm } from "@/components/marketing/BlogLeadForm";

interface BlogDetailClientProps {
  blog: Blog;
  relatedBlogs: Blog[];
}

export default function BlogDetailClient({ blog, relatedBlogs }: BlogDetailClientProps) {
  const [courses, setCourses] = useState<ICourse[]>([]);
  const [coursesLoading, setCoursesLoading] = useState(true);

  useEffect(() => {
    const loadCourses = async () => {
      try {
        const data = await publicService.getAllCourses();
        const curated = Array.isArray(data)
          ? data
              .filter((course: any) => course.published && (course.isApproved ?? true) && course.title !== 'General Inquiry / Institutional Programs')
              .slice(0, 6)
              .map((course: any) => ({
                ...course,
                price: Number(course.price || 0),
                rating: course.rating || 4.5,
                duration: course.duration || "12h 30m",
                level: course.level || "Beginner",
              }))
          : [];

        setCourses(curated);
      } catch (error) {
        console.error("Failed to load courses for blog detail:", error);
      } finally {
        setCoursesLoading(false);
      }
    };

    loadCourses();
  }, []);

  const curatedCourses = useMemo(() => courses, [courses]);

  const renderContent = (content: string) => {
    return content.split("\n").map((paragraph, index) => {
      if (paragraph.startsWith("# ")) {
        return (
          <h1 key={index} className="mb-6 mt-12 text-3xl font-bold tracking-tight text-slate-900 md:text-4xl lg:text-5xl">
            {paragraph.substring(2)}
          </h1>
        );
      }
      if (paragraph.startsWith("## ")) {
        return (
          <h2 key={index} className="mb-5 mt-10 text-2xl font-bold tracking-tight text-slate-900 md:text-3xl">
            {paragraph.substring(3)}
          </h2>
        );
      }
      if (paragraph.startsWith("### ")) {
        return (
          <h3 key={index} className="mb-4 mt-8 text-xl font-semibold tracking-tight text-slate-900 md:text-2xl">
            {paragraph.substring(4)}
          </h3>
        );
      }

      if (paragraph.startsWith("- ")) {
        return (
          <li key={index} className="mb-3 ml-6 list-disc text-base leading-relaxed text-slate-600 md:text-lg md:leading-loose">
            {paragraph.substring(2)}
          </li>
        );
      }
      if (/^\d+\./.test(paragraph)) {
        return (
          <li key={index} className="mb-3 ml-6 list-decimal text-base leading-relaxed text-slate-600 md:text-lg md:leading-loose">
            {paragraph.substring(paragraph.indexOf(".") + 2)}
          </li>
        );
      }

      const boldRegex = /\*\*(.*?)\*\*/g;
      if (boldRegex.test(paragraph)) {
        const parts = paragraph.split(boldRegex);
        return (
          <p key={index} className="mb-6 text-base leading-relaxed text-slate-600 md:text-lg md:leading-loose">
            {parts.map((part, i) =>
              i % 2 === 0 ? part : <strong key={i} className="font-semibold text-slate-900">{part}</strong>,
            )}
          </p>
        );
      }

      if (paragraph.trim()) {
        return (
          <p key={index} className="mb-6 text-base leading-relaxed text-slate-600 md:text-lg md:leading-loose">
            {paragraph}
          </p>
        );
      }

      return null;
    });
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-muted">
      <div className="absolute left-0 top-0 -z-10 h-[500px] w-[500px] rounded-full bg-[rgba(0,208,132,0.05)] blur-[120px]" />
      <div className="absolute bottom-0 right-0 -z-10 h-[600px] w-[600px] rounded-full bg-[rgba(70,53,177,0.05)] blur-[120px]" />

      <div className="container relative px-4 py-12 md:px-6">
        <Link
          href="/blog"
          className="mb-8 inline-flex items-center gap-2 text-sm font-normal text-gray-500 transition-colors hover:text-primary"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to all posts
        </Link>

        <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_390px] lg:items-start">
          <div className="space-y-12 lg:pr-4">
            <div className="max-w-4xl">
              <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-[rgba(0,208,132,0.2)] bg-[rgba(0,208,132,0.1)] px-4 py-1.5 text-[10px] font-medium uppercase tracking-widest text-accent">
                {blog.category}
              </div>

              <h1 className="mb-6 text-3xl font-semibold leading-tight tracking-tight text-primary md:text-5xl lg:text-[56px]">
                {blog.title}
              </h1>

              <div className="mb-8 flex flex-wrap items-center gap-6 text-xs font-medium text-muted-foreground md:text-sm">
                <div className="flex items-center gap-2">
                  <User className="h-4 w-4 text-accent" />
                  {blog.author}
                </div>
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-accent" />
                  {new Date(blog.createdAt).toLocaleDateString("en-US", {
                    month: "long",
                    day: "numeric",
                    year: "numeric",
                  })}
                </div>
                <button className="ml-auto flex items-center gap-2 transition-colors hover:text-primary">
                  <Share2 className="h-4 w-4" />
                  Share
                </button>
              </div>

              <div className="relative mb-12 aspect-[21/9] overflow-hidden rounded-2xl shadow-sm">
                {blog.thumbnail ? (
                  <Image
                    src={resolveImageUrl(blog.thumbnail)}
                    alt={blog.title}
                    fill
                    className="object-cover"
                    priority
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-primary to-slate-900">
                    <div className="text-6xl font-normal italic tracking-tighter text-white/10 opacity-20">
                      EDUWALA
                    </div>
                  </div>
                )}
              </div>
            </div>

            <Card className="max-w-4xl rounded-3xl border-none bg-white shadow-[0_12px_40px_-20px_rgba(0,0,0,0.12)]">
              <CardContent className="p-8 md:p-14 lg:p-16">
                <div className="prose prose-lg max-w-none">
                  {renderContent(blog.content)}
                </div>

                {blog.images && blog.images.length > 0 && (
                  <div className="mt-12 grid grid-cols-1 gap-4 md:grid-cols-2">
                    {blog.images.map((img, idx) => (
                      <Image
                        key={idx}
                        src={resolveImageUrl(img)}
                        alt={`${blog.title} - Image ${idx + 1}`}
                        width={700}
                        height={500}
                        className="h-auto w-full rounded-sm object-cover"
                      />
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            {relatedBlogs.length > 0 && (
              <div className="max-w-4xl">
                <h2 className="mb-8 text-2xl font-normal text-primary">Continue Reading</h2>
                <div className="grid gap-6 md:grid-cols-2">
                  {relatedBlogs.map((relatedPost) => (
                    <Link href={`/blog/${relatedPost.slug}`} key={relatedPost.id}>
                      <Card className="group flex h-full flex-col overflow-hidden rounded-sm border-none bg-white shadow-[0_10px_30px_-15px_rgba(0,0,0,0.08)] transition-all duration-300 hover:shadow-[0_25px_50px_-12px_rgba(0,0,0,0.12)]">
                        <div className="relative aspect-[16/9]">
                          {relatedPost.thumbnail ? (
                            <Image
                              src={resolveImageUrl(relatedPost.thumbnail)}
                              alt={relatedPost.title}
                              fill
                              className="object-cover transition-transform duration-500 group-hover:scale-105"
                            />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-primary to-slate-900">
                              <div className="text-3xl font-normal italic tracking-tighter text-white/10 opacity-20">
                                EDUWALA
                              </div>
                            </div>
                          )}
                        </div>
                        <CardContent className="flex flex-1 flex-col p-6">
                          <div className="mb-2 text-xs font-normal uppercase tracking-widest text-accent">
                            {relatedPost.category}
                          </div>
                          <h3 className="mb-2 text-xl font-normal text-primary transition-colors group-hover:text-accent">
                            {relatedPost.title}
                          </h3>
                          <p className="mt-auto line-clamp-2 text-sm text-gray-500">
                            {relatedPost.excerpt}
                          </p>
                        </CardContent>
                      </Card>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>

          <aside className="space-y-6">
            <div>
              <BlogLeadForm
                title="Share your details"
                description="Leave your basic information and we will send relevant updates, useful resources, and follow-up support."
                sourceLabel="Blog Detail Lead"
              />
            </div>

            <div>
              <Card className="overflow-hidden rounded-[2rem] border-none bg-white shadow-[0_18px_50px_-28px_rgba(15,23,42,0.35)]">
                <CardContent className="p-6">
                  <div className="mb-5">
                    <div className="inline-flex items-center gap-2 rounded-full bg-[rgba(70,53,177,0.08)] px-3 py-1 text-[10px] font-normal uppercase tracking-[0.22em] text-primary">
                      Course List
                    </div>
                    <h2 className="mt-4 text-xl font-normal tracking-tight text-primary">
                      Explore courses
                    </h2>
                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                      A vertical list of recommended courses, arranged top to bottom.
                    </p>
                  </div>

                  {coursesLoading ? (
                    <div className="flex items-center gap-2 py-4 text-sm text-muted-foreground">
                      <Loader2 className="h-4 w-4 animate-spin text-accent" />
                      Loading courses...
                    </div>
                  ) : curatedCourses.length === 0 ? (
                    <p className="py-4 text-sm text-muted-foreground">
                      Courses will appear here soon.
                    </p>
                  ) : (
                    <div className="max-h-[760px] space-y-3 overflow-y-auto pr-1">
                      {curatedCourses.map((course, index) => (
                        <Link href={`/courses/${course.id}`} key={course.id} className="group block">
                          <div className="flex gap-4 rounded-xl border border-slate-100 bg-slate-50/80 p-3 transition-all hover:-translate-y-0.5 hover:bg-white hover:shadow-[0_12px_30px_-18px_rgba(15,23,42,0.35)]">
                            <div className="relative h-24 w-24 flex-shrink-0 overflow-hidden rounded-xl bg-slate-200">
                              {course.thumbnail ? (
                                <Image
                                  src={resolveImageUrl(course.thumbnail)}
                                  alt={course.title}
                                  fill
                                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                                />
                              ) : (
                                <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-primary to-slate-900 text-white/20">
                                  <BookOpen className="h-8 w-8" />
                                </div>
                              )}
                              <div className="absolute left-2 top-2 rounded-full bg-white/95 px-2 py-0.5 text-[9px] font-normal uppercase tracking-[0.2em] text-primary">
                                #{index + 1}
                              </div>
                            </div>

                            <div className="min-w-0 flex-1">
                              <div className="flex items-center gap-2 text-[10px] font-normal uppercase tracking-[0.2em] text-muted-foreground">
                                <span>{course.category || "General"}</span>
                                <span className="flex items-center gap-1 text-accent">
                                  <Star className="h-3 w-3 fill-current" />
                                  {course.rating || 4.5}
                                </span>
                              </div>
                              <h3 className="mt-2 line-clamp-2 text-sm font-normal leading-snug text-primary group-hover:text-accent">
                                {course.title}
                              </h3>
                              <div className="mt-3 flex items-center gap-3 text-[11px] text-muted-foreground">
                                <span className="flex items-center gap-1">
                                  <Clock className="h-3.5 w-3.5 text-accent" />
                                  {course.duration || "Self-paced"}
                                </span>
                                <span className="font-normal text-primary">₹{course.price}</span>
                              </div>
                            </div>
                          </div>
                        </Link>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
