"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { staggerContainer, fadeInUp } from "@/lib/animations";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { studentService } from "@/services/student.service";
import api from "@/lib/api";
import Link from "next/link";
import { Sparkles, Compass, AlertCircle, PlayCircle, Star, Target, BookOpen } from "lucide-react";
import Image from "next/image";

export default function ExploreRecommendations() {
    const { data: session, status } = useSession();
    const router = useRouter();
    const userId = session?.user?.id;

    const [isLoading, setIsLoading] = useState(true);
    const [recommendedCourses, setRecommendedCourses] = useState<any[]>([]);
    const [weakAreaCourses, setWeakAreaCourses] = useState<any[]>([]);
    const [hasTested, setHasTested] = useState(false);
    const [aiInsights, setAiInsights] = useState<{ strongAreas: string[], weakAreas: string[] }>({ strongAreas: [], weakAreas: [] });

    useEffect(() => {
        if (status === "unauthenticated") {
            router.push("/login");
            return;
        }

        if (status === "authenticated" && userId) {
            const fetchRecommendations = async () => {
                try {
                    // Fetch Test Reports for AI Insights
                    const testReports = await studentService.getTestReports(userId as string);

                    if (testReports && testReports.length > 0) {
                        setHasTested(true);
                        const latest = testReports[0];

                        // Parse mock test metadata payload for insights
                        const metadata = latest.analysisData || {};
                        const strong = metadata.strongAreas || [];
                        const weak = metadata.weakAreas || [];

                        setAiInsights({ strongAreas: strong, weakAreas: weak });

                        // Fetch all published courses
                        const generalCoursesResponse = await api.get('/course?publishedOnly=true');
                        const allCourses = generalCoursesResponse.data;

                        // 1. Core Recommended based on direct suggestion ID (if applicable) or general matching
                        let highlyRecommended = [];
                        if (latest.suggestedCourseId) {
                            highlyRecommended = allCourses.filter((c: any) => c.id === latest.suggestedCourseId);
                        } else {
                            // Fallback to top highly rated or featured if no strict match
                            highlyRecommended = allCourses.filter((c: any) => c.isFeatured).slice(0, 4);
                        }

                        setRecommendedCourses(highlyRecommended.length > 0 ? highlyRecommended : allCourses.slice(0, 4));

                        // 2. Weak Area Targeted Courses
                        // Filter courses where category or title matches any weak area keyword
                        if (weak.length > 0) {
                            const targeted = allCourses.filter((c: any) => {
                                const courseText = `${c.title} ${c.category} ${c.description}`.toLowerCase();
                                return weak.some((w: string) => courseText.includes(w.toLowerCase()));
                            });
                            setWeakAreaCourses(targeted.slice(0, 4));
                        }

                    } else {
                        // User hasn't taken a test - we'll handle this in the UI gracefully
                        setHasTested(false);
                    }
                } catch (error) {
                    console.error("Failed to fetch explore recommendations", error);
                } finally {
                    setIsLoading(false);
                }
            };

            fetchRecommendations();
        }
    }, [status, userId, router]);

    if (isLoading) {
        return (
            <div className="flex items-center justify-center min-h-[60vh]">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
        );
    }

    return (
        <motion.div
            initial="initial"
            animate="animate"
            variants={staggerContainer}
            className="space-y-8 p-4 md:p-6 max-w-[1400px] mx-auto"
        >
            {/* Header */}
            <motion.div variants={fadeInUp} className="flex flex-col md:flex-row md:items-end justify-between gap-4 relative z-10">
                <div>
                    <div className="flex items-center gap-2 mb-2">
                        <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
                            <Compass className="h-5 w-5" />
                        </div>
                        <div>
                            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest block mb-0.5">Discovery</span>
                            <h1 className="text-xl md:text-2xl font-black text-gray-900 tracking-tight leading-tight">
                                Explore <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-blue-600">Recommendations</span>
                            </h1>
                        </div>
                    </div>
                </div>

                <div className="bg-white px-4 py-2 rounded-xl border border-gray-100 shadow-sm flex items-center gap-2">
                    <Sparkles className="h-4 w-4 text-emerald-500" />
                    <span className="text-xs font-bold text-gray-700">AI-Powered Journey</span>
                </div>
            </motion.div>

            {!hasTested ? (
                /* Empty State (No Tests Taken) */
                <motion.div variants={fadeInUp}>
                    <Card className="border-dashed border-2 border-gray-200 bg-gray-50/50 shadow-none rounded-[24px]">
                        <CardContent className="p-12 text-center flex flex-col items-center max-w-lg mx-auto">
                            <div className="h-20 w-20 bg-blue-100 text-blue-500 rounded-full flex items-center justify-center mb-6 shadow-sm">
                                <Target className="h-10 w-10" />
                            </div>
                            <h2 className="text-2xl font-black text-gray-900 mb-2 tracking-tight">Unlock Your Potential</h2>
                            <p className="text-sm text-gray-500 font-medium mb-8 leading-relaxed">
                                Experience the power of AI. Take a mock test so our engine can analyze your skills and curate the perfect learning path just for you.
                            </p>
                            <Link href="/">
                                <Button className="h-12 px-8 rounded-xl bg-primary text-white font-bold shadow-lg shadow-primary/20 hover:-translate-y-0.5 transition-all text-sm">
                                    Take Diagnostic Test Now
                                </Button>
                            </Link>
                        </CardContent>
                    </Card>
                </motion.div>
            ) : (
                <>
                    {/* Insights Summary Banner */}
                    <motion.div variants={fadeInUp}>
                        <div className="bg-gradient-to-br from-[#2D2B5A] to-[#1a1936] rounded-[24px] p-6 lg:p-8 text-white relative overflow-hidden shadow-xl shadow-blue-900/10">
                            <div className="absolute top-0 right-0 w-64 h-64 bg-primary/30 rounded-full blur-[80px] -mr-20 -mt-20 pointer-events-none" />
                            <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
                                <div className="space-y-2 flex-1">
                                    <div className="flex items-center gap-2 text-amber-300 text-[10px] font-black uppercase tracking-widest mb-1">
                                        <Sparkles className="h-3 w-3" /> Personalized Analysis
                                    </div>
                                    <h2 className="text-2xl md:text-3xl font-black leading-tight">Your Custom Path</h2>
                                    <p className="text-white/70 text-sm font-medium max-w-xl leading-relaxed">
                                        Based on your recent diagnostic results, we&apos;ve structured a roadmap targeting your weak points and bolstering your strengths.
                                    </p>
                                </div>

                                {aiInsights.weakAreas.length > 0 && (
                                    <div className="shrink-0 bg-white/10 backdrop-blur-md border border-white/10 rounded-xl p-4 min-w-[200px]">
                                        <p className="text-[10px] font-bold text-white/50 uppercase tracking-wider mb-2">Focus Areas</p>
                                        <div className="flex flex-wrap gap-2">
                                            {aiInsights.weakAreas.slice(0, 3).map((area, i) => (
                                                <span key={i} className="bg-rose-500/20 text-rose-200 border border-rose-500/30 text-[10px] font-bold px-2.5 py-1 rounded-md">
                                                    {area}
                                                </span>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    </motion.div>

                    {/* Section 1: Highly Recommended */}
                    {recommendedCourses.length > 0 && (
                        <motion.div variants={fadeInUp} className="space-y-4">
                            <div className="flex items-center gap-2">
                                <h3 className="text-lg font-black text-gray-900">Top Matches For You</h3>
                                <span className="bg-blue-50 text-blue-600 text-[9px] font-bold px-2 py-0.5 rounded-full border border-blue-100 flex items-center gap-1">
                                    <Star className="h-2.5 w-2.5 fill-current" /> 98% Match
                                </span>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                                {recommendedCourses.map((course) => (
                                    <CourseCard key={course.id} course={course} isTopMatch />
                                ))}
                            </div>
                        </motion.div>
                    )}

                    {/* Section 2: Improve Weak Areas */}
                    {weakAreaCourses.length > 0 && (
                        <motion.div variants={fadeInUp} className="space-y-4 pt-4">
                            <div className="flex items-center gap-2">
                                <h3 className="text-lg font-black text-gray-900">Level Up Your Skills</h3>
                                <div className="flex -space-x-1">
                                    {aiInsights.weakAreas.slice(0, 2).map((w, i) => (
                                        <span key={i} className="bg-gray-100 text-gray-600 text-[9px] font-bold px-2 py-0.5 rounded-full border border-gray-200 shadow-sm relative z-10 z-[1] z-[2]">
                                            {w}
                                        </span>
                                    ))}
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                                {weakAreaCourses.map((course) => (
                                    <CourseCard key={course.id} course={course} layout="horizontal" />
                                ))}
                            </div>
                        </motion.div>
                    )}
                </>
            )}
        </motion.div>
    );
}

// Sub-component for consistent course cards based on UI tokens
function CourseCard({ course, isTopMatch = false, layout = "vertical" }: { course: any, isTopMatch?: boolean, layout?: "vertical" | "horizontal" }) {
    if (layout === "horizontal") {
        return (
            <Link href={`/courses/${course.id}`} className="block group">
                <Card className="border border-gray-100 shadow-sm hover:shadow-md hover:border-primary/20 transition-all duration-300 rounded-[16px] overflow-hidden flex bg-white h-32">
                    <div className="w-1/3 bg-gray-50 relative overflow-hidden shrink-0 h-full">
                        {course.thumbnail ? (
                            <Image src={course.thumbnail} width={150} height={128} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" alt={course.title} />
                        ) : (
                            <div className="w-full h-full flex items-center justify-center bg-primary/5">
                                <BookOpen className="h-6 w-6 text-primary/20" />
                            </div>
                        )}
                    </div>
                    <CardContent className="p-4 flex-1 flex flex-col justify-center min-w-0">
                        <div className="text-[9px] font-bold text-primary uppercase tracking-wider mb-1 truncate">
                            {course.category || 'Skill Path'}
                        </div>
                        <h4 className="text-[13px] font-bold text-gray-900 line-clamp-2 leading-snug group-hover:text-primary transition-colors mb-2">
                            {course.title}
                        </h4>
                        <div className="flex items-center text-[10px] text-gray-500 font-medium truncate mt-auto">
                            {course.instructor || 'EduWala Series'}
                        </div>
                    </CardContent>
                </Card>
            </Link>
        );
    }

    return (
        <Link href={`/courses/${course.id}`} className="block group h-full">
            <Card className="border border-gray-100 shadow-sm hover:shadow-md hover:border-primary/30 transition-all duration-300 rounded-[20px] overflow-hidden h-full flex flex-col bg-white">
                <div className="h-36 w-full bg-gray-50 relative overflow-hidden shrink-0">
                    {course.thumbnail ? (
                        <Image src={course.thumbnail} width={400} height={225} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" alt={course.title} />
                    ) : (
                        <div className="w-full h-full flex items-center justify-center bg-primary/5">
                            <PlayCircle className="h-12 w-12 text-primary/20" />
                        </div>
                    )}
                    {isTopMatch && (
                        <div className="absolute top-3 left-3 bg-emerald-500 text-white text-[9px] font-black px-2 py-1 rounded-md shadow-lg flex items-center gap-1 uppercase tracking-wider">
                            <Star className="h-2.5 w-2.5 fill-current" /> Top Pick
                        </div>
                    )}
                </div>
                <CardContent className="p-4 flex-1 flex flex-col">
                    <div className="text-[9px] font-bold text-primary uppercase tracking-wider mb-1.5 line-clamp-1">
                        {course.category || 'Featured'}
                    </div>
                    <h3 className="text-[14px] font-black text-gray-900 line-clamp-2 group-hover:text-primary transition-colors flex-1 leading-snug mb-3">
                        {course.title}
                    </h3>

                    <div className="flex items-center justify-between pt-3 border-t border-gray-50 mt-auto">
                        <div className="flex items-center gap-2">
                            <div className="h-6 w-6 rounded-full bg-gray-100 border border-white shadow-sm flex items-center justify-center shrink-0 text-[8px] font-bold text-gray-500">
                                {course.instructor?.[0] || 'E'}
                            </div>
                            <p className="text-[10px] text-gray-600 font-medium truncate max-w-[80px]">
                                {course.instructor || 'EduWala'}
                            </p>
                        </div>
                        <div className="text-xs font-black text-gray-900">
                            ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€¦Ã‚Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¹{course.price}
                        </div>
                    </div>
                </CardContent>
            </Card>
        </Link>
    );
}