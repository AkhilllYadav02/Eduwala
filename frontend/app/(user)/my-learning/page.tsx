"use client";

import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { PlayCircle, Clock, BookOpen, Search, CheckCircle2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { studentService, Enrollment } from "@/services/student.service";

export default function MyCoursesPage() {
    const [courses, setCourses] = useState<Enrollment[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const { data: session, status } = useSession();

    useEffect(() => {
        if (status !== "authenticated" || !session?.user?.id) return;
        const fetchCourses = async () => {
            try {
                const data = await studentService.getEnrolledCourses(session.user.id);
                setCourses(data);
            } catch (error) {
                console.error("Failed to fetch enrolled courses", error);
            } finally {
                setIsLoading(false);
            }
        };
        fetchCourses();
    }, [status, session?.user?.id]);

    return (
        <div className="space-y-5 md:space-y-6 min-h-screen bg-[#FDFDFF] relative overflow-hidden p-4 md:p-6">
            {/* Ambient background glows */}
            <div className="absolute top-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-accent/5 blur-[100px] -z-10" />
            <div className="absolute bottom-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-primary/5 blur-[100px] -z-10" />

            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 relative">
                <div className="space-y-1">
                    <div className="flex items-center gap-2">
                        <div className="h-1 bg-accent w-6 rounded-full" />
                        <span className="text-[10px] font-bold text-primary uppercase tracking-widest">Curriculum</span>
                    </div>
                    <h1 className="text-xl md:text-2xl font-black tracking-tight text-primary">
                        My <span className="text-accent">Learning.</span>
                    </h1>
                    <p className="text-xs text-gray-400 font-medium max-w-xl leading-relaxed">
                        Precision tracking for your specialized educational trajectory.
                    </p>
                </div>
                <div className="relative w-full md:w-64 group">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-gray-300 group-focus-within:text-primary transition-colors" />
                    <Input className="pl-9 h-9 bg-white border-none shadow-sm rounded-lg text-xs font-bold text-primary placeholder:text-gray-300 focus:ring-2 focus:ring-primary/20 transition-all" placeholder="Search my vectors..." />
                </div>
            </div>

            {isLoading ? (
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {[1, 2, 3].map(i => <div key={i} className="h-[300px] bg-white rounded-2xl animate-pulse" />)}
                </div>
            ) : courses.length === 0 ? (
                <div className="text-center py-16 bg-white rounded-3xl shadow-[0_20px_40px_-10px_rgba(0,0,0,0.05)] border border-gray-50 max-w-3xl mx-auto">
                    <div className="h-16 w-16 bg-gray-50 rounded-2xl flex items-center justify-center mx-auto mb-6 group hover:rotate-6 transition-transform">
                        <BookOpen className="h-8 w-8 text-gray-200" />
                    </div>
                    <h3 className="text-xl font-black text-primary mb-2">No Active Vectors Found</h3>
                    <p className="text-sm text-gray-400 font-medium mb-8 max-w-xs mx-auto">Initialize your elite educational path by browsing our specialized catalog.</p>
                    <Button className="bg-primary hover:bg-accent text-white px-8 h-10 rounded-xl text-sm font-bold shadow-lg shadow-blue-900/20 transition-all hover:scale-[1.05]">
                        Launch Course Catalog
                    </Button>
                </div>
            ) : (
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {courses.map((enrollment) => (
                        <Card key={enrollment.id} className="border-none shadow-sm bg-white hover:shadow-md transition-all duration-300 rounded-xl overflow-hidden flex flex-col group border-b-2 border-transparent hover:border-accent/20">
                            <div className="h-32 bg-[#2D2B5A] flex items-center justify-center relative overflow-hidden shrink-0">
                                {enrollment.course.thumbnail ? (
                                    <Image src={enrollment.course.thumbnail} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" alt={enrollment.course.title} width={300} height={128} />
                                ) : (
                                    <div className="w-full h-full bg-gradient-to-br from-[#2D2B5A]/40 to-[#2D2B5A]/60 flex items-center justify-center">
                                        <PlayCircle className="h-8 w-8 text-white/20 group-hover:scale-105 transition-transform duration-700" />
                                    </div>
                                )}
                                <div className="absolute inset-0 bg-gradient-to-t from-[#2D2B5A]/80 to-transparent opacity-60" />
                                <div className="absolute top-3 left-3">
                                    <div className="px-2 py-0.5 rounded-full bg-white/10 backdrop-blur-md border border-white/10 text-white text-[7px] font-bold uppercase tracking-wider">
                                        Active Path
                                    </div>
                                </div>
                            </div>
                            <CardHeader className="p-4 pb-1">
                                <h3 className="text-sm font-bold text-primary leading-tight group-hover:text-accent transition-colors line-clamp-2 min-h-[2.5rem] tracking-tight">
                                    {enrollment.course.title}
                                </h3>
                                <div className="flex items-center gap-1.5 mt-2 text-gray-400">
                                    <div className="h-4 w-4 rounded-full bg-gray-50 flex items-center justify-center">
                                        <Clock className="h-2 w-2" />
                                    </div>
                                    <p className="text-[9px] font-bold uppercase tracking-wider">{enrollment.course.instructor}</p>
                                </div>
                            </CardHeader>
                            <CardContent className="p-4 py-2 flex-1">
                                {(() => {
                                    const progressPercent = enrollment.course.progress?.[0]?.progressPercent ?? 0;
                                    const totalModules = enrollment.course._count?.modules ?? 0;
                                    const completedModules = totalModules > 0
                                        ? Math.round((progressPercent / 100) * totalModules)
                                        : 0;
                                    const isCompleted = progressPercent >= 100;
                                    const isStarted = progressPercent > 0;
                                    return (
                                        <div className="space-y-2">
                                            <div className="flex items-center justify-between">
                                                <div className="flex items-center gap-1 text-[9px] font-bold text-primary uppercase tracking-wider">
                                                    <BookOpen className="h-3 w-3 text-accent" />
                                                    <span>Modules</span>
                                                </div>
                                                <div className="flex items-center gap-1.5">
                                                    {isCompleted ? (
                                                        <span className="flex items-center gap-1 text-[9px] font-black text-green-600 bg-green-50 px-2 py-0.5 rounded-full border border-green-100">
                                                            <CheckCircle2 className="h-2.5 w-2.5" />
                                                            Completed
                                                        </span>
                                                    ) : isStarted ? (
                                                        <span className="text-[9px] font-bold text-primary">
                                                            {totalModules > 0 ? `${completedModules}/${totalModules}` : `${progressPercent}%`}
                                                        </span>
                                                    ) : (
                                                        <span className="text-[9px] font-bold text-gray-300">Not started</span>
                                                    )}
                                                </div>
                                            </div>
                                            <div className="h-1 bg-gray-100 rounded-full overflow-hidden">
                                                <div
                                                    className={`h-full shadow-[0_0_10px_rgba(47,221,146,0.3)] transition-all duration-1000 ${
                                                        isCompleted ? "bg-green-400" : "bg-accent"
                                                    }`}
                                                    style={{ width: `${progressPercent}%` }}
                                                />
                                            </div>
                                            {totalModules > 0 && !isCompleted && isStarted && (
                                                <div className="flex gap-1 mt-1">
                                                    {Array.from({ length: Math.min(totalModules, 8) }).map((_, i) => (
                                                        <div
                                                            key={i}
                                                            className={`h-1 flex-1 rounded-full transition-colors ${
                                                                i < completedModules ? "bg-accent" : "bg-gray-100"
                                                            }`}
                                                        />
                                                    ))}
                                                    {totalModules > 8 && (
                                                        <span className="text-[7px] text-gray-300 font-bold ml-1 self-center">+{totalModules - 8}</span>
                                                    )}
                                                </div>
                                            )}
                                        </div>
                                    );
                                })()}
                            </CardContent>
                            <CardFooter className="p-4 pt-1">
                                <Link href={`/my-learning/${enrollment.course.id}`} className="w-full">
                                    <Button size="sm" className="w-full bg-primary hover:bg-accent text-white h-9 rounded-lg text-xs font-bold shadow-md shadow-blue-900/10 transition-all gap-1.5 group/btn">
                                        <PlayCircle className="h-3.5 w-3.5 group-hover/btn:scale-105 transition-transform" />
                                        Resume
                                    </Button>
                                </Link>
                            </CardFooter>
                        </Card>
                    ))}
                </div>
            )}
            <p className="text-center mt-12 text-[9px] font-black text-gray-300 uppercase tracking-[0.3em]">
                EduWala Intelligent Learning Protocol v3.0
            </p>
        </div>
    );
}