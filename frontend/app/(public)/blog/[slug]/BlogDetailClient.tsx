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
import { CallbackDialog } from "@/components/marketing/CallbackDialog";
import { counsellors } from "@/components/marketing/CounsellorsSection";

interface BlogDetailClientProps {
  blog: Blog;
  relatedBlogs: Blog[];
}

export default function BlogDetailClient({ blog, relatedBlogs }: BlogDetailClientProps) {
  const [courses, setCourses] = useState<ICourse[]>([]);
  const [coursesLoading, setCoursesLoading] = useState(true);
  const [isCallbackDialogOpen, setIsCallbackDialogOpen] = useState(false);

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

        <div className="grid gap-8 lg:grid-cols-[3fr_1fr] xl:grid-cols-[4fr_1fr] lg:items-start">
          <div className="space-y-12 lg:pr-4">
            <div className="w-full">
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

            <Card className="w-full rounded-3xl border-none bg-white shadow-[0_12px_40px_-20px_rgba(0,0,0,0.12)]">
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
          </div>

          <aside className="space-y-6 sticky top-24">
            <div>
              <BlogLeadForm
                title="Share your details"
                description="Leave your basic information and we will send relevant updates, useful resources, and follow-up support."
                sourceLabel="Blog Detail Lead"
              />
            </div>

            <Card className="overflow-hidden rounded-[2rem] border-none bg-white shadow-[0_18px_50px_-28px_rgba(15,23,42,0.35)]">
              <CardContent className="p-6">
                <div className="mb-5">
                  <div className="inline-flex items-center gap-2 rounded-full bg-[rgba(70,53,177,0.08)] px-3 py-1 text-[10px] font-medium uppercase tracking-[0.22em] text-primary">
                    Expert Guidance
                  </div>
                  <h2 className="mt-4 text-xl font-medium tracking-tight text-primary">
                    Our Counsellors
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    Get personalized advice on career paths and course selections from our experts.
                  </p>
                </div>
                <div className="space-y-4 mt-6">
                  {counsellors.slice(0, 2).map((counsellor, idx) => (
                    <div key={idx} className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 border border-slate-100">
                      <div className="relative h-11 w-11 rounded-full overflow-hidden shrink-0 border border-slate-200 bg-white">
                        <Image src={counsellor.imageUrl} alt={counsellor.name} fill className="object-cover" />
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-slate-900">{counsellor.name}</p>
                        <p className="text-[11px] text-slate-500 mt-0.5 line-clamp-1" title={counsellor.title.split('•')[0].trim()}>{counsellor.title.split('•')[0].trim()}</p>
                      </div>
                    </div>
                  ))}
                  <button 
                    onClick={() => setIsCallbackDialogOpen(true)}
                    className="w-full flex items-center justify-center gap-2 rounded-xl bg-[var(--color-ed-blue-primary)] px-4 py-3.5 text-sm font-medium text-white transition-all hover:bg-[#5a46e5] shadow-lg shadow-[var(--color-ed-blue-primary)]/20 mt-2"
                  >
                    Request Call Back
                  </button>
                </div>
              </CardContent>
            </Card>
          </aside>
        </div>

        {/* Slidable Courses */}
        <div className="mt-24 border-t border-slate-200/60 pt-16">
          <div className="mb-10 flex items-center justify-between">
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 md:text-3xl">
              Recommended Courses
            </h2>
            <Link href="/courses" className="text-sm font-medium text-[var(--color-ed-blue-primary)] hover:underline hidden sm:block">
              View all courses
            </Link>
          </div>
          {coursesLoading ? (
            <div className="flex items-center gap-2 py-4 text-sm text-muted-foreground">
              <Loader2 className="h-5 w-5 animate-spin text-accent" />
              Loading courses...
            </div>
          ) : curatedCourses.length === 0 ? (
            <p className="py-4 text-sm text-muted-foreground">
              Courses will appear here soon.
            </p>
          ) : (
            <div className="flex gap-6 overflow-x-auto pb-8 snap-x snap-mandatory [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
              {curatedCourses.map((course) => (
                <Link href={`/courses/${course.id}`} key={course.id} className="group block min-w-[300px] max-w-[300px] sm:min-w-[340px] sm:max-w-[340px] snap-start">
                  <Card className="flex h-full flex-col overflow-hidden rounded-3xl border-none bg-white shadow-[0_12px_40px_-20px_rgba(0,0,0,0.08)] hover:shadow-[0_20px_50px_-20px_rgba(0,0,0,0.15)] transition-all duration-300 hover:-translate-y-1">
                    <div className="relative aspect-[16/10] overflow-hidden bg-slate-100">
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
                    </div>
                    <CardContent className="flex flex-1 flex-col p-6">
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-[10px] font-medium uppercase tracking-wider text-slate-500">
                          {course.category || "General"}
                        </span>
                        <span className="flex items-center gap-1 text-xs font-medium text-accent">
                          <Star className="h-3.5 w-3.5 fill-current" />
                          {course.rating || 4.5}
                        </span>
                      </div>
                      <h3 className="line-clamp-2 text-lg font-semibold leading-snug text-slate-900 group-hover:text-[var(--color-ed-blue-primary)] transition-colors">
                        {course.title}
                      </h3>
                      <div className="mt-auto pt-5 flex items-center justify-between border-t border-slate-100/80">
                        <span className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
                          <Clock className="h-3.5 w-3.5 text-accent" />
                          {course.duration || "Self-paced"}
                        </span>
                        <span className="font-bold text-slate-900 text-lg">₹{course.price}</span>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Other Blogs */}
        {relatedBlogs.length > 0 && (
          <div className="mt-16 border-t border-slate-200/60 pt-16">
            <h2 className="mb-10 text-2xl font-bold tracking-tight text-slate-900 md:text-3xl">
              Continue Reading
            </h2>
            <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
              {relatedBlogs.map((relatedPost) => (
                <Link href={`/blog/${relatedPost.slug}`} key={relatedPost.id} className="group block h-full">
                  <Card className="flex h-full flex-col overflow-hidden rounded-3xl border-none bg-white shadow-[0_12px_40px_-20px_rgba(0,0,0,0.08)] transition-all duration-300 hover:shadow-[0_20px_50px_-20px_rgba(0,0,0,0.15)] hover:-translate-y-1">
                    <div className="relative aspect-[16/10]">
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
                      <div className="mb-3 text-[10px] font-medium uppercase tracking-wider text-accent">
                        {relatedPost.category}
                      </div>
                      <h3 className="mb-3 text-xl font-semibold text-slate-900 transition-colors group-hover:text-[var(--color-ed-blue-primary)]">
                        {relatedPost.title}
                      </h3>
                      <p className="mt-auto line-clamp-2 text-sm leading-relaxed text-slate-600">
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

      <CallbackDialog 
        isOpen={isCallbackDialogOpen} 
        onClose={() => setIsCallbackDialogOpen(false)} 
        courseId={courses.length > 0 ? courses[0].id : undefined}
      />
    </div>
  );
}
