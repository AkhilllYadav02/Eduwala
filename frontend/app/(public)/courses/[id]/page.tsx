"use client";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import {
    BookOpen,
    Clock,
    Star,
    CheckCircle2,
    PlayCircle,
    Users,
    Globe,
    Award,
    ChevronRight,
    AlertCircle
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { toast } from "sonner";
import adminService from "@/services/admin.service";
import { studentService } from "@/services/student.service";
import { ICourse, IModule, IVideo } from "@/types/course";

// Skeleton Component
const CourseSkeleton = () => (
    <div className="min-h-screen bg-muted animate-pulse">
        <div className="bg-muted py-20 md:py-32 container">
            <div className="h-6 w-32 bg-gray-200 rounded-full mb-8" />
            <div className="h-12 w-3/4 bg-gray-200 rounded-lg mb-8" />
            <div className="h-24 w-full max-w-2xl bg-gray-200 rounded-lg mb-10" />
            <div className="flex gap-8">
                <div className="h-6 w-24 bg-gray-200 rounded" />
                <div className="h-6 w-24 bg-gray-200 rounded" />
            </div>
        </div>
    </div>
);

export default function CourseDetailsPage() {
    const params = useParams();
    const router = useRouter();
    const { data: session, status } = useSession();
    const id = params?.id as string;

    const [course, setCourse] = useState<any>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isEnrolling, setIsEnrolling] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleEnroll = async () => {
        if (status !== "authenticated" || !session?.user?.id) {
            toast.error("Please login to enroll in this course");
            router.push("/login");
            return;
        }

        setIsEnrolling(true);
        try {
            await studentService.enrollCourse(session.user.id, id);
            toast.success("Successfully enrolled!");
            router.push("/my-learning");
        } catch (error) {
            console.error("Enrollment failed", error);
            toast.error("Failed to enroll. You might already be enrolled.");
        } finally {
            setIsEnrolling(false);
        }
    };

    useEffect(() => {
        const fetchCourse = async () => {
            try {
                // In a real app we'd likely have a specific public service method or use adminService if permissions allow
                const data = await adminService.getCourseById(id);
                setCourse(transformCourseData(data));
            } catch (err) {
                console.error("Failed to fetch course details", err);
                setError("Failed to load course details. Please try again later.");
            } finally {
                setIsLoading(false);
            }
        };

        if (id) fetchCourse();
    }, [id]);

    // Data transformation to match UI needs
    const transformCourseData = (apiData: any) => {
        // Safe access to nested properties
        const modules = apiData.modules || [];
        const enrollmentsCount = apiData._count?.enrollments || 0;

        // Calculate total stats
        const totalLessons = modules.reduce((acc: number, mod: any) => acc + (mod.videos?.length || 0), 0);
        // Estimate duration: assume ~15 mins per video average if not provided
        const estDuration = Math.round(totalLessons * 15 / 60);

        return {
            id: apiData.id,
            title: apiData.title,
            description: apiData.description,
            price: apiData.price,
            originalPrice: Math.round(apiData.price * 1.5), // Mock original price for discount display
            currrency: "₹",
            category: apiData.category || "General",
            thumbnail: apiData.thumbnail,
            instructor: {
                name: apiData.instructor || "EduWala Expert",
                role: "Course Instructor",
                bio: `Learn from a true industry expert. ${apiData.instructor || "Our instructor"} has over 10 years of experience and has helped thousands of students launch successful careers. You'll get practical, hands-on guidance from someone who's been there.`,
                avatar: "/placeholder-instructor.jpg" // Placeholder
            },
            rating: 4.8, // Mocked as not in DB
            reviews: 120 + enrollmentsCount, // Mocked based on enrollments
            students: enrollmentsCount + 500, // Inflated for social proof or use raw count
            duration: `${estDuration}h Content`,
            lessons: totalLessons,
            language: "English", // Default
            lastUpdated: new Date(apiData.updatedAt).toLocaleDateString('en-US', { month: 'long', year: 'numeric' }),
            whatYouWillLearn: [
                `Go from beginner to expert in ${apiData.title}, even with no prior experience.`,
                "Build a portfolio of real-world projects that will impress recruiters.",
                "Master the same tools and techniques used by industry professionals.",
                "Develop the confidence to tackle complex challenges and build advanced applications.",
                "Unlock new career opportunities and increase your earning potential."
            ],
            curriculum: modules.map((mod: any, idx: number) => ({
                title: `Section ${idx + 1}: ${mod.title}`,
                lessons: (mod.videos || []).map((vid: any) => ({
                    title: vid.title,
                    duration: "10:00", // Placeholder if video duration not in DB
                    isPreview: idx === 0 // First module free preview logic mock
                }))
            }))
        };
    };

    if (isLoading) return <CourseSkeleton />;

    if (error || !course) {
        return (
            <div className="min-h-screen flex flex-col items-center justify-center bg-white p-6 text-center">
                <div className="h-20 w-20 bg-red-50 rounded-full flex items-center justify-center mb-6">
                    <AlertCircle className="h-10 w-10 text-red-500" />
                </div>
                <h2 className="text-2xl font-black text-primary mb-2">Course Not Found</h2>
                <p className="text-gray-400 mb-8 max-w-sm">{error || "The course you are looking for does not exist or has been removed."}</p>
                <Link href="/courses">
                    <Button variant="outline" className="font-bold border-gray-200">Back to Courses</Button>
                </Link>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-muted relative overflow-hidden">
            {/* Header Section - Premium Light Gradient */}
            <div className="bg-muted border-b border-gray-100 py-20 md:py-32 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-red-50/50 rounded-full blur-[120px] -z-10" />
                <div className="container relative z-10 px-4 md:px-6">
                    <div className="max-w-4xl">
                        <div className="flex flex-wrap gap-3 mb-8">
                            <span className="bg-red-50 text-red-600 px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest border border-red-100">
                                {course.category}
                            </span>
                            <span className="bg-primary/5 text-primary px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest border border-primary/10">
                                Best Seller
                            </span>
                        </div>

                        <h1 className="text-4xl md:text-6xl font-black mb-8 leading-[1.1] text-primary">
                            {course.title}
                        </h1>

                        <p className="text-xl text-gray-400 mb-10 leading-relaxed font-medium max-w-2xl">
                            {course.description}
                        </p>

                        <div className="flex flex-wrap items-center gap-8 mb-10">
                            <div className="flex items-center gap-2">
                                <div className="flex">
                                    {[1, 2, 3, 4, 5].map((s) => (
                                        <Star key={s} className="h-5 w-5 fill-red-500 text-red-500" />
                                    ))}
                                </div>
                                <span className="font-black text-xl text-primary">{course.rating}</span>
                                <span className="text-gray-400 font-bold">({course.reviews} ratings)</span>
                            </div>
                            <div className="h-1 w-1 rounded-full bg-gray-200 hidden md:block" />
                            <div className="text-gray-400 font-bold">
                                <span className="text-primary">{course.students.toLocaleString()}</span> Students Enrolled
                            </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-6 text-sm font-bold text-gray-400">
                            <div className="flex items-center gap-3">
                                <div className="h-10 w-10 rounded-full bg-gray-200 shadow-sm border-2 border-white flex items-center justify-center overflow-hidden">
                                    {/* Fallback avatar */}
                                    <span className="text-xs text-gray-500">Img</span>
                                </div>
                                Created by <span className="text-red-500 underline decoration-red-100 underline-offset-4">{course.instructor.name}</span>
                            </div>
                            <div className="flex items-center gap-2 border-l border-gray-200 pl-6">
                                <Globe className="h-4 w-4 text-red-500" />
                                {course.language}
                            </div>
                            <div className="flex items-center gap-2 border-l border-gray-200 pl-6">
                                <Clock className="h-4 w-4 text-red-500" />
                                Updated {course.lastUpdated}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Floating Course Card (Desktop) */}
                <div className="hidden lg:block absolute top-28 right-[8%] w-[400px] z-20">
                    <Card className="shadow-2xl border-none p-4 rounded-[40px] bg-white sticky top-28 group">
                        <div className="aspect-video bg-gradient-to-br from-primary to-slate-900 relative group cursor-pointer rounded-[32px] overflow-hidden flex items-center justify-center">
                            {course.thumbnail ? (
                                <Image
                                    src={course.thumbnail}
                                    alt={course.title}
                                    fill
                                    className="object-cover opacity-80 group-hover:scale-105 transition-transform duration-500"
                                />
                            ) : (
                                <div className="absolute inset-0 bg-gradient-to-br from-primary to-slate-900" />
                            )}
                            <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity z-10" />
                            <PlayCircle className="h-20 w-20 text-white drop-shadow-2xl group-hover:scale-110 transition-transform duration-500 relative z-20" />
                            <div className="absolute bottom-6 font-black text-white/50 text-xs tracking-[0.2em] group-hover:text-white transition-colors">WATCH PREVIEW</div>
                        </div>

                        <CardContent className="px-6 py-8">
                            <div className="flex items-baseline gap-3 mb-8">
                                <span className="text-4xl font-black text-primary">₹{course.price}</span>
                                <span className="text-xl text-gray-300 line-through font-bold">₹{course.originalPrice}</span>
                                <div className="ml-auto bg-red-50 text-red-600 px-3 py-1 rounded-xl text-xs font-black">62% OFF</div>
                            </div>

                            <div className="flex flex-col gap-4 mb-10">
                                <Button
                                    onClick={handleEnroll}
                                    disabled={isEnrolling}
                                    className="w-full h-16 text-xl font-black bg-red-500 hover:bg-red-600 text-white rounded-2xl shadow-xl shadow-red-500/20 transition-all hover:scale-[1.02] active:scale-95 disabled:opacity-70 disabled:cursor-not-allowed"
                                >
                                    {isEnrolling ? "Enrolling..." : "Enroll Now & Start Learning"}
                                </Button>
                                <Button variant="outline" className="w-full h-16 text-xl font-black rounded-2xl border-gray-100 text-primary hover:bg-gray-50 transition-all">
                                    Add to Cart
                                </Button>
                            </div>

                            <div className="space-y-6">
                                <p className="font-black text-xs text-gray-300 uppercase tracking-widest">Premium Inclusion:</p>
                                <ul className="space-y-5">
                                    {[
                                        { icon: Clock, text: course.duration },
                                        { icon: BookOpen, text: `${course.lessons} Modules` },
                                        { icon: Award, text: "Official Certificate" },
                                        { icon: Users, text: "Community Access" }
                                    ].map((item, i) => (
                                        <li key={i} className="flex items-center gap-4 text-sm font-bold text-primary">
                                            <div className="h-8 w-8 rounded-xl bg-red-50 flex items-center justify-center">
                                                <item.icon className="h-4 w-4 text-red-500" />
                                            </div>
                                            {item.text}
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>

            {/* Main Content */}
            <div className="container py-24 px-4 md:px-6">
                <div className="max-w-4xl lg:pr-24">
                    {/* What you'll learn */}
                    <div className="mb-24">
                        <h2 className="text-3xl font-black mb-10 text-primary">Program <span className="text-red-500">Outcomes</span></h2>
                        <div className="grid md:grid-cols-2 gap-8">
                            {course.whatYouWillLearn.map((item: string, idx: number) => (
                                <div key={idx} className="flex gap-4 p-6 rounded-3xl bg-white border border-gray-50 shadow-sm hover:shadow-md transition-shadow">
                                    <CheckCircle2 className="h-6 w-6 text-red-500 shrink-0 mt-0.5" />
                                    <span className="text-md font-bold text-gray-500 leading-relaxed">{item}</span>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Curriculum */}
                    <div className="mb-24">
                        <div className="flex items-center justify-between mb-10">
                            <h2 className="text-3xl font-black text-primary">Course <span className="text-red-500">Curriculum</span></h2>
                            <span className="text-sm font-black text-gray-300 uppercase tracking-widest">{course.lessons} Modules</span>
                        </div>
                        <div className="space-y-4">
                            {course.curriculum.length > 0 ? (
                                course.curriculum.map((section: any, idx: number) => (
                                    <div key={idx} className="bg-white border border-gray-100 rounded-[32px] overflow-hidden group shadow-sm">
                                        <div className="p-8 flex items-center justify-between cursor-pointer group-hover:bg-gray-50 transition-colors">
                                            <div className="flex items-center gap-6">
                                                <div className="h-10 w-10 rounded-2xl bg-primary text-white flex items-center justify-center font-black">0{idx + 1}</div>
                                                <span className="text-xl font-black text-primary">{section.title}</span>
                                            </div>
                                            <ChevronRight className="h-5 w-5 text-gray-300 group-hover:text-red-500 transition-colors" />
                                        </div>
                                        <div className="px-8 pb-4">
                                            {section.lessons.length > 0 ? (
                                                section.lessons.map((lesson: any, lIdx: number) => (
                                                    <div key={lIdx} className="flex items-center justify-between py-4 border-t border-gray-50 group/lesson">
                                                        <div className="flex items-center gap-4">
                                                            <PlayCircle className="h-4 w-4 text-gray-300 group-hover/lesson:text-red-500 transition-colors" />
                                                            <span className="text-md font-bold text-gray-500">{lesson.title}</span>
                                                        </div>
                                                        <div className="flex items-center gap-4">
                                                            {lesson.isPreview && (
                                                                <span className="text-xs font-black text-red-500 underline decoration-red-100 underline-offset-4 cursor-pointer">Preview</span>
                                                            )}
                                                            <span className="text-xs font-black text-gray-300">{lesson.duration}</span>
                                                        </div>
                                                    </div>
                                                ))
                                            ) : (
                                                <p className="py-4 text-sm text-gray-400 italic">No lessons in this module yet.</p>
                                            )}
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <div className="p-8 bg-white rounded-3xl border border-gray-100 text-center">
                                    <p className="text-gray-400 font-medium">Curriculum details coming soon.</p>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Instructor Info */}
                    <div className="bg-muted p-12 rounded-[60px] border border-gray-100">
                        <div className="flex flex-col md:flex-row gap-12 items-center">
                            <div className="h-40 w-40 rounded-[40px] bg-white p-2 shadow-xl border border-gray-50 shrink-0 rotate-3 group hover:rotate-0 transition-transform duration-500 relative overflow-hidden">
                                {course.instructor.avatar ? (
                                    <div className="w-full h-full bg-gray-200 rounded-[32px] flex items-center justify-center text-gray-400 text-xs font-bold">KEY</div>
                                ) : (
                                    <div className="w-full h-full bg-gray-200 rounded-[32px]" />
                                )}
                            </div>
                            <div className="space-y-6 flex-1 text-center md:text-left">
                                <div>
                                    <h3 className="text-3xl font-black text-primary mb-2">{course.instructor.name}</h3>
                                    <p className="text-red-500 font-bold tracking-widest uppercase text-xs">{course.instructor.role}</p>
                                </div>
                                <p className="text-lg text-gray-400 font-medium leading-relaxed">
                                    {course.instructor.bio}
                                </p>
                                <div className="flex flex-wrap justify-center md:justify-start gap-8 mt-8">
                                    <div className="text-center">
                                        <div className="text-2xl font-black text-primary">4.9</div>
                                        <div className="text-[10px] font-black text-gray-300 uppercase tracking-widest">Rating</div>
                                    </div>
                                    <div className="text-center">
                                        <div className="text-2xl font-black text-primary">{course.students > 1000 ? (course.students / 1000).toFixed(1) + 'K+' : course.students}</div>
                                        <div className="text-[10px] font-black text-gray-300 uppercase tracking-widest">Students</div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Sticky Mobile Buy Section */}
            <div className="lg:hidden fixed bottom-0 left-0 right-0 bg-white/90 backdrop-blur-xl border-t border-gray-100 p-6 z-50 flex items-center justify-between shadow-[0_-10px_40px_rgba(0,0,0,0.05)] rounded-t-[40px]">
                <div>
                    <div className="flex items-baseline gap-2">
                        <span className="text-2xl font-black text-primary">₹{course.price}</span>
                        <span className="text-sm text-gray-300 line-through font-bold">₹{course.originalPrice}</span>
                    </div>
                    <p className="text-[10px] font-black text-red-500 uppercase tracking-widest">Ending Soon</p>
                </div>
                <Button
                    onClick={handleEnroll}
                    disabled={isEnrolling}
                    className="bg-primary px-10 h-14 font-black rounded-2xl shadow-lg shadow-blue-900/10 disabled:opacity-70 disabled:cursor-not-allowed"
                >
                    {isEnrolling ? "Enrolling..." : "Enroll Now"}
                </Button>
            </div>
        </div>
    );
}