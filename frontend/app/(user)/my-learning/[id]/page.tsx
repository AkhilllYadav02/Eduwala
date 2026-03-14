"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { studentService } from "@/services/student.service";
import adminService from "@/services/admin.service";
import { ICourse } from "@/types/course";
import { Loader2, ArrowLeft, PlayCircle, Info, CheckCircle2 } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { UserDetailsForm } from "@/components/user/UserDetailsForm";
import { CourseInquiryForm } from "@/components/student/CourseInquiryForm";

export default function CoursePlayerPage() {
    const params = useParams();
    const router = useRouter();
    const { data: session, status } = useSession();
    const [course, setCourse] = useState<ICourse | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [showDetailsForm, setShowDetailsForm] = useState(false);

    useEffect(() => {
        if (status === "unauthenticated") {
            router.push("/login");
            return;
        }

        const fetchCourse = async () => {
            if (!params?.id) return;
            try {
                const data = await adminService.getCourseById(params.id as string);
                setCourse(data);
                
                // Check if profile is complete
                if (session?.user?.id) {
                    const userData = await studentService.getStats(session.user.id);
                    // We check if basic fields are missing. For this demo, we'll check careerGoal or targetExam.
                    // Since getStats doesn't return full profile, we'll fetch full profile.
                    const profile = await studentService.updateProfile(session.user.id, {}); // Fetch profile with empty update or a new getProfile service
                }
                
                // For now, let's fetch profile using a new service method if needed, 
                // but studentService.updateProfile returns the updated user.
                const profileResponse = await studentService.updateProfile(session?.user?.id as string, {});
                
                if (!profileResponse.careerGoal || !profileResponse.targetExam) {
                    setShowDetailsForm(true);
                }
            } catch (error) {
                console.error("Failed to fetch course details", error);
            } finally {
                setIsLoading(false);
            }
        };

        if (session?.user?.id) {
            fetchCourse();
        }
    }, [params?.id, session?.user, status, router]);

    if (isLoading || status === "loading") {
        return (
            <div className="flex h-screen items-center justify-center bg-[#FDFDFF]">
                <div className="flex flex-col items-center gap-4">
                    <Loader2 className="h-12 w-12 animate-spin text-primary/20" />
                    <p className="text-xs font-black text-primary/40 uppercase tracking-widest">Initializing Learning Vector...</p>
                </div>
            </div>
        );
    }

    if (!course) {
        return (
            <div className="flex h-screen flex-col items-center justify-center gap-6 bg-[#FDFDFF] p-6 text-center">
                <div className="h-20 w-20 bg-red-50 rounded-3xl flex items-center justify-center mb-2">
                    <Info className="h-10 w-10 text-red-500" />
                </div>
                <div>
                    <h2 className="text-2xl font-black text-primary mb-2">Course Node Not Found</h2>
                    <p className="text-gray-400 max-w-xs font-medium">The designated learning vector is either restricted or does not exist.</p>
                </div>
                <Link href="/my-learning">
                    <Button variant="outline" className="font-bold border-gray-100 rounded-xl px-8 h-12 shadow-sm">
                        Return to Learning Hub
                    </Button>
                </Link>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#FDFDFF] flex flex-col">
            {/* Header / Nav */}
            <div className="h-16 md:h-20 bg-white border-b border-gray-100 flex items-center px-4 md:px-8 shrink-0 relative z-10">
                <Link href="/my-learning" className="h-10 w-10 flex items-center justify-center rounded-xl hover:bg-gray-50 transition-colors mr-4 group">
                    <ArrowLeft className="h-5 w-5 text-gray-400 group-hover:text-primary transition-colors" />
                </Link>
                <div className="flex-1 overflow-hidden">
                    <div className="flex items-center gap-2 mb-0.5">
                        <div className="h-1 bg-accent w-4 rounded-full" />
                        <span className="text-[9px] font-black text-primary/30 uppercase tracking-[0.2em]">{course.category}</span>
                    </div>
                    <h1 className="text-sm md:text-md font-black text-primary truncate tracking-tight">{course.title}</h1>
                </div>
                <div className="hidden md:flex items-center gap-4 ml-8 border-l border-gray-100 pl-8">
                    <div className="text-right">
                        <p className="text-[9px] font-black text-gray-300 uppercase tracking-widest mb-0.5">Session Status</p>
                        <div className="flex items-center gap-1.5 justify-end">
                            <div className="h-1.5 w-1.5 rounded-full bg-accent animate-pulse" />
                            <span className="text-[10px] font-bold text-primary">LIVE ECOSYSTEM</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Main Content Area */}
            <div className="flex-1 flex flex-col lg:flex-row overflow-hidden relative">
                {/* Background Glows */}
                <div className="absolute top-[20%] right-[-10%] w-[40%] h-[40%] rounded-full bg-accent/5 blur-[120px] pointer-events-none" />
                <div className="absolute bottom-[20%] left-[-10%] w-[40%] h-[40%] rounded-full bg-primary/5 blur-[120px] pointer-events-none" />

                {/* Video Column */}
                <div className="flex-1 overflow-y-auto p-4 md:p-8 custom-scrollbar relative z-10">
                    <div className="max-w-5xl mx-auto space-y-8">
                        {/* Video Player Card */}
                        <div className="aspect-video bg-slate-900 rounded-[32px] md:rounded-[48px] overflow-hidden shadow-2xl shadow-blue-900/10 border-8 border-white group relative">
                            {course.videoUrl ? (
                                <iframe
                                    src={course.videoUrl.replace("watch?v=", "embed/")}
                                    className="w-full h-full"
                                    allowFullScreen
                                    title={course.title}
                                />
                            ) : (
                                <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-[#0F172A] to-[#1E293B] gap-6 text-center p-8">
                                    <div className="h-20 w-20 rounded-full bg-white/5 flex items-center justify-center animate-pulse">
                                        <PlayCircle className="h-10 w-10 text-white/20" />
                                    </div>
                                    <div>
                                        <h3 className="text-white font-black text-xl mb-2">Video Stream Offline</h3>
                                        <p className="text-white/40 text-sm max-w-xs font-medium mx-auto">This course node does not currently have an active video stream attached.</p>
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Title and Meta */}
                        <div className="bg-white rounded-[32px] p-8 border border-gray-50 shadow-sm relative overflow-hidden">
                            <div className="absolute top-0 right-0 p-8 opacity-[0.03] rotate-12 pointer-events-none">
                                <PlayCircle className="h-32 w-32 text-primary" />
                            </div>
                            
                            <div className="relative z-10">
                                <div className="flex flex-wrap items-center gap-3 mb-6">
                                    <div className="px-4 py-1.5 rounded-full bg-accent/10 border border-accent/20 text-accent text-[9px] font-black uppercase tracking-widest">
                                        Core Module
                                    </div>
                                    <div className="px-4 py-1.5 rounded-full bg-primary/5 border border-primary/10 text-primary text-[9px] font-black uppercase tracking-widest">
                                        High Definition
                                    </div>
                                </div>
                                <h2 className="text-2xl md:text-3xl font-black text-primary mb-4 leading-tight tracking-tight">{course.title}</h2>
                                <p className="text-gray-400 font-medium leading-relaxed max-w-3xl mb-8">
                                    {course.description}
                                </p>
                                
                                <div className="grid grid-cols-2 md:grid-cols-4 gap-6 pt-8 border-t border-gray-50">
                                    <div>
                                        <p className="text-[9px] font-black text-gray-300 uppercase tracking-widest mb-1">Instructor</p>
                                        <p className="text-sm font-bold text-primary">{course.instructor}</p>
                                    </div>
                                    <div>
                                        <p className="text-[9px] font-black text-gray-300 uppercase tracking-widest mb-1">Duration</p>
                                        <p className="text-sm font-bold text-primary">{course.duration || "Self-Paced"}</p>
                                    </div>
                                    <div>
                                        <p className="text-[9px] font-black text-gray-300 uppercase tracking-widest mb-1">Status</p>
                                        <div className="flex items-center gap-1.5">
                                            <CheckCircle2 className="h-3.5 w-3.5 text-accent" />
                                            <span className="text-sm font-bold text-primary">In Progress</span>
                                        </div>
                                    </div>
                                    <div>
                                        <p className="text-[9px] font-black text-gray-300 uppercase tracking-widest mb-1">Protocol</p>
                                        <p className="text-sm font-bold text-primary">Active Learning</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Sidebar (Optional - for future sections/notes) */}
                <div className="hidden xl:block w-96 border-l border-gray-100 bg-white/50 backdrop-blur-md p-8 overflow-y-auto">
                    <div className="space-y-8">
                        <div>
                            <div className="flex items-center justify-between mb-6">
                                <h3 className="font-black text-lg text-primary tracking-tight">Your <span className="text-accent">Vectors.</span></h3>
                                <span className="text-[9px] font-black text-gray-300 uppercase tracking-widest">85% COMPLETE</span>
                            </div>
                            <div className="space-y-4">
                                <div className="p-4 rounded-2xl bg-white border border-gray-100 shadow-sm flex items-center gap-4 group cursor-pointer hover:border-accent/20 transition-all">
                                    <div className="h-10 w-10 rounded-xl bg-accent flex items-center justify-center text-white shrink-0 group-hover:scale-110 transition-transform">
                                        <PlayCircle className="h-5 w-5" />
                                    </div>
                                    <div className="flex-1 overflow-hidden">
                                        <p className="text-[10px] font-black text-gray-300 uppercase tracking-widest mb-0.5">Now Playing</p>
                                        <p className="text-xs font-bold text-primary truncate">{course.title}</p>
                                    </div>
                                </div>
                                <div className="p-4 rounded-2xl bg-gray-50/50 border border-transparent opacity-50 flex items-center gap-4 group grayscale cursor-not-allowed">
                                    <div className="h-10 w-10 rounded-xl bg-gray-300 flex items-center justify-center text-white shrink-0">
                                        <PlayCircle className="h-5 w-5" />
                                    </div>
                                    <div className="flex-1 overflow-hidden">
                                        <p className="text-[10px] font-black text-gray-300 uppercase tracking-widest mb-0.5">Next Module</p>
                                        <p className="text-xs font-bold text-primary truncate">Advanced Diagnostic Overview</p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Course Inquiry Form */}
                        <CourseInquiryForm courseId={course.id} />
                        
                        <div className="p-6 rounded-[32px] bg-primary text-white space-y-4 relative overflow-hidden">
                            <div className="absolute top-[-20%] right-[-20%] w-[60%] h-[60%] rounded-full bg-accent/20 blur-[40px]" />
                            <h4 className="text-sm font-black tracking-tight relative z-10">AI Diagnostic <span className="text-accent">Ready.</span></h4>
                            <p className="text-[11px] font-medium text-white/60 leading-relaxed relative z-10">
                                Complete this module to unlock your specialized AI Assessment and receive trajectory optimization.
                            </p>
                            <Button className="w-full bg-white text-primary hover:bg-white/90 font-black text-[10px] h-10 rounded-xl relative z-10 uppercase tracking-widest">
                                View Assessment
                            </Button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Profile Detail Form Popup */}
            <UserDetailsForm
                userId={session?.user?.id as string}
                isOpen={showDetailsForm}
                onClose={() => setShowDetailsForm(false)}
                onSuccess={() => setShowDetailsForm(false)}
            />
        </div>
    );
}
