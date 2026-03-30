"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BookOpen, Trophy, Clock, Zap, PlayCircle, ChevronRight, Sparkles, TrendingUp, MoreVertical, Star, Calendar, Globe } from "lucide-react";
import { useEffect, useState } from "react";
import { studentService, StudentStats, Enrollment } from "@/services/student.service";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import { fadeInUp, staggerContainer } from "@/lib/animations";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import Image from "next/image";

export default function UserDashboard() {
    const { data: session, status } = useSession();
    const router = useRouter();

    const [stats, setStats] = useState<StudentStats>({
        currentCourses: 0,
        aiTestsTaken: 0,
        certificationCredits: 0,
        certificatesEarned: 0,
        learningHours: 0
    });
    const [courses, setCourses] = useState<Enrollment[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [featuredCourse, setFeaturedCourse] = useState<any>(null);
    const [abroadCourses, setAbroadCourses] = useState<any[]>([]);
    const [showAbroadRecommendations, setShowAbroadRecommendations] = useState(false);

    const userId = session?.user?.id;

    useEffect(() => {
        if (status === "unauthenticated") {
            router.push("/login");
            return;
        }

        if (status === "authenticated" && userId) {
            const fetchDashboardData = async () => {
                try {
                    const [statsData, coursesData, featuredData, testReports] = await Promise.all([
                        studentService.getStats(userId as string),
                        studentService.getEnrolledCourses(userId as string),
                        studentService.getFeaturedCourses(),
                        studentService.getTestReports(userId as string)
                    ]);
                    setStats(statsData);
                    setCourses(coursesData);
                    setFeaturedCourse(featuredData);

                    // Determine if the AI analyzer suggests abroad opportunities
                    let suggestsAbroad = false;
                    if (testReports && testReports.length > 0) {
                        const latestReport = testReports[0];
                        const combinedText = (JSON.stringify(latestReport.analysisData || {}) + " " + (latestReport.analysis || "")).toLowerCase();
                        const abroadKeywords = ['abroad', 'ielts', 'toefl', 'gre', 'global', 'overseas', 'international', 'study abroad'];
                        suggestsAbroad = abroadKeywords.some(kw => combinedText.includes(kw));

                        // If user has taken a diagnostic test, we gently recommend Abroad Ops if no strict keywords match
                        if (!suggestsAbroad && testReports.length > 0) {
                            suggestsAbroad = true;
                        }
                    }

                    if (suggestsAbroad) {
                        const abroadData = await studentService.getAbroadOpportunityCourses();
                        setAbroadCourses(abroadData || []);
                        setShowAbroadRecommendations(true);
                    }
                } catch (error) {
                    console.error("Failed to fetch dashboard data", error);
                } finally {
                    setIsLoading(false);
                }
            };
            fetchDashboardData();

            // Listen for credit updates
            window.addEventListener("creditsUpdated", fetchDashboardData);
            return () => window.removeEventListener("creditsUpdated", fetchDashboardData);
        }
    }, [status, userId, router]);

    // Enhanced Mock Data for SVG Chart
    const activityPoints = [20, 45, 30, 80, 55, 90, 70];
    const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
    const maxVal = 100;

    // Generate SVG path for smooth curve
    const getPath = (points: number[], width: number, height: number) => {
        if (points.length < 2) return "";
        const stepX = width / (points.length - 1);
        const data = points.map((p, i) => ({ x: i * stepX, y: height - (p / maxVal) * height }));

        let path = `M ${data[0].x} ${data[0].y}`;
        for (let i = 0; i < data.length - 1; i++) {
            const x_mid = (data[i].x + data[i + 1].x) / 2;
            path += ` Q ${x_mid} ${data[i].y}, ${x_mid} ${(data[i].y + data[i + 1].y) / 2} T ${data[i + 1].x} ${data[i + 1].y}`;
        }
        return path;
    };

    const statCards = [
        {
            title: "Courses in Progress",
            value: stats.currentCourses.toString(),
            icon: BookOpen,
            color: "text-blue-600",
            bg: "bg-blue-50/50",
            border: "border-blue-100",
            trend: "+1 this week"
        },
        {
            title: "Certificates Earned",
            value: (stats.certificatesEarned ?? 0).toString(),
            icon: Trophy,
            color: "text-amber-500",
            bg: "bg-amber-50/50",
            border: "border-amber-100",
            trend: "Top 5%"
        },
        {
            title: "Credits / Skill Points",
            value: (stats.certificationCredits ?? 0).toString(),
            icon: Zap,
            color: "text-purple-500",
            bg: "bg-purple-50/50",
            border: "border-purple-100",
            trend: "Ready to use"
        },
        {
            title: "Learning Hours",
            value: (stats.learningHours ?? 0).toString(),
            icon: Clock,
            color: "text-emerald-500",
            bg: "bg-emerald-50/50",
            border: "border-emerald-100",
            trend: "+2.5h today"
        },
    ];

    return (
        <motion.div
            initial="initial"
            animate="animate"
            variants={staggerContainer}
            className="space-y-5 p-4 md:p-6 max-w-350 mx-auto"
        >
            {/* Header Section */}
            <motion.div variants={fadeInUp} className="flex flex-col md:flex-row md:items-end justify-between gap-4 relative z-10">
                <div>
                    <div className="flex items-center gap-2 mb-1">
                        <div className="h-1 w-6 bg-primary rounded-full" />
                        <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Dashboard</span>
                    </div>
                    <h1 className="text-xl md:text-2xl font-black text-gray-900 tracking-tight leading-tight">
                        Welcome back, <span className="text-transparent bg-clip-text bg-linear-to-r from-primary to-blue-600">{session?.user?.name?.split(' ')[0] || 'Scholar'}</span>!
                    </h1>
                    <p className="text-xs text-muted-foreground mt-1 font-medium max-w-lg">
                        It&apos;s great to see you again. Check out your latest progress and recommendations below.
                    </p>
                </div>
                <div className="flex items-center gap-2">
                    <Button variant="outline" size="sm" className="hidden md:flex gap-2 rounded-lg h-8 border-gray-200 font-bold hover:bg-gray-50 hover:text-primary transition-colors shadow-sm text-xs">
                        <Calendar className="h-3 w-3 text-gray-500" /> My Schedule
                    </Button>
                    <Link href="/explore">
                        <Button size="sm" className="rounded-lg h-8 px-4 bg-primary text-white hover:bg-primary/90 shadow-md shadow-primary/20 font-bold transition-all hover:-translate-y-0.5 text-xs">
                            <Sparkles className="mr-2 h-3.5 w-3.5" /> Explore Recommendations
                        </Button>
                    </Link>
                </div>
            </motion.div>

            {/* Stats Grid */}
            <motion.div variants={staggerContainer} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
                {statCards.map((stat, index) => (
                    <motion.div key={index} variants={fadeInUp}>
                        <Card className={`border ${stat.border} shadow-[0_1px_5px_-2px_rgba(0,0,0,0.05)] bg-white rounded-xl hover:shadow-md hover:-translate-y-0.5 transition-all duration-300 overflow-hidden relative group h-full`}>
                            <div className={`absolute -right-6 -top-6 w-16 h-16 rounded-full ${stat.bg} opacity-50 blur-xl group-hover:scale-125 transition-transform duration-700`} />

                            <CardContent className="p-3.5 relative z-10">
                                <div className="flex justify-between items-start mb-2">
                                    <div className={`w-8 h-8 rounded-lg ${stat.bg} flex items-center justify-center border border-white/50 shadow-sm`}>
                                        <stat.icon className={`h-4 w-4 ${stat.color} drop-shadow-sm`} />
                                    </div>
                                    <div className="flex items-center gap-1 text-[9px] font-bold text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded-full border border-emerald-100/50">
                                        <TrendingUp className="h-2.5 w-2.5" /> {stat.trend}
                                    </div>
                                </div>
                                <div className="space-y-0.5">
                                    <h3 className="text-xl font-black text-gray-900 tracking-tight">{isLoading ? "-" : stat.value}</h3>
                                    <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wide">{stat.title}</p>
                                </div>
                            </CardContent>
                        </Card>
                    </motion.div>
                ))}
            </motion.div>

            {/* Main Content Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                {/* Left Column (Main) */}
                <div className="lg:col-span-8 space-y-5">
                    {/* Activity Chart Section - Custom SVG */}
                    <motion.div variants={fadeInUp}>
                        <Card className="border-none shadow-sm bg-white rounded-[20px] overflow-hidden">
                            <CardHeader className="flex flex-row items-center justify-between px-5 py-3.5 pb-0">
                                <div>
                                    <CardTitle className="text-[15px] font-bold text-gray-900">Learning Activity</CardTitle>
                                    <p className="text-[11px] text-gray-500 font-medium">Your daily focus time</p>
                                </div>
                                <select className="text-[11px] font-bold text-primary bg-primary/5 px-2 py-1 rounded-md border-none outline-none cursor-pointer hover:bg-primary/10 transition-colors">
                                    <option>This Week</option>
                                    <option>Last Week</option>
                                </select>
                            </CardHeader>
                            <CardContent className="p-5 pt-3">
                                <div className="h-44 w-full relative">
                                    {/* Grid Lines */}
                                    <div className="absolute inset-0 flex flex-col justify-between text-[10px] text-gray-300 pointer-events-none">
                                        {[100, 75, 50, 25, 0].map(val => (
                                            <div key={val} className="border-b border-gray-100 w-full h-0 flex items-center">
                                            </div>
                                        ))}
                                    </div>

                                    {/* SVG Chart */}
                                    <svg viewBox="0 0 1000 200" className="w-full h-full overflow-visible" preserveAspectRatio="none">
                                        <defs>
                                            <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
                                                <stop offset="0%" stopColor="var(--color-primary)" stopOpacity="0.3" />
                                                <stop offset="100%" stopColor="var(--color-primary)" stopOpacity="0" />
                                            </linearGradient>
                                        </defs>
                                        <path
                                            d={`${getPath(activityPoints, 1000, 200)} L 1000 200 L 0 200 Z`}
                                            fill="url(#chartGradient)"
                                            className="transition-all duration-1000 ease-in-out"
                                        />
                                        <path
                                            d={getPath(activityPoints, 1000, 200)}
                                            fill="none"
                                            stroke="var(--color-primary)"
                                            strokeWidth="2.5"
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            className="drop-shadow-sm transition-all duration-1000 ease-in-out"
                                        />

                                        {/* Points */}
                                        {activityPoints.map((p, i) => {
                                            const x = i * (1000 / (activityPoints.length - 1));
                                            const y = 200 - (p / maxVal) * 200;
                                            return (
                                                <g key={i} className="group cursor-pointer">
                                                    <circle cx={x} cy={y} r="3.5" className="fill-white stroke-primary stroke-[2px] transition-all duration-300 group-hover:r-5" />
                                                    <foreignObject x={x - 20} y={y - 35} width="40" height="30" className="opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                                                        <div className="bg-gray-900 text-white text-[9px] font-bold py-0.5 px-1.5 rounded text-center shadow-lg">
                                                            {p}m
                                                        </div>
                                                    </foreignObject>
                                                </g>
                                            )
                                        })}
                                    </svg>
                                </div>
                                <div className="flex justify-between mt-2 px-2">
                                    {days.map((day, i) => (
                                        <span key={i} className="text-[10px] font-bold text-gray-400 uppercase tracking-wider text-center" style={{ width: '14%' }}>
                                            {day}
                                        </span>
                                    ))}
                                </div>
                            </CardContent>
                        </Card>
                    </motion.div>

                    {/* Active Courses List */}
                    <motion.div variants={fadeInUp}>
                        <div className="flex items-center justify-between mb-3">
                            <h2 className="text-base font-bold text-gray-900">Continue Learning</h2>
                            <Link href="/my-learning" className="text-[11px] font-bold text-primary hover:underline decoration-2 underline-offset-4">View All</Link>
                        </div>
                        <div className="space-y-2.5">
                            {isLoading ? (
                                [1, 2].map(i => <div key={i} className="h-16 bg-gray-50 animate-pulse rounded-xl" />)
                            ) : courses.length > 0 ? (
                                courses.slice(0, 3).map((enrollment, index) => (
                                    <div key={enrollment.id} className="group flex items-center gap-3 p-2.5 bg-white border border-gray-100 rounded-2xl hover:shadow-sm hover:border-primary/20 transition-all duration-300 relative overflow-hidden">
                                        <div className="h-14 w-20 rounded-lg bg-gray-50 overflow-hidden relative shrink-0 shadow-sm">
                                            {enrollment.course.thumbnail ? (
                                                <Image src={enrollment.course.thumbnail} width={80} height={56} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" alt={enrollment.course.title} />
                                            ) : (
                                                <div className="w-full h-full flex items-center justify-center bg-primary/5">
                                                    <PlayCircle className="h-5 w-5 text-primary/20" />
                                                </div>
                                            )}
                                            {/* Progress Overlay */}
                                            <div className="absolute inset-x-0 bottom-0 h-0.5 bg-gray-200">
                                                <div className="h-full bg-primary" style={{ width: `${enrollment.course.progress?.[0]?.progressPercent || 0}%` }} />
                                            </div>
                                        </div>

                                        <div className="flex-1 min-w-0">
                                            <div className="flex justify-between items-start mb-0.5">
                                                <div>
                                                    <p className="text-[9px] font-bold text-primary uppercase tracking-wider mb-0">Module {index + 1}</p>
                                                    <h3 className="text-[13px] font-bold text-gray-900 truncate group-hover:text-primary transition-colors">{enrollment.course.title}</h3>
                                                </div>
                                                <Button size="icon" variant="ghost" className="h-6 w-6 -mr-1 text-gray-300 hover:text-gray-900">
                                                    <MoreVertical className="h-3 w-3" />
                                                </Button>
                                            </div>
                                            <div className="flex items-center gap-2.5 text-[10px] font-medium text-gray-500">
                                                <span className="flex items-center gap-1"><Clock className="h-2.5 w-2.5" /> 2h 45m left</span>
                                                <span className="flex items-center gap-1"><BookOpen className="h-2.5 w-2.5" /> {enrollment.course.sections?.reduce((acc, curr) => acc + (curr.lessons?.length || 0), 0) || 0} Lessons</span>
                                            </div>
                                        </div>

                                        <Link href={`/courses/${enrollment.course.id}`} className="shrink-0">
                                            <Button size="icon" className="h-8 w-8 rounded-full bg-primary text-white shadow-md shadow-primary/20 hover:scale-105 hover:bg-primary/90 transition-all">
                                                <PlayCircle className="h-3.5 w-3.5 fill-current" />
                                            </Button>
                                        </Link>
                                    </div>
                                ))
                            ) : (
                                <div className="text-center p-5 bg-white rounded-2xl border border-dashed border-gray-200">
                                    <div className="h-10 w-10 bg-blue-50 text-blue-500 rounded-full flex items-center justify-center mx-auto mb-2">
                                        <BookOpen className="h-5 w-5" />
                                    </div>
                                    <h3 className="text-[13px] font-bold text-gray-900 mb-0.5">Start your journey</h3>
                                    <p className="text-[11px] text-gray-500 mb-3 max-w-xs mx-auto">Explore our catalog to find your first course.</p>
                                    <Link href="/courses">
                                        <Button size="sm" className="rounded-lg px-4 h-8 text-xs font-bold shadow-sm">Browse Catalog</Button>
                                    </Link>
                                </div>
                            )}
                        </div>
                    </motion.div>

                    {/* Abroad Recommendations - Explore Section */}
                    {showAbroadRecommendations && abroadCourses.length > 0 && (
                        <motion.div variants={fadeInUp} className="mt-8 pt-4 border-t border-gray-100">
                            <div className="flex items-center justify-between mb-3">
                                <div className="flex items-center gap-2">
                                    <h2 className="text-base font-black text-gray-900">Explore Abroad Opportunities</h2>
                                    <span className="bg-primary/10 text-primary text-[9px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1 shadow-sm">
                                        <Sparkles className="h-2.5 w-2.5" /> Recommended by AI
                                    </span>
                                </div>
                                <Link href="/global-education/destinations" className="text-[11px] font-bold text-primary hover:underline decoration-2 underline-offset-4 flex items-center gap-1">
                                    All Destinations <ChevronRight className="h-3 w-3" />
                                </Link>
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                {abroadCourses.slice(0, 4).map((course, index) => (
                                    <Link href={`/courses/${course.id}`} key={course.id} className="block group">
                                        <Card className="border border-gray-100 shadow-sm hover:shadow-md hover:border-primary/30 transition-all duration-300 rounded-2xl overflow-hidden h-full flex flex-col bg-white">
                                            <div className="h-32 w-full bg-gray-50 relative overflow-hidden shrink-0">
                                                {course.thumbnail ? (
                                                    <Image src={course.thumbnail} width={400} height={225} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" alt={course.title} />
                                                ) : (
                                                    <div className="w-full h-full flex items-center justify-center bg-blue-50">
                                                        <Globe className="h-10 w-10 text-blue-200" />
                                                    </div>
                                                )}
                                                <div className="absolute top-2 right-2 bg-white/95 backdrop-blur-sm text-xs font-black px-2 py-1 rounded-md shadow-sm text-gray-900">
                                                    ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã¢â‚¬Â¦Ãƒâ€šÃ‚Â¡ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¹{course.price}
                                                </div>
                                            </div>
                                            <CardContent className="p-3 flex-1 flex flex-col">
                                                <div className="text-[9px] font-bold text-primary uppercase tracking-wider mb-1">
                                                    {course.category || 'Study Abroad'}
                                                </div>
                                                <h3 className="text-sm font-bold text-gray-900 line-clamp-2 group-hover:text-primary transition-colors flex-1 leading-snug">
                                                    {course.title}
                                                </h3>
                                                <div className="flex items-center justify-between mt-2 pt-2 border-t border-gray-50">
                                                    <p className="text-[10px] text-gray-500 font-medium truncate">
                                                        {course.instructor || 'EduWala Expert'}
                                                    </p>
                                                    <span className="text-[10px] font-bold text-primary flex items-center gap-0.5">
                                                        Explore <ChevronRight className="h-2.5 w-2.5" />
                                                    </span>
                                                </div>
                                            </CardContent>
                                        </Card>
                                    </Link>
                                ))}
                            </div>
                        </motion.div>
                    )}
                </div>

                {/* Right Column (Side) */}
                <div className="lg:col-span-4 space-y-5">
                    {/* Premium Card */}
                    <motion.div variants={fadeInUp}>
                        <Card className="border-none shadow-lg shadow-blue-900/5 bg-linear-to-br from-[#2D2B5A] to-[#1a1936] text-white rounded-[20px] overflow-hidden relative min-h-55 flex flex-col justify-between">
                            {/* Abstract Shapes */}
                            <div className="absolute top-0 right-0 w-48 h-48 bg-primary/30 rounded-full blur-[50px] -mr-12 -mt-12 pointer-events-none" />
                            <div className="absolute bottom-0 left-0 w-24 h-24 bg-purple-500/20 rounded-full blur-2xl -ml-6 -mb-6 pointer-events-none" />

                            <CardContent className="p-5 relative z-10 h-full flex flex-col">
                                <div className="flex items-center gap-2 text-amber-300 text-[9px] font-black uppercase tracking-widest mb-2">
                                    <span className="flex h-1.5 w-1.5 rounded-full bg-amber-400 animate-pulse" />
                                    Daily Pick
                                </div>

                                <div className="space-y-1.5 mb-3">
                                    <h3 className="text-lg font-black leading-tight">
                                        {featuredCourse ? featuredCourse.title : "Mastering UI Motion Design"}
                                    </h3>
                                    <p className="text-white/70 text-[11px] font-medium leading-relaxed line-clamp-2">
                                        {featuredCourse ? featuredCourse.description : "Learn to create fluid, engaging interfaces with Framer Motion."}
                                    </p>
                                </div>

                                <div className="mt-auto space-y-3">
                                    <div className="flex items-center gap-2.5">
                                        <div className="flex -space-x-1.5">
                                            {[1, 2, 3].map(i => (
                                                <div key={i} className="w-6 h-6 rounded-full border border-[#2D2B5A] bg-white/10 backdrop-blur-sm flex items-center justify-center text-[8px] font-bold">
                                                    U{i}
                                                </div>
                                            ))}
                                        </div>
                                        <div className="text-[10px] font-bold text-white/90">
                                            +{featuredCourse?._count?.enrollments || '1.2k'} joined
                                        </div>
                                    </div>

                                    <Link href={featuredCourse ? `/courses/${featuredCourse.id}` : "/courses"}>
                                        <Button className="w-full bg-white text-[#2D2B5A] hover:bg-white/90 font-black rounded-lg h-9 shadow-lg shadow-black/20 text-xs">
                                            {featuredCourse ? "View Course" : "Start Learning"}
                                        </Button>
                                    </Link>
                                </div>
                            </CardContent>
                        </Card>
                    </motion.div>

                    {/* Achievements / Badges */}
                    <motion.div variants={fadeInUp}>
                        <Card className="border-none shadow-sm bg-white rounded-[20px] overflow-hidden">
                            <CardHeader className="p-4 pb-2 flex flex-row items-center justify-between">
                                <CardTitle className="text-[15px] font-bold text-gray-900">Achievements</CardTitle>
                                <Link href="/profile" className="text-[10px] font-bold text-gray-400 hover:text-primary transition-colors">See All</Link>
                            </CardHeader>
                            <CardContent className="p-4 pt-1">
                                <div className="grid grid-cols-1 gap-2">
                                    {[
                                        { icon: Star, color: "text-amber-500", bg: "bg-amber-100", label: "Fast Learner", desc: "Completed 3 lessons in 1h" },
                                        { icon: Trophy, color: "text-orange-500", bg: "bg-orange-100", label: "Top 10%", desc: "Scored in top 10% of class" },
                                        { icon: Zap, color: "text-purple-500", bg: "bg-purple-100", label: "7 Day Streak", desc: "Learning every day!" },
                                    ].map((badge, i) => (
                                        <div key={i} className="flex items-center gap-3 p-2 rounded-lg hover:bg-gray-50 transition-colors cursor-pointer group">
                                            <div className={`h-9 w-9 rounded-lg ${badge.bg} flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform`}>
                                                <badge.icon className={`h-4 w-4 ${badge.color}`} />
                                            </div>
                                            <div>
                                                <h4 className="font-bold text-gray-900 text-[11px]">{badge.label}</h4>
                                                <p className="text-muted-foreground text-[10px] font-medium">{badge.desc}</p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </CardContent>
                        </Card>
                    </motion.div>
                </div>
            </div>
        </motion.div>
    );
}