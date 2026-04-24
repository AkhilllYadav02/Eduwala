"use client";

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
    BrainCircuit, 
    TrendingUp, 
    ChevronRight, 
    Calendar, 
    AlertCircle, 
    Zap, 
    Sparkles,
    Star,
    ArrowRight,
    BarChart3,
    Timer,
    Target,
    XCircle,
    LayoutDashboard,
    History
} from "lucide-react";
import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { studentService } from "@/services/student.service";
import { toast } from "sonner";
import { HolisticAnalysis } from "@/components/student/HolisticAnalysis";
import { 
    BarChart, 
    Bar, 
    XAxis, 
    YAxis, 
    CartesianGrid, 
    Tooltip, 
    ResponsiveContainer, 
    Cell 
} from "recharts";

interface TestReport {
    id: string;
    score: number;
    total: number;
    analysis?: string;
    analysisData?: {
        summary: string;
        weakAreas: string[];
        strongAreas: string[];
        learningStyle: string;
        suggestedCourse: string;
        courseReason: string;
        operationalInsights?: string;
    };
    createdAt: string;
    test?: { category: string; title: string };
    suggestedCourse?: { id: string; title: string };
    suggestedCourseId?: string;
    details?: Array<{
        isCorrect: boolean;
        timeTaken: number;
        question: {
            question: string;
            topic: string;
        };
    }>;
}

export default function DiagnosticsPage() {
    const { data: session, status } = useSession();
    const router = useRouter();
    const [reports, setReports] = useState<TestReport[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isInitializing, setIsInitializing] = useState(false);

    useEffect(() => {
        if (status === "authenticated" && session?.user?.id) {
            const userId = session.user.id;
            const fetchReports = async () => {
                try {
                    const data = await studentService.getTestReports(userId);
                    setReports(Array.isArray(data) ? data : []);
                } catch (error) {
                    console.error("Failed to fetch test reports", error);
                    setReports([]);
                } finally {
                    setIsLoading(false);
                }
            };
            fetchReports();
        } else if (status === "unauthenticated") {
            setIsLoading(false);
        }
    }, [status, session]);

    const handleInitializeFreshScan = async () => {
        setIsInitializing(true);
        router.push('/mock-test');
    };

    if (isLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-white">
                <div className="flex flex-col items-center gap-4">
                    <div className="h-12 w-12 border-4 border-accent border-t-transparent rounded-full animate-spin" />
                    <p className="font-black text-primary uppercase tracking-widest text-xs">Syncing Performance Data...</p>
                </div>
            </div>
        );
    }

    const latestReport = reports[0];
    const avgScore = reports.length > 0 ? Math.round(reports.reduce((acc, r) => acc + r.score, 0) / reports.length) : 0;
    const totalQuestions = reports.reduce((acc, r) => acc + (r.details?.length || 0), 0);

    return (
        <div className="min-h-screen bg-[#F8FAFC] pb-20">
            {/* Premium Header */}
            <div className="bg-white border-b border-gray-100 pt-12 pb-24 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-[40%] h-full bg-accent/5 skew-x-[-20deg] translate-x-[20%] blur-3xl" />
                <div className="container px-4 md:px-6 relative z-10">
                    <div className="flex flex-col md:flex-row md:items-end justify-between gap-8">
                        <div className="space-y-4">
                            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-accent/10 border border-accent/20">
                                <Sparkles className="h-3 w-3 text-accent" />
                                <span className="text-[10px] font-black text-accent uppercase tracking-widest">Neural Insights Engine</span>
                            </div>
                            <h1 className="text-4xl md:text-5xl font-black text-primary tracking-tight">
                                Your AI <span className="text-accent italic">Performance</span> Dashboard
                            </h1>
                            <p className="text-gray-400 font-medium max-w-xl text-sm md:text-base">
                                Real-time cognitive mapping and skill trajectory analysis across your diagnostic history.
                            </p>
                        </div>
                        <div className="flex items-center gap-3">
                            <Button 
                                onClick={handleInitializeFreshScan}
                                className="bg-primary hover:bg-primary/90 text-white rounded-2xl h-14 px-8 font-black text-xs uppercase tracking-widest shadow-xl shadow-primary/20 transition-all hover:scale-[1.02]"
                            >
                                <Zap className="mr-2 h-4 w-4" /> New Diagnostic
                            </Button>
                        </div>
                    </div>
                </div>
            </div>

            <div className="container px-4 md:px-6 -mt-16 relative z-20 space-y-8">
                {/* Global Stats Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    {[
                        { label: "Avg Mastery", value: `${avgScore}%`, icon: Target, color: "text-emerald-500", bg: "bg-emerald-50" },
                        { label: "Tests Taken", value: reports.length, icon: History, color: "text-blue-500", bg: "bg-blue-50" },
                        { label: "Total Questions", value: totalQuestions, icon: BrainCircuit, color: "text-purple-500", bg: "bg-purple-50" },
                        { label: "Rank Percentile", value: "94th", icon: TrendingUp, color: "text-amber-500", bg: "bg-amber-50" },
                    ].map((stat, i) => (
                        <Card key={i} className="border-none shadow-[0_10px_30px_-5px_rgba(0,0,0,0.05)] rounded-[32px] p-6 bg-white transition-all hover:translate-y-[-4px]">
                            <div className="flex items-center gap-4">
                                <div className={`h-12 w-12 ${stat.bg} rounded-2xl flex items-center justify-center`}>
                                    <stat.icon className={`h-6 w-6 ${stat.color}`} />
                                </div>
                                <div>
                                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">{stat.label}</p>
                                    <h4 className="text-2xl font-black text-primary">{stat.value}</h4>
                                </div>
                            </div>
                        </Card>
                    ))}
                </div>

                {reports.length > 0 ? (
                    <div className="max-w-4xl mx-auto space-y-8">
                        {/* Latest Result Featured Card */}
                        <Card className="border-none shadow-[0_30px_60px_-15px_rgba(0,0,0,0.08)] rounded-[40px] overflow-hidden bg-white group">
                            <div className="flex flex-col md:flex-row">
                                <div className="p-8 md:p-12 bg-primary text-white flex flex-col justify-between md:w-[35%] relative overflow-hidden">
                                    <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-3xl" />
                                    <div className="space-y-6 relative z-10">
                                        <div className="inline-block px-3 py-1 rounded-full bg-white/10 text-accent text-[8px] font-black uppercase tracking-widest">Latest Session</div>
                                        <div className="space-y-1">
                                            <h3 className="text-5xl font-black leading-none">{latestReport.score}%</h3>
                                            <p className="text-white/40 text-[10px] font-black uppercase tracking-widest">Aggregate Score</p>
                                        </div>
                                        <Badge className="bg-accent/20 text-accent border-none rounded-full px-4 py-1.5 text-[9px] font-black uppercase tracking-widest w-fit">
                                            {latestReport.score >= 80 ? 'Elite' : latestReport.score >= 50 ? 'Stable' : 'Growing'}
                                        </Badge>
                                    </div>
                                    <Button 
                                        onClick={() => router.push(`/test-reports/${latestReport.id}`)}
                                        className="mt-12 bg-white text-primary hover:bg-accent hover:text-white rounded-2xl h-12 font-black text-[10px] uppercase tracking-widest transition-all w-full"
                                    >
                                        Full Analysis <ArrowRight className="ml-2 h-4 w-4" />
                                    </Button>
                                </div>
                                <div className="p-8 md:p-12 flex-1 space-y-8">
                                    <div>
                                        <div className="flex items-center gap-2 mb-2">
                                            <div className="h-1.5 w-1.5 bg-accent rounded-full animate-pulse" />
                                            <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">{latestReport.test?.category || "AI Diagnostic"}</span>
                                        </div>
                                        <h3 className="text-3xl font-black text-primary tracking-tight">{latestReport.test?.title || "Assessment Session"}</h3>
                                    </div>
                                    
                                    <p className="text-gray-500 font-medium italic border-l-4 border-accent/20 pl-6 text-sm md:text-base leading-relaxed">
                                        &quot;{latestReport.analysisData?.summary || latestReport.analysis || "Neural analysis processing complete."}&quot;
                                    </p>

                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="p-4 rounded-3xl bg-gray-50 border border-gray-100">
                                            <div className="flex items-center gap-3 mb-1">
                                                <Target className="h-4 w-4 text-emerald-500" />
                                                <span className="text-[9px] font-black text-gray-400 uppercase tracking-widest">Accuracy</span>
                                            </div>
                                            <p className="text-lg font-black text-primary">
                                                {latestReport.details ? Math.round((latestReport.details.filter(d => d.isCorrect).length / latestReport.details.length) * 100) : latestReport.score}%
                                            </p>
                                        </div>
                                        <div className="p-4 rounded-3xl bg-gray-50 border border-gray-100">
                                            <div className="flex items-center gap-3 mb-1">
                                                <Timer className="h-4 w-4 text-primary" />
                                                <span className="text-[9px] font-black text-gray-400 uppercase tracking-widest">Duration</span>
                                            </div>
                                            <p className="text-lg font-black text-primary">
                                                {Math.floor((latestReport.details?.reduce((s, d) => s + d.timeTaken, 0) || 0) / 60)}m { (latestReport.details?.reduce((s, d) => s + d.timeTaken, 0) || 0) % 60}s
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </Card>
                    </div>
                ) : (
                    <div className="text-center py-24 bg-white rounded-[40px] shadow-sm border border-dashed border-gray-100 max-w-3xl mx-auto mt-20">
                        <BrainCircuit className="h-12 w-12 text-gray-200 mx-auto mb-6" />
                        <h3 className="text-2xl font-black text-primary mb-2">No Reports Yet</h3>
                        <p className="text-gray-400 font-medium mb-8">Start your first diagnostic to see your performance dashboard.</p>
                        <Button onClick={handleInitializeFreshScan} className="bg-primary px-10 h-14 rounded-2xl font-black">
                            Start Assessment
                        </Button>
                    </div>
                )}
            </div>
        </div>
    );
}