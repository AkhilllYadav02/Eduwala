"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Star, Clock, BookOpen, Heart } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { useEffect, useState, useMemo } from "react";
import publicService from "@/services/public.service";
import { Skeleton } from "@/components/ui/skeleton";
import { useGsapFadeUp, useGsapStagger } from "@/hooks/useGsapAnimation";

interface Course {
    id: string;
    title: string;
    description: string;
    price: number;
    category: string;
    thumbnail: string | null;
    instructor: string;
    published: boolean;
    createdAt: string;
    updatedAt: string;
    _count?: {
        enrollments: number;
    };
}

export function FeaturedCourses() {
    const [courses, setCourses] = useState<Course[]>([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState("All Courses");

    // GSAP Hooks
    const headerRef = useGsapFadeUp();
    const gridRef = useGsapStagger(0.1);

    useEffect(() => {
        const fetchCourses = async () => {
            try {
                const data = await publicService.getFeaturedCourses();
                if (Array.isArray(data)) {
                    const filtered = data.filter(
                        (course) => course.published && (course.isApproved ?? true),
                    );
                    setCourses(filtered);
                }
            } catch (error) {
                console.error("Failed to fetch courses", error);
            } finally {
                setLoading(false);
            }
        };

        fetchCourses();
    }, []);

    // Extract unique categories for tabs (limit to 5 + All)
    const categories = useMemo(() => {
        const unique = Array.from(new Set(courses.map(c => c.category))).filter(Boolean);
        return ["All Courses", ...unique.slice(0, 5)];
    }, [courses]);

    // Filter logic
    const filteredCourses = useMemo(() => {
        if (activeTab === "All Courses") return courses;
        return courses.filter(c => c.category === activeTab);
    }, [courses, activeTab]);

    return (
        <section className="py-12 md:py-16 bg-muted/30 relative overflow-hidden">
            {/* Background decorative elements */}
            <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(#e5e7eb_1px,transparent_1px)] [background-size:20px_20px] [mask-image:radial-gradient(ellipse_60%_60%_at_50%_0%,black_70%,transparent_100%)] opacity-30 pointer-events-none" />

            <div className="container relative z-10">
                <div ref={headerRef} className="text-center mb-8 space-y-3">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-sm bg-accent/10 border border-accent/20 text-accent text-[10px] font-bold uppercase tracking-widest">
                        <Star className="h-3 w-3 fill-current" />
                        Featured Courses
                    </div>
                    <h2 className="text-2xl md:text-3xl font-bold text-primary tracking-tight">Your Path to Mastery Starts Here</h2>
                    <p className="text-muted-foreground max-w-lg mx-auto text-sm">
                        Handpicked courses designed to equip you with in-demand skills and accelerate your career. Find the perfect fit and start learning today.
                    </p>

                    {/* Filter Tabs */}
                    <div className="flex flex-wrap justify-center gap-2 mt-6">
                        {loading ? (
                            [1, 2, 3, 4].map(i => <Skeleton key={i} className="h-8 w-24 rounded-full" />)
                        ) : (
                            categories.map((tab) => (
                                <button
                                    key={tab}
                                    onClick={() => setActiveTab(tab)}
                                    className={`px-5 py-2 rounded-sm text-xs font-bold transition-all duration-300 ${activeTab === tab
                                        ? 'bg-primary text-white shadow-lg shadow-primary/25 scale-105'
                                        : 'bg-white text-muted-foreground border border-gray-100 hover:border-primary/20 hover:text-primary shadow-sm'
                                        }`}
                                >
                                    {tab}
                                </button>
                            ))
                        )}
                    </div>
                </div>

                <div ref={gridRef} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                    {loading ? (
                        // Loading Skeletons
                        [...Array(4)].map((_, i) => (
                            <div key={i} className="flex flex-col space-y-3">
                                <Skeleton className="h-[220px] w-full rounded-2xl" />
                                <div className="space-y-2 px-1">
                                    <Skeleton className="h-4 w-3/4" />
                                    <Skeleton className="h-4 w-1/2" />
                                </div>
                            </div>
                        ))
                    ) : filteredCourses.length === 0 ? (
                        <div className="col-span-full py-20 text-center space-y-3">
                            <div className="h-16 w-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto text-gray-400">
                                <BookOpen className="h-8 w-8" />
                            </div>
                            <h3 className="text-lg font-bold text-primary">No courses found</h3>
                            <p className="text-muted-foreground text-sm">Try selecting a different category.</p>
                        </div>
                    ) : (
                        filteredCourses.slice(0, 8).map((course) => (
                            <Card key={course.id} className="group border-none shadow-[0_2px_8px_-2px_rgba(0,0,0,0.08)] hover:shadow-[0_20px_40px_-12px_rgba(0,0,0,0.12)] transition-all duration-500 rounded-sm overflow-hidden bg-white flex flex-col h-full hover:-translate-y-1">
                                <div className="relative aspect-[4/3] overflow-hidden bg-gray-100">
                                    {/* Badge */}
                                    <div className="absolute top-4 left-4 z-10 bg-white/90 backdrop-blur-md text-primary px-2.5 py-1 rounded-sm text-[10px] font-bold uppercase tracking-wider shadow-sm">
                                        {course.category}
                                    </div>
                                    {/* Like Button */}
                                    <button
                                        type="button"
                                        aria-label={`Save ${course.title}`}
                                        className="absolute top-4 right-4 z-10 h-8 w-8 rounded-full bg-white/90 backdrop-blur-md flex items-center justify-center text-gray-400 hover:text-red-500 hover:bg-white transition-all shadow-sm active:scale-95"
                                    >
                                        <Heart className="h-4 w-4" />
                                    </button>

                                    <Image
                                        src={course.thumbnail || "/assets/student-hero-v1.png"} // Fallback image
                                        alt={course.title}
                                        fill
                                        className="object-cover group-hover:scale-110 transition-transform duration-700"
                                    />
                                    {/* Hover Overlay */}
                                    <div className="absolute inset-0 bg-primary/80 opacity-0 group-hover:opacity-100 transition-opacity duration-500 flex items-center justify-center backdrop-blur-[2px]">
                                        <Link href={`/courses/${course.id}`}>
                                            <Button className="rounded-sm bg-white text-primary hover:bg-accent hover:text-white font-bold text-xs h-10 px-6 shadow-xl transform translate-y-4 group-hover:translate-y-0 transition-all duration-500">
                                                View Details
                                            </Button>
                                        </Link>
                                    </div>
                                </div>

                                <CardContent className="p-5 flex-1 flex flex-col gap-3">
                                    <div className="flex items-center justify-between text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                                        <div className="flex items-center gap-1.5">
                                            <Clock className="h-3 w-3 text-accent" />
                                            <span>Self-paced</span>
                                        </div>
                                        <div className="flex items-center gap-1">
                                            <div className="flex text-yellow-400">
                                                {[...Array(5)].map((_, i) => (
                                                    <Star key={i} className={`h-2.5 w-2.5 ${i < 4 ? 'fill-current' : 'text-gray-200'}`} />
                                                ))}
                                            </div>
                                            <span>(4.8)</span>
                                        </div>
                                    </div>

                                    <Link href={`/courses/${course.id}`} className="block flex-1 group/title">
                                        <h3 className="font-bold text-primary text-lg leading-tight group-hover/title:text-accent transition-colors line-clamp-2">
                                            {course.title}
                                        </h3>
                                    </Link>

                                    <div className="flex items-center gap-2 text-xs text-muted-foreground border-t border-dashed border-gray-100 pt-3 mt-auto">
                                        <div className="h-6 w-6 rounded-full bg-primary/5 flex items-center justify-center text-primary font-bold text-[10px] border border-primary/10">
                                            {course.instructor?.[0] || 'T'}
                                        </div>
                                        <span className="font-medium truncate max-w-[120px]">
                                            {course.instructor || 'EduWala Instructor'}
                                        </span>
                                    </div>
                                </CardContent>

                                <CardFooter className="p-5 pt-0 flex items-center justify-between">
                                      <div>
                                          <p className="text-[10px] text-muted-foreground line-through font-medium">{"\\u20B9"}{(course.price * 1.5).toFixed(0)}</p>
                                          <div className="font-bold text-lg text-primary">{"\\u20B9"}{course.price}</div>
                                          {course.creditReward > 0 && (
                                              <p className="text-[11px] text-muted-foreground mt-1">
                                                  Earn {course.creditReward} credits for mock tests.
                                              </p>
                                          )}
                                      </div>
                                    <Link href={`/courses/${course.id}`}>
                                        <Button size="sm" className="rounded-sm h-9 text-xs font-bold bg-primary/5 text-primary hover:bg-primary hover:text-white shadow-none hover:shadow-lg transition-all">
                                            Join Now &rarr;
                                        </Button>
                                    </Link>
                                </CardFooter>
                            </Card>
                        ))
                    )}
                </div>

                {!loading && filteredCourses.length > 8 && (
                    <div className="mt-12 text-center">
                        <Link href="/courses">
                            <Button variant="outline" className="rounded-sm px-6 h-10 border-primary/20 text-primary font-bold hover:bg-primary hover:text-white hover:border-primary transition-all shadow-sm hover:shadow-md">
                                View All Courses
                            </Button>
                        </Link>
                    </div>
                )}
            </div>
        </section>
    );
}

