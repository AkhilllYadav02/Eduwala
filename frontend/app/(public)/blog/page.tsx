"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, BookOpen, Calendar, Clock, Facebook, Instagram, Linkedin, Loader2, Star, Twitter, Youtube } from "lucide-react";
import blogService, { type Blog } from "@/services/blog.service";
import publicService from "@/services/public.service";
import { resolveImageUrl } from "@/utils/image";
import { type ICourse } from "@/types/course";
import { Card, CardContent, CardFooter } from "@/components/ui/card";

const socialLinks = [
  { label: "LinkedIn", href: "https://linkedin.com/company/eduwala", icon: Linkedin },
  { label: "Instagram", href: "https://www.instagram.com/eduw.ala/", icon: Instagram },
  { label: "Facebook", href: "https://facebook.com/", icon: Facebook },
  { label: "X", href: "https://x.com/", icon: Twitter },
  { label: "YouTube", href: "https://youtube.com/", icon: Youtube },
];

export default function BlogListingPage() {
  const [blogs, setBlogs] = useState<Blog[]>([]);
  const [courses, setCourses] = useState<ICourse[]>([]);
  const [loading, setLoading] = useState(true);
  const [coursesLoading, setCoursesLoading] = useState(true);

  useEffect(() => {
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
        console.error("Failed to load courses:", error);
      } finally {
        setCoursesLoading(false);
      }
    };

    loadBlogs();
    loadCourses();
  }, []);

  const featuredBlog = blogs[0];
  const otherBlogs = useMemo(() => blogs.slice(1), [blogs]);

  return (
    <div className="min-h-screen bg-muted relative overflow-hidden">
      {/* Premium Hero Section */}
      <div className="pt-24 pb-16 relative overflow-hidden text-white" style={{ background: 'linear-gradient(135deg, #172554 0%, #1e3a8a 50%, #312e81 100%)' }}>
          <div className="absolute inset-0 mesh-bg opacity-30 mix-blend-overlay" />
          <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-[var(--color-ed-green-growth)]/20 rounded-full blur-[100px] -z-10 animate-pulse" />
          <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-[var(--color-ed-accent-vibrant)]/20 rounded-full blur-[100px] -z-10" />

          <div className="container px-4 md:px-6 relative z-10">
              <div className="max-w-4xl mx-auto text-center space-y-10 py-10">
                  <div className="space-y-6 flex flex-col items-center">
                      <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 backdrop-blur-md border border-white/20 shadow-[0_4px_20px_rgba(255,255,255,0.1)]">
                          <span className="text-xs font-normal uppercase tracking-wider text-white">
                              Eduwala Blog
                          </span>
                      </div>
                      <h1 className="text-4xl md:text-5xl lg:text-6xl font-normal tracking-tight leading-[1.1] max-w-3xl mx-auto">
                          Latest <br className="md:hidden" />
                          <span className="text-transparent bg-clip-text bg-gradient-to-r from-[var(--color-ed-green-growth)] to-emerald-300">Insights & News</span>
                      </h1>
                      <p className="text-lg md:text-xl text-white/80 max-w-2xl mx-auto font-medium leading-relaxed">
                          Expert perspectives on career growth, exam strategies, and the future of AI-driven education.
                      </p>
                  </div>
              </div>
          </div>
      </div>

      <div className="container relative px-4 pb-20 md:px-6 md:pb-24 pt-10">

        {loading ? (
          <div className="flex items-center justify-center py-24 text-muted-foreground">
            <Loader2 className="mr-3 h-5 w-5 animate-spin text-accent" />
            Loading blogs...
          </div>
        ) : blogs.length === 0 ? (
          <div className="py-24 text-center text-muted-foreground">
            No blog posts yet. Check back soon.
          </div>
        ) : (
          <>
            <section className="mt-14 max-w-5xl mx-auto">
              {featuredBlog && (
                <Link href={`/blog/${featuredBlog.slug}`} className="group block h-full">
                  <Card className="relative h-full min-h-[500px] overflow-hidden border-none bg-white shadow-[0_20px_60px_-30px_rgba(15,23,42,0.35)] transition-all duration-500 hover:-translate-y-1 hover:shadow-[0_30px_80px_-35px_rgba(15,23,42,0.45)] rounded-[2rem]">
                    <div className="absolute inset-0">
                      {featuredBlog.thumbnail ? (
                        <Image
                          src={resolveImageUrl(featuredBlog.thumbnail)}
                          alt={featuredBlog.title}
                          fill
                          priority
                          className="object-cover transition-transform duration-700 group-hover:scale-105"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-primary via-slate-900 to-slate-950">
                          <div className="text-center text-4xl font-normal tracking-tight text-white/10 md:text-6xl">
                            EDUWALA BLOG
                          </div>
                        </div>
                      )}
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/60 to-slate-950/10" />
                    </div>

                    <div className="relative flex h-full flex-col justify-between p-8 md:p-14 lg:p-16">
                      <div className="max-w-3xl">
                        <div className="flex flex-wrap gap-2">
                          <div className="inline-flex items-center gap-2 rounded-full bg-white/20 px-4 py-1.5 text-[10px] font-medium uppercase tracking-wider text-white backdrop-blur-sm border border-white/10">
                            Featured Blog
                          </div>
                          <div className="inline-flex items-center gap-2 rounded-full bg-accent px-4 py-1.5 text-[10px] font-medium uppercase tracking-wider text-white shadow-lg shadow-accent/30 border border-accent/20">
                            {featuredBlog.category}
                          </div>
                        </div>
                        <h2 className="mt-8 text-3xl font-semibold leading-tight tracking-tight text-white md:text-5xl lg:text-6xl drop-shadow-md">
                          {featuredBlog.title}
                        </h2>
                        <p className="mt-6 max-w-2xl text-base leading-relaxed text-slate-200 md:text-lg drop-shadow-sm">
                          {featuredBlog.excerpt}
                        </p>
                      </div>

                      <div className="flex flex-col gap-5 border-t border-white/20 pt-8 text-slate-200 md:flex-row md:items-center md:justify-between mt-12">
                        <div className="flex items-center gap-5 text-sm font-medium uppercase tracking-wider">
                          <span>{featuredBlog.author}</span>
                          <span className="flex items-center gap-2">
                            <Calendar className="h-4 w-4 text-accent" />
                            {new Date(featuredBlog.createdAt).toLocaleDateString("en-US", {
                              month: "short",
                              day: "numeric",
                              year: "numeric",
                            })}
                          </span>
                        </div>
                        <span className="inline-flex w-fit items-center rounded-full bg-white/10 px-6 py-3 text-sm font-semibold uppercase tracking-wider text-white transition-all group-hover:bg-white/20 group-hover:shadow-md border border-white/10">
                          Read Full Story
                          <span className="ml-3 rounded-full bg-white/20 p-2 transition-transform group-hover:translate-x-1">
                            <ArrowRight className="h-4 w-4" />
                          </span>
                        </span>
                      </div>
                    </div>
                  </Card>
                </Link>
              )}
            </section>

            {otherBlogs.length > 0 && (
              <section className="mt-16">
                <div className="mb-8 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
                  <div>
                    <div className="inline-flex items-center gap-2 rounded-full bg-[rgba(70,53,177,0.08)] px-4 py-1.5 text-[10px] font-normal uppercase tracking-[0.24em] text-primary">
                      More Stories
                    </div>
                    <h2 className="mt-4 text-2xl font-normal tracking-tight text-primary md:text-3xl">
                      Other blogs you might like
                    </h2>
                  </div>
                  <p className="max-w-xl text-sm leading-relaxed text-muted-foreground">
                    Browse the rest of our articles in the standard card layout for quick scanning.
                  </p>
                </div>

                <div className="flex gap-6 overflow-x-auto pb-8 pt-4 snap-x snap-mandatory [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
                  {otherBlogs.map((post) => (
                    <Link href={`/blog/${post.slug}`} key={post.id} className="group block min-w-[300px] max-w-[300px] sm:min-w-[380px] sm:max-w-[380px] snap-start">
                      <Card className="flex h-full flex-col overflow-hidden border-none bg-white rounded-3xl shadow-[0_10px_30px_-18px_rgba(15,23,42,0.18)] transition-all duration-500 hover:-translate-y-1 hover:shadow-[0_24px_60px_-25px_rgba(15,23,42,0.25)]">
                        <div className="relative aspect-[16/10] overflow-hidden bg-slate-100">
                          {post.thumbnail ? (
                            <Image
                              src={resolveImageUrl(post.thumbnail)}
                              alt={post.title}
                              fill
                              className="object-cover transition-transform duration-700 group-hover:scale-105"
                              unoptimized={post.thumbnail?.endsWith(".svg")}
                            />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-primary to-slate-900 text-3xl font-normal tracking-tight text-white/10">
                              EDUWALA
                            </div>
                          )}
                          <div className="absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-transparent opacity-0 transition-opacity group-hover:opacity-100" />
                          <div className="absolute left-4 top-4 rounded-full bg-white/95 px-3 py-1 text-[10px] font-medium uppercase tracking-[0.22em] text-primary shadow-lg backdrop-blur">
                            {post.category || "General"}
                          </div>
                        </div>

                        <CardContent className="flex flex-1 flex-col p-6">
                          <div className="mb-4 flex items-center gap-4 text-[11px] font-medium uppercase tracking-[0.18em] text-slate-400">
                            <span>{post.author || "Admin"}</span>
                            <span className="flex items-center gap-1.5">
                              <Calendar className="h-3.5 w-3.5 text-accent" />
                              {new Date(post.createdAt).toLocaleDateString("en-US", {
                                month: "short",
                                day: "numeric",
                                year: "numeric",
                              })}
                            </span>
                          </div>
                          <h3 className="text-xl font-semibold leading-tight text-primary transition-colors group-hover:text-accent">
                            {post.title}
                          </h3>
                          <p className="mt-4 line-clamp-3 text-sm leading-relaxed text-muted-foreground">
                            {post.excerpt}
                          </p>
                        </CardContent>

                        <CardFooter className="px-6 pb-6 pt-0">
                          <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.22em] text-[var(--color-ed-blue-primary)]">
                            Read Article
                            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                          </span>
                        </CardFooter>
                      </Card>
                    </Link>
                  ))}
                </div>
              </section>
            )}

            {/* Slidable Courses */}
            <section className="mt-16 border-t border-slate-200/60 pt-16">
              <div className="mb-10 flex items-center justify-between">
                <div>
                  <div className="inline-flex items-center gap-2 rounded-full bg-[rgba(70,53,177,0.08)] px-4 py-1.5 text-[10px] font-normal uppercase tracking-[0.24em] text-primary">
                    Course List
                  </div>
                  <h2 className="mt-4 text-2xl font-bold tracking-tight text-slate-900 md:text-3xl">
                    Explore Courses
                  </h2>
                </div>
                <Link href="/courses" className="text-sm font-medium text-[var(--color-ed-blue-primary)] hover:underline hidden sm:block">
                  View all courses
                </Link>
              </div>
              
              {coursesLoading ? (
                <div className="flex items-center gap-2 py-4 text-sm text-muted-foreground">
                  <Loader2 className="h-5 w-5 animate-spin text-accent" />
                  Loading courses...
                </div>
              ) : courses.length === 0 ? (
                <p className="py-4 text-sm text-muted-foreground">
                  Courses will appear here soon.
                </p>
              ) : (
                <div className="flex gap-6 overflow-x-auto pb-8 snap-x snap-mandatory [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
                  {courses.map((course) => (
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
            </section>

            <section className="mt-16 overflow-hidden rounded-[2rem] bg-gradient-to-r from-slate-950 via-slate-900 to-primary text-white shadow-[0_24px_70px_-35px_rgba(15,23,42,0.45)]">
              <div className="flex flex-col gap-8 p-8 md:p-10 lg:flex-row lg:items-center lg:justify-between">
                <div className="max-w-2xl">
                  <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-1.5 text-[10px] font-normal uppercase tracking-[0.24em] text-white/90">
                    Follow Us
                  </div>
                  <h2 className="mt-5 text-2xl font-normal tracking-tight md:text-3xl">
                    Keep up with more stories, updates, and student-focused content.
                  </h2>
                  <p className="mt-3 max-w-xl text-sm leading-relaxed text-white/75">
                    Join our social channels for short updates, education news, and useful resources from the EduWala team.
                  </p>
                </div>

                <div className="flex flex-wrap gap-3">
                  {socialLinks.map(({ label, href, icon: Icon }) => (
                    <a
                      key={label}
                      href={href}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={label}
                      className="group inline-flex h-12 w-12 items-center justify-center rounded-xl border border-white/15 bg-white/10 text-white transition-all hover:-translate-y-0.5 hover:bg-white hover:text-slate-950"
                    >
                      <Icon className="h-5 w-5 transition-transform group-hover:scale-110" />
                    </a>
                  ))}
                </div>
              </div>
            </section>
          </>
        )}
      </div>
    </div>
  );
}
