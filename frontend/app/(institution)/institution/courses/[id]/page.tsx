"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useParams, useRouter } from "next/navigation";
import { 
    ArrowLeft, 
    BookOpen, 
    Users, 
    TrendingUp, 
    CreditCard, 
    Calendar,
    Edit2,
    Eye,
    Settings,
    ShieldCheck,
    GraduationCap,
    Clock,
    BarChart3
} from "lucide-react";
import { 
    BarChart, 
    Bar, 
    XAxis, 
    YAxis, 
    CartesianGrid, 
    Tooltip, 
    ResponsiveContainer, 
    LineChart, 
    Line 
} from "recharts";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { format } from "date-fns";
import { motion } from "framer-motion";
import { fadeInUp, scaleIn, staggerContainer } from "@/lib/animations";
import institutionService from "@/services/institution.service";
import Image from "next/image";

const enrollmentTrend = [
    { day: "Mon", enrollments: 4 },
    { day: "Tue", enrollments: 7 },
    { day: "Wed", enrollments: 5 },
    { day: "Thu", enrollments: 12 },
    { day: "Fri", enrollments: 8 },
    { day: "Sat", enrollments: 3 },
    { day: "Sun", enrollments: 2 },
];

export default function CourseDetailsPage() {
    const params = useParams();
    const id = params?.id as string;
    const router = useRouter();
    const { data: session } = useSession();
    const [course, setCourse] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchCourse = async () => {
            const accessToken = (session as any)?.user?.accessToken || (session as any)?.accessToken;
            if (!accessToken) {
                setLoading(false);
                return;
            }

            try {
                const courses = await institutionService.getMyCourses(accessToken);
                const foundCourse = courses.find((c: any) => c.id === id);
                if (foundCourse) {
                    setCourse({
                        ...foundCourse,
                        revenue: (foundCourse.price || 0) * (foundCourse.studentsCount || 0),
                        rating: 4.8,
                        avgCompletion: "72%"
                    });
                } else {
                    toast.error("Course not found");
                    router.push("/institution/courses");
                }
            } catch (error) {
                console.error("Failed to fetch course details", error);
            } finally {
                setLoading(false);
            }
        };

        fetchCourse();
    }, [id, session, router]);

    if (loading) {
        return (
            <div className="space-y-8 animate-pulse p-4 md:p-0">
                <div className="h-48 bg-white border border-slate-100 rounded-[2.5rem]"></div>
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    <div className="lg:col-span-2 h-[400px] bg-white border border-slate-100 rounded-[2.5rem]"></div>
                    <div className="h-[400px] bg-white border border-slate-100 rounded-[2.5rem]"></div>
                </div>
            </div>
        );
    }

    if (!course) return null;

    return (
        <div className="space-y-8 font-sans selection:bg-primary/10">
            {/* Header / Back Link */}
            <motion.div 
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                className="flex items-center justify-between"
            >
                <div className="flex items-center gap-6">
                    <Button 
                        variant="ghost" 
                        size="icon" 
                        className="rounded-full bg-white shadow-sm border border-slate-100 h-10 w-10 hover:bg-slate-50 transition-all active:scale-95"
                        onClick={() => router.back()}
                    >
                        <ArrowLeft size={18} className="text-slate-400" />
                    </Button>
                    <div>
                        <div className="flex items-center gap-2 mb-1">
                            <h1 className="text-xl font-heading font-black text-slate-900 tracking-tight leading-none">{course.title}</h1>
                            <Badge className="bg-accent/10 text-accent border-none rounded-full px-2 py-0.5 text-[8px] font-black uppercase tracking-widest leading-none">Course Performance</Badge>
                        </div>
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">ID: {course.id} • Registered {format(new Date(course.createdAt), 'MMM dd, yyyy')}</p>
                    </div>
                </div>
                <div className="flex items-center gap-2">
                    <Button variant="outline" className="rounded-xl border-slate-200 text-slate-400 font-black text-[10px] uppercase tracking-widest h-9 px-4 hover:bg-slate-50">
                        <Edit2 size={14} className="mr-2" /> Edit Content
                    </Button>
                    <Button className="bg-primary hover:bg-primary-hover text-white rounded-xl gap-2 h-9 px-5 shadow-lg shadow-primary/10 text-[10px] font-black uppercase tracking-widest">
                        <BarChart3 size={14} /> Full Analytics
                    </Button>
                </div>
            </motion.div>

            {/* Course Hero Analytics */}
            <motion.div variants={scaleIn} initial="initial" animate="animate">
                <Card className="border border-slate-200/60 shadow-[0_32px_64px_-16px_rgba(0,0,0,0.05)] bg-white/90 backdrop-blur-2xl rounded-[2.5rem] overflow-hidden">
                    <div className="h-32 bg-slate-900 relative">
                        {course.thumbnail && (
                            <Image 
                                src={course.thumbnail.startsWith('http') ? course.thumbnail : `${process.env.NEXT_PUBLIC_API_URL}${course.thumbnail}`}
                                alt="Banner"
                                fill
                                className="object-cover opacity-30 grayscale"
                                unoptimized
                            />
                        )}
                        <div className="absolute inset-0 bg-gradient-to-t from-white to-transparent" />
                    </div>
                    <CardContent className="px-8 pb-8 -mt-16 relative z-10 flex flex-col md:flex-row items-end justify-between gap-8">
                        <div className="flex items-end gap-6">
                            <div className="h-32 w-32 rounded-[2rem] bg-white shadow-2xl border-4 border-white overflow-hidden flex items-center justify-center">
                                {course.thumbnail ? (
                                    <img src={course.thumbnail.startsWith('http') ? course.thumbnail : `${process.env.NEXT_PUBLIC_API_URL}${course.thumbnail}`} alt="Profile" className="object-cover h-full w-full" />
                                ) : (
                                    <BookOpen size={48} className="text-slate-100" />
                                )}
                            </div>
                            <div className="pb-2 space-y-1">
                                <Badge className={`bg-white/80 backdrop-blur-md shadow-sm border-none px-2 py-0.5 rounded-full text-[8px] font-black uppercase tracking-widest ${course.isApproved ? "text-accent" : "text-amber-500"}`}>
                                    {course.isApproved ? "Live on Platform" : "Awaiting Review"}
                                </Badge>
                                <h2 className="text-2xl font-heading font-black text-slate-900 tracking-tight">{course.category} Program</h2>
                            </div>
                        </div>
                        
                        <div className="flex items-center gap-4 pb-2">
                            <div className="text-right">
                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1">Total Impact</p>
                                <p className="text-xl font-heading font-black text-slate-900">₹{course.revenue?.toLocaleString() || "0"}</p>
                            </div>
                            <div className="h-8 w-px bg-slate-100" />
                            <div className="text-right">
                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1">Review Score</p>
                                <div className="flex items-center justify-end gap-1.5">
                                    <p className="text-xl font-heading font-black text-slate-900">{course.rating}</p>
                                    <TrendingUp size={16} className="text-accent" />
                                </div>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </motion.div>

            {/* Detailed Stats Grid */}
            <motion.div 
                variants={staggerContainer}
                initial="initial"
                animate="animate"
                className="grid grid-cols-1 lg:grid-cols-3 gap-8"
            >
                {/* Weekly Enrollment Chart */}
                <Card className="lg:col-span-2 border border-slate-200/60 shadow-[0_20px_40px_-12px_rgba(0,0,0,0.05)] bg-white/80 backdrop-blur-xl rounded-[2.5rem] overflow-hidden">
                    <CardHeader className="px-8 pt-8 pb-4">
                        <CardTitle className="text-sm font-black text-slate-900 uppercase tracking-widest">Enrollment Velocity</CardTitle>
                        <CardDescription className="text-xs font-bold text-slate-400">Weekly student onboarding snapshot.</CardDescription>
                    </CardHeader>
                    <CardContent className="px-8 pb-8">
                        <div className="h-[250px] w-full mt-4">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={enrollmentTrend}>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                                    <XAxis 
                                        dataKey="day" 
                                        axisLine={false} 
                                        tickLine={false} 
                                        tick={{fill: '#94a3b8', fontSize: 10, fontWeight: 700}}
                                        dy={10}
                                    />
                                    <YAxis 
                                        axisLine={false} 
                                        tickLine={false} 
                                        tick={{fill: '#94a3b8', fontSize: 10, fontWeight: 700}}
                                    />
                                    <Tooltip 
                                        cursor={{fill: '#f8fafc'}}
                                        contentStyle={{ backgroundColor: 'white', borderRadius: '12px', border: 'none', boxShadow: '0 20px 40px -12px rgba(0,0,0,0.1)' }}
                                    />
                                    <Bar dataKey="enrollments" fill="#4f46e5" radius={[6, 6, 0, 0]} barSize={32} />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </CardContent>
                </Card>

                {/* Key Performance Indicators */}
                <div className="space-y-6">
                    <Card className="border border-slate-200/60 shadow-[0_8px_16px_-6px_rgba(0,0,0,0.05)] bg-white/80 backdrop-blur-xl rounded-[2rem] overflow-hidden">
                        <CardContent className="p-6 space-y-4">
                            <div className="flex items-center gap-3">
                                <div className="h-9 w-9 bg-primary/5 rounded-xl flex items-center justify-center text-primary">
                                    <Users size={18} />
                                </div>
                                <div className="space-y-0.5">
                                    <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Enrolled Students</p>
                                    <p className="font-heading font-black text-slate-900 text-lg">{course.studentsCount}</p>
                                </div>
                            </div>
                            <div className="h-px bg-slate-50" />
                            <div className="flex items-center gap-3">
                                <div className="h-9 w-9 bg-accent/5 rounded-xl flex items-center justify-center text-accent">
                                    <TrendingUp size={18} />
                                </div>
                                <div className="space-y-0.5">
                                    <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Completion Rate</p>
                                    <p className="font-heading font-black text-slate-900 text-lg">{course.avgCompletion}</p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="border border-slate-200/60 shadow-[0_20px_40px_-12px_rgba(70,53,177,0.15)] bg-primary text-white rounded-[2rem] overflow-hidden relative group cursor-pointer">
                        <div className="absolute top-0 right-0 p-6 opacity-10 transform translate-x-2 -translate-y-2 group-hover:rotate-12 transition-transform duration-700">
                            <TrendingUp size={80} />
                        </div>
                        <CardContent className="p-6 relative z-10 space-y-4">
                            <div className="h-8 w-8 bg-white/20 rounded-lg flex items-center justify-center backdrop-blur-md border border-white/10 shadow-inner">
                                <Edit2 size={16} className="text-white" />
                            </div>
                            <div>
                                <h3 className="text-base font-heading font-black tracking-tight leading-snug">Campaign Optimization</h3>
                                <p className="text-white/60 text-[10px] font-bold uppercase tracking-widest mt-1">Boost enrollments by 12% today.</p>
                            </div>
                            <Button className="w-full bg-white text-primary hover:bg-slate-50 rounded-xl font-black text-[9px] uppercase tracking-[0.2em] h-10 transition-all">
                                Enhance Ad Flow
                            </Button>
                        </CardContent>
                    </Card>
                </div>
            </motion.div>
        </div>
    );
}
