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
    CheckCircle2, 
    Zap, 
    Sparkles,
    Star,
    ArrowRight,
    ShieldCheck,
    BarChart3,
    Timer,
    Target,
    XCircle,
    LayoutDashboard,
    Download,
    Share2
} from "lucide-react";
import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { studentService } from "@/services/student.service";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";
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
    const [expandedId, setExpandedId] = useState<string | null>(null);
    const [isInitializing, setIsInitializing] = useState(false);

    useEffect(() => {
        if (status === "authenticated" && session?.user?.id) {
            const userId = session.user.id;
            const fetchReports = async () => {
                try {
                    const data = await studentService.getTestReports(userId);
                    console.log("Fetched reports for user:", userId, data);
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
        try {
            // Navigate to mock test page
            router.push('/mock-test');
        } catch (error) {
            console.error('Error initiating fresh scan:', error);
            setIsInitializing(false);
        }
    };

    const handleDownload = async (reportId: string, title: string) => {
        const element = document.getElementById(`report-content-${reportId}`);
        if (!element) return;

        // Create style override to fix oklab/lab parsing error in html2canvas
        const style = document.createElement('style');
        style.id = "pdf-export-overrides";
        style.innerHTML = `
            .bg-accent\\/5 { background-color: #f0fdf7 !important; }
            .bg-accent\\/10 { background-color: #e6fff7 !important; }
            .bg-primary\\/5 { background-color: #f5f4fc !important; }
            .bg-primary\\/10 { background-color: #eceaf9 !important; }
            .bg-muted { background-color: #f8fafc !important; }
            .recharts-responsive-container { background: white !important; }
            .animate-pulse { animation: none !important; }
        `;
        document.head.appendChild(style);

        try {
            toast.loading("Generating your professional report...");
            await new Promise(resolve => setTimeout(resolve, 100));

            const canvas = await html2canvas(element, {
                scale: 2,
                useCORS: true,
                logging: false,
                backgroundColor: "#ffffff",
                allowTaint: true,
            });
            
            const imgData = canvas.toDataURL("image/png");
            const pdf = new jsPDF("p", "mm", "a4");
            const imgProps = pdf.getImageProperties(imgData);
            const pdfWidth = pdf.internal.pageSize.getWidth();
            const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;
            
            pdf.addImage(imgData, "PNG", 0, 0, pdfWidth, pdfHeight);
            pdf.save(`EduWala-Report-${title || 'Archive'}.pdf`);
            toast.success("Report downloaded successfully!");
        } catch (error) {
            console.error("PDF generation failed:", error);
            toast.error("Failed to generate PDF.");
        } finally {
            document.head.removeChild(style);
            toast.dismiss();
        }
    };

    const handleShare = async (report: any) => {
        const element = document.getElementById(`report-content-${report.id}`);
        if (!element) return;

        try {
            toast.loading("Preparing shareable card...");
            const canvas = await html2canvas(element, {
                scale: 1.5,
                useCORS: true,
                backgroundColor: "#ffffff",
            });
            
            const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'));
            if (!blob) throw new Error("Failed to create blob");

            const file = new File([blob], 'eduwala-report.png', { type: 'image/png' });
            const shareData = {
                title: 'My EduWala Progress',
                text: `Check out my diagnostic results on EduWala! Score: ${report.score}%`,
                url: 'https://eduwala.in',
                files: [file]
            };

            if (navigator.canShare && navigator.canShare({ files: [file] })) {
                await navigator.share(shareData);
                toast.success("Shared successfully!");
            } else {
                const link = document.createElement('a');
                link.href = canvas.toDataURL();
                link.download = 'eduwala-report.png';
                link.click();
                toast.success("Report image downloaded for sharing!");
            }
        } catch (err) {
            console.error('Error sharing:', err);
            toast.error("Failed to share.");
        } finally {
            toast.dismiss();
        }
    };

    return (
        <div className="space-y-6 md:space-y-8 min-h-screen bg-muted relative overflow-hidden py-8 px-4 md:px-6">
            {/* Ambient background glows */}
            <div className="absolute top-0 right-0 w-[300px] h-[300px] bg-[#F4FFF9] rounded-full blur-[100px] -z-10" />
            <div className="absolute bottom-0 left-0 w-[300px] h-[300px] bg-[#F7F6FF] rounded-full blur-[100px] -z-10" />

            {/* Header section with refined style */}
            <div className="text-center space-y-4 max-w-4xl mx-auto relative z-10 mb-8">
                <div className="inline-block px-3 py-1 rounded-full bg-[#EAFCF4] text-[#2FDD92] text-[9px] font-bold uppercase tracking-[0.2em] border border-[#dcfce7]">
                    Diagnostic History
                </div>
                <h1 className="text-2xl md:text-3xl font-heading font-black tracking-tight text-primary leading-tight">
                    Your AI <span className="text-accent text-glow-accent">Performance</span> Archive
                </h1>
                <p className="text-gray-500 text-xs md:text-sm max-w-2xl mx-auto leading-relaxed font-sans font-medium">
                    Review your past diagnostic sessions and monitor your skill trajectory mapped by our neural analysis engine.
                </p>
            </div>

            <div className="max-w-6xl mx-auto px-4 w-full">
                {/* Holistic Journey Analysis - Premium AI Component */}
                {session?.user?.id && reports.length > 0 && (
                    <div className="mb-10">
                        <HolisticAnalysis userId={session.user.id} />
                    </div>
                )}
            </div>

            <div className="grid gap-8 relative z-10 max-w-6xl mx-auto">
                {isLoading ? (
                    <div className="space-y-6">
                        {[1, 2].map(i => (
                            <div key={i} className="h-40 bg-white/50 backdrop-blur-sm rounded-[32px] animate-pulse border border-white/20 shadow-sm" />
                        ))}
                    </div>
                ) : reports.length === 0 ? (
                    <div className="text-center py-24 bg-white rounded-[40px] shadow-[0_40px_80px_-20px_rgba(0,0,0,0.05)] border border-dashed border-gray-100 max-w-3xl mx-auto">
                        <div className="h-20 w-20 bg-gray-50 rounded-3xl flex items-center justify-center mx-auto mb-8 border border-gray-100 shadow-inner group">
                            <BrainCircuit className="h-10 w-10 text-gray-200 group-hover:text-accent transition-colors" />
                        </div>
                        <h3 className="text-2xl font-black text-primary mb-4 tracking-tight">No Reports Found</h3>
                        <p className="text-base text-gray-400 font-medium mb-10 max-w-sm mx-auto leading-relaxed">
                            Take your initial AI diagnostic test to unlock comprehensive insights into your technical profile.
                        </p>
                        <Button 
                            onClick={handleInitializeFreshScan}
                            className="bg-primary hover:bg-accent text-white px-10 h-14 rounded-2xl text-base font-bold shadow-xl shadow-blue-900/10 transition-all active:scale-95"
                        >
                            Take a Diagnostic Test
                        </Button>
                    </div>
                ) : (
                    reports.map((report) => {
                        const details = report.details || [];
                        const totalQuestions = details.length;
                        const correctCount = details.filter((d: any) => d.isCorrect).length;
                        const wrongCount = totalQuestions - correctCount;
                        const accuracy = totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 100) : report.score;
                        
                        const totalTimeSeconds = details.reduce((sum: number, d: any) => sum + (d.timeTaken || 0), 0);
                        const efficiency = totalTimeSeconds > 0 
                            ? Math.round((correctCount / (totalTimeSeconds / 60)) * 10) / 10 
                            : 0;

                        // Topic Data for Chart
                        const topicMap = new Map();
                        details.forEach((d: any) => {
                            const topic = d.question?.topic || "General";
                            if (!topicMap.has(topic)) {
                                topicMap.set(topic, { name: topic, correct: 0, total: 0 });
                            }
                            const stats = topicMap.get(topic);
                            stats.total++;
                            if (d.isCorrect) stats.correct++;
                        });

                        const chartData = Array.from(topicMap.values()).map(d => ({
                            name: d.name,
                            score: Math.round((d.correct / d.total) * 100),
                            fullMark: 100
                        })).sort((a, b) => b.score - a.score);

                        const isExpanded = expandedId === report.id;

                        return (
                            <div key={report.id} className="space-y-3">
                                <Card className={`border-none shadow-[0_15px_35px_-5px_rgba(0,0,0,0.03)] bg-white/90 backdrop-blur-md rounded-2xl overflow-hidden transition-all duration-700 hover:shadow-[0_30px_60px_-15px_rgba(0,0,0,0.08)] ${isExpanded ? 'ring-2 ring-accent/10 shadow-[0_30px_60px_-15px_rgba(0,0,0,0.1)]' : ''}`}>
                                    <div className="flex flex-col md:flex-row items-stretch">
                                        {/* Score Section */}
                                        <div className="p-5 md:w-32 bg-primary text-white flex flex-col items-center justify-center relative overflow-hidden shrink-0">
                                            <div className="absolute top-0 right-0 w-24 h-24 bg-white/5 rounded-full blur-2xl -translate-y-1/2 translate-x-1/2" />
                                            
                                            <div className="relative inline-flex items-center justify-center">
                                                <svg className="w-20 h-20 transform -rotate-90">
                                                    <circle cx="40" cy="40" r="34" stroke="rgba(255,255,255,0.05)" strokeWidth="6" fill="transparent" />
                                                    <circle
                                                        cx="40" cy="40" r="34" stroke="#00D084" strokeWidth="6" fill="transparent"
                                                        strokeDasharray={213.6}
                                                        strokeDashoffset={213.6 - (213.6 * report.score) / 100}
                                                        strokeLinecap="round"
                                                        className="transition-all duration-1000 ease-out"
                                                    />
                                                </svg>
                                                <div className="absolute flex flex-col items-center">
                                                    <span className="text-lg font-black">{report.score}%</span>
                                                </div>
                                            </div>
                                            
                                            <div className="mt-4 flex flex-col items-center gap-1">
                                                <p className="text-[10px] font-black uppercase tracking-[0.2em] text-white/40">Score</p>
                                                <Badge className={`bg-accent/10 text-accent hover:bg-accent/10 border-none px-3 py-1 rounded-full text-[9px] font-black tracking-widest uppercase`}>
                                                    {report.score >= 80 ? 'Elite' : report.score >= 50 ? 'Stable' : 'Growing'}
                                                </Badge>
                                            </div>
                                        </div>

                                        {/* Info Section */}
                                        <div className="p-5 flex-1 flex flex-col justify-between">
                                            <div className="space-y-3">
                                                <div className="flex items-center justify-between">
                                                    <div className="space-y-0.5">
                                                        <div className="flex items-center gap-2">
                                                            <div className="h-1.5 w-1.5 bg-accent rounded-full animate-pulse" />
                                                            <span className="text-[9px] font-black text-gray-400 uppercase tracking-widest">{report.test?.category || "AI Diagnostic"}</span>
                                                        </div>
                                                        <h3 className="text-base font-black text-primary tracking-tight leading-tight group">
                                                            {report.test?.title || "Assessment Session"}
                                                            <Sparkles className="inline-block h-3 w-3 ml-2 text-accent opacity-0 group-hover:opacity-100 transition-opacity" />
                                                        </h3>
                                                    </div>
                                                    <div className="flex items-center gap-1.5 bg-gray-50 px-3 py-1 rounded-xl border border-gray-100">
                                                        <Calendar className="h-3 w-3 text-gray-300" />
                                                        <span className="text-[9px] font-black text-gray-400 uppercase tracking-widest">
                                                            {new Intl.DateTimeFormat('en-US', { day: '2-digit', month: 'short', year: 'numeric' }).format(new Date(report.createdAt))}
                                                        </span>
                                                    </div>
                                                </div>

                                                <p className="text-sm font-sans font-medium text-gray-500 leading-relaxed italic max-w-2xl border-l-4 border-accent/20 pl-4 py-1">
                                                    &quot;{report.analysisData?.summary || report.analysis || "Neural analysis processing complete."}&quot;
                                                </p>

                                                <div className="flex flex-wrap items-center gap-4 pt-2">
                                                    <div className="flex items-center gap-2 text-[10px] font-black text-gray-400 uppercase tracking-[0.1em]">
                                                        <Target className="h-3.5 w-3.5 text-[#2FDD92]" />
                                                        <span>{accuracy}% accuracy</span>
                                                    </div>
                                                    <div className="h-1 w-1 bg-gray-200 rounded-full" />
                                                    <div className="flex items-center gap-2 text-[10px] font-black text-gray-400 uppercase tracking-[0.1em]">
                                                        <Timer className="h-3.5 w-3.5 text-[#4635B1]" />
                                                        <span>{Math.floor(totalTimeSeconds / 60)}m {totalTimeSeconds % 60}s duration</span>
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="mt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                                                {report.suggestedCourse ? (
                                                    <div className="flex items-center gap-3 px-4 py-2 bg-primary/5 rounded-xl border border-primary/10 group cursor-pointer hover:bg-primary/10 transition-colors"
                                                         onClick={() => router.push(`/courses/${report.suggestedCourseId}`)}>
                                                        <div className="h-8 w-8 bg-white rounded-lg flex items-center justify-center shadow-sm group-hover:scale-110 transition-transform">
                                                            <TrendingUp className="h-4 w-4 text-accent" />
                                                        </div>
                                                        <div className="flex flex-col">
                                                            <span className="text-[8px] font-black text-accent uppercase tracking-widest mb-0.5">Recommended Module</span>
                                                            <span className="text-[10px] font-bold text-primary group-hover:text-accent transition-colors">{report.suggestedCourse.title}</span>
                                                        </div>
                                                    </div>
                                                ) : <div />}

                                                <Button
                                                    variant="outline"
                                                    className={`h-9 px-5 rounded-xl text-[10px] font-black uppercase tracking-[0.1em] transition-all flex items-center gap-2 ${isExpanded ? 'bg-primary text-white border-primary shadow-lg shadow-primary/20' : 'border-[#EAFCF4] text-[#2FDD92] hover:bg-[#F4FFF9]'}`}
                                                    onClick={() => setExpandedId(isExpanded ? null : report.id)}
                                                >
                                                    {isExpanded ? (
                                                        <>Collapse <ChevronRight className="h-3.5 w-3.5 rotate-90" /></>
                                                    ) : (
                                                        <>Details <ChevronRight className="h-3.5 w-3.5" /></>
                                                    )}
                                                </Button>
                                            </div>
                                        </div>
                                    </div>
                                </Card>

                                {/* Expanded Analysis Block - Full parity with MockTest Result Page */}
                                {isExpanded && (
                                    <div id={`report-content-${report.id}`} className="space-y-6 animate-in fade-in slide-in-from-top-2 duration-500 bg-muted/20 p-4 md:p-6 rounded-2xl border border-white/40">
                                        <div className="flex justify-end gap-2 mb-1">
                                            <Button 
                                                variant="outline" 
                                                size="sm"
                                                className="rounded-lg border-[#EAFCF4] text-[#2FDD92] font-black hover:bg-[#F4FFF9] h-8 px-3 text-[10px]"
                                                onClick={() => handleDownload(report.id, report.test?.title || 'Result')}
                                            >
                                                <Download className="h-3 w-3 mr-1.5" /> PDF
                                            </Button>
                                            <Button 
                                                variant="outline" 
                                                size="sm"
                                                className="rounded-lg border-[#ECEAF9] text-[#4635B1] font-black hover:bg-[#F7F6FF] h-8 px-3 text-[10px]"
                                                onClick={() => handleShare(report)}
                                            >
                                                <Share2 className="h-3 w-3 mr-1.5" /> Share
                                            </Button>
                                        </div>
                                        <div className="grid lg:grid-cols-2 gap-6">
                                            {/* Insights Summary */}
                                            <Card className="border-none shadow-[0_20px_40px_-10px_rgba(0,0,0,0.05)] rounded-2xl p-6 bg-white space-y-6">
                                                <div className="flex items-center gap-3">
                                                    <div className="h-10 w-10 bg-[#EAFCF4] rounded-xl flex items-center justify-center">
                                                        <BrainCircuit className="h-5 w-5 text-accent" />
                                                    </div>
                                                    <h3 className="text-xl font-black text-primary tracking-tight">Neural <span className="text-accent">Analysis</span></h3>
                                                </div>

                                                <div className="p-4 bg-muted rounded-2xl border border-gray-50">
                                                    <h4 className="font-black text-[10px] text-primary mb-2 flex items-center gap-2 uppercase tracking-widest">
                                                        <Star className="h-3.5 w-3.5 text-accent" /> Executive Summary
                                                    </h4>
                                                    <p className="text-gray-600 font-sans font-medium text-xs leading-relaxed">
                                                        {report.analysisData?.summary || "Analysis extraction in progress..."}
                                                    </p>
                                                </div>

                                                <div className="grid md:grid-cols-2 gap-4">
                                                    <div className="p-4 bg-[#F4FFF9] rounded-2xl border border-[#EAFCF4]">
                                                        <h4 className="font-black text-[#2FDD92] mb-3 flex items-center gap-2 text-[9px] uppercase tracking-widest">
                                                            <TrendingUp className="h-3.5 w-3.5" /> Strong Facets
                                                        </h4>
                                                        <div className="flex flex-wrap gap-1.5">
                                                            {report.analysisData?.strongAreas?.map((s, i) => (
                                                                <Badge key={i} className="bg-[#EAFCF4] text-[#2FDD92] hover:bg-[#EAFCF4] border-none px-2 py-0.5 rounded-md font-black text-[8px] uppercase tracking-wider">
                                                                    {s}
                                                                </Badge>
                                                            ))}
                                                        </div>
                                                    </div>
                                                    <div className="p-4 bg-[#fef2f2] rounded-2xl border border-[#fee2e2]">
                                                        <h4 className="font-black text-destructive mb-3 flex items-center gap-2 text-[9px] uppercase tracking-widest">
                                                            <AlertCircle className="h-3.5 w-3.5" /> Focus Areas
                                                        </h4>
                                                        <div className="flex flex-wrap gap-1.5">
                                                            {report.analysisData?.weakAreas?.map((w, i) => (
                                                                <Badge key={i} className="bg-[#fee2e2] text-destructive hover:bg-[#fee2e2] border-none px-2 py-0.5 rounded-md font-black text-[8px] uppercase tracking-wider">
                                                                    {w}
                                                                </Badge>
                                                            ))}
                                                        </div>
                                                    </div>
                                                </div>

                                                <div className="flex items-center gap-2 justify-center py-2 bg-gray-50/50 rounded-xl border border-dashed border-gray-200">
                                                    <span className="text-[9px] font-black text-gray-400 uppercase tracking-widest">Learning Architecture:</span>
                                                    <Badge className="bg-primary text-white font-black text-[8px] px-3 py-0.5 rounded-full uppercase tracking-wider">
                                                        {report.analysisData?.learningStyle || "Adaptive Neural"}
                                                    </Badge>
                                                </div>
                                            </Card>

                                            {/* Topic Mastery Chart */}
                                            <Card className="border-none shadow-[0_20px_40px_-10px_rgba(0,0,0,0.05)] rounded-2xl p-6 bg-white flex flex-col">
                                                <div className="flex items-center justify-between gap-4 mb-6">
                                                    <div className="flex items-center gap-3">
                                                        <div className="h-10 w-10 bg-blue-50 rounded-xl flex items-center justify-center">
                                                            <BarChart3 className="h-5 w-5 text-blue-600" />
                                                        </div>
                                                        <h3 className="text-xl font-black text-primary tracking-tight">Topic <span className="text-blue-600">Mastery</span></h3>
                                                    </div>
                                                    <div className="px-3 py-1.5 rounded-xl bg-gray-50 border border-gray-100 flex items-center gap-1.5">
                                                        <Timer className="h-3 w-3 text-accent" />
                                                        <span className="text-[9px] font-black text-primary uppercase tracking-widest">{efficiency} pts/m</span>
                                                    </div>
                                                </div>

                                                <div className="flex-1 min-h-[220px] w-full">
                                                    <ResponsiveContainer width="100%" height="100%">
                                                        <BarChart data={chartData} margin={{ top: 10, right: 20, left: 0, bottom: 10 }} barSize={24}>
                                                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                                                            <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 8, fontWeight: 800 }} dy={5} />
                                                            <YAxis axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 8, fontWeight: 800 }} domain={[0, 100]} />
                                                            <Tooltip cursor={{ fill: 'rgba(0, 0, 0, 0.01)', radius: 8 }} contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 20px -5px rgba(0,0,0,0.05)', padding: '8px', fontSize: '9px', fontWeight: 800 }} />
                                                            <Bar dataKey="score" radius={[4, 4, 4, 4]} background={{ fill: '#f8fafc', radius: 4 }}>
                                                                {chartData.map((entry, index) => (
                                                                    <Cell key={`cell-${index}`} fill={entry.score >= 80 ? '#00D084' : entry.score >= 50 ? '#3b82f6' : '#ef4444'} />
                                                                ))}
                                                            </Bar>
                                                        </BarChart>
                                                    </ResponsiveContainer>
                                                </div>
                                            </Card>
                                        </div>

                                        {/* Recommended Path Banner Block */}
                                        <div className="pb-4">
                                            {/* Recommended Path Banner */}
                                            <div className="p-6 bg-primary rounded-2xl relative overflow-hidden shadow-xl shadow-blue-900/20 group h-full flex flex-col justify-center">
                                                <div className="absolute top-0 right-0 w-24 h-24 bg-white/5 rounded-full blur-2xl -translate-y-1/2 translate-x-1/2" />
                                                
                                                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                                                    <div className="flex items-center gap-4">
                                                        <div className="h-10 w-10 bg-white/10 rounded-xl flex items-center justify-center backdrop-blur-xl border border-white/10 group-hover:scale-110 transition-transform duration-500">
                                                            <TrendingUp className="h-5 w-5 text-[#2FDD92]" />
                                                        </div>
                                                        <div className="space-y-1">
                                                            <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-white/10 text-[#2FDD92] text-[8px] font-black uppercase tracking-[0.2em]">
                                                                <Star className="h-2.5 w-2.5" /> Next Step
                                                            </div>
                                                            <h3 className="text-lg font-heading font-black text-white leading-tight tracking-tight">
                                                                {report.suggestedCourse?.title?.substring(0, 60) || "Precision Path"}
                                                            </h3>
                                                        </div>
                                                    </div>

                                                    <Button
                                                        onClick={() => router.push(report.suggestedCourseId ? `/courses/${report.suggestedCourseId}` : "/courses")}
                                                        className="bg-[#2FDD92] hover:bg-white hover:text-primary text-primary font-black h-10 px-8 rounded-xl text-[10px] uppercase tracking-widest transition-all active:scale-95 flex items-center justify-center gap-2"
                                                    >
                                                        Continue Journey <ArrowRight className="h-4 w-4" />
                                                    </Button>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>
                        );
                    })
                )}
            </div>

            {/* Bottom Banner */}
            <Card className="bg-primary border-none shadow-xl text-white rounded-2xl overflow-hidden relative group/banner max-w-6xl mx-auto mt-10">
                <div className="absolute top-0 right-0 w-[40%] h-full bg-accent skew-x-[-20deg] translate-x-[20%] opacity-10 group-hover:translate-x-[15%] transition-transform duration-1000" />
                <div className="p-8 md:p-12 text-center space-y-6 relative z-10">
                    <div className="space-y-3">
                        <h2 className="text-2xl md:text-3xl font-heading font-black tracking-tight leading-tight">
                            Ready for a Fresh <span className="text-accent italic">Assessment?</span>
                        </h2>
                        <p className="text-white/60 text-sm md:text-base font-medium max-w-xl mx-auto leading-relaxed">
                            Take a new diagnostic test to measure your growth and unlock advanced learning recommendations.
                        </p>
                    </div>
                    <div className="flex flex-col sm:flex-row justify-center items-center gap-4">
                        <Button
                            onClick={handleInitializeFreshScan}
                            disabled={isInitializing}
                            className="bg-accent hover:bg-white hover:text-accent transition-all duration-500 px-8 h-12 rounded-xl text-[10px] font-black uppercase tracking-[0.2em] shadow-xl shadow-accent/20 disabled:opacity-70 disabled:cursor-not-allowed flex items-center gap-3"
                        >
                            <Sparkles className="h-4 w-4" />
                            {isInitializing ? 'Synthesizing...' : 'Take New Diagnostic'}
                        </Button>
                        <Button
                            variant="ghost"
                            onClick={() => router.push('/dashboard')}
                            className="text-white/60 hover:text-white font-black text-[10px] uppercase tracking-[0.2em] h-12 px-6 rounded-xl"
                        >
                            Back to Dashboard
                        </Button>
                    </div>
                </div>
            </Card>

            <div className="text-center mt-12 space-y-3">
                <div className="h-px w-20 bg-gray-200 mx-auto" />
                <p className="text-[8px] font-black text-gray-300 uppercase tracking-[0.4em]">
                    EduWala Intellectual Diagnostic Framework v4.0
                </p>
            </div>
        </div>
    );
}