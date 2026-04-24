"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { BrainCircuit, Star, ArrowRight, ShieldCheck, Lock, Sparkles, LayoutDashboard, TrendingUp, AlertCircle, Timer, CheckCircle2, XCircle, BarChart3, Target, Zap, Download, Share2, History, Clock } from "lucide-react";
import axios from "axios";
import { toast } from "sonner";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";
import { 
    BarChart, 
    Bar, 
    XAxis, 
    YAxis, 
    CartesianGrid, 
    Tooltip, 
    ResponsiveContainer, 
    Cell,
    Rectangle
} from "recharts";

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

export default function MockTestResultPage() {
    const { data: session } = useSession();
    const router = useRouter();
    const [isLoading, setIsLoading] = useState(true);
    const [result, setResult] = useState<any>(null);
    const [history, setHistory] = useState<any[]>([]);
    const [holisticAnalysis, setHolisticAnalysis] = useState<any>(null);
    const [isPolling, setIsPolling] = useState(false);
    const [isLoadingHistory, setIsLoadingHistory] = useState(false);

    const fetchResult = async () => {
        if (!session?.user?.id) return;

        try {
            const response = await axios.get(`${API_URL}/mock-test/history?userId=${session.user.id}`);

            if (response.data && response.data.length > 0) {
                const results = response.data;
                console.log("Fetched history for user:", results);
                setHistory(results);
                const latest = results[0];
                setResult(latest);

                // Stop polling if published (or just settled)
                if (latest.recommendationStatus === "PUBLISHED" || latest.createdAt) {
                    setIsPolling(false);
                }
                
                // Fetch holistic analysis if we have multiple results
                if (results.length > 1) {
                    fetchHolisticAnalysis(session.user.id);
                }
            } else if (!isPolling) {
                toast.error("No test results found.");
                router.push("/mock-test");
            }
        } catch (error) {
            console.error("Failed to fetch results:", error);
        } finally {
            setIsLoading(false);
        }
    };

    const fetchHolisticAnalysis = async (userId: string) => {
        try {
            const response = await axios.get(`${API_URL}/mock-test/holistic-analysis?userId=${userId}`);
            setHolisticAnalysis(response.data);
        } catch (error) {
            console.error("Failed to fetch holistic analysis:", error);
        }
    };

    useEffect(() => {
        if (session) fetchResult();
    }, [session]);

    const handleDownload = async () => {
        const element = document.getElementById("report-content");
        if (!element) return;

        const downloadBtn = document.getElementById("download-btn");
        const shareBtn = document.getElementById("share-btn");
        const dashboardBtn = document.getElementById("dashboard-btn");
        if (downloadBtn) downloadBtn.style.display = "none";
        if (shareBtn) shareBtn.style.display = "none";
        if (dashboardBtn) dashboardBtn.style.display = "none";

        // Create style override to fix oklab/lab parsing error in html2canvas
        const style = document.createElement('style');
        style.id = "pdf-export-overrides";
        style.innerHTML = `
            /* Fix for Tailwind v4 color-mix (oklab/lab) issues with html2canvas */
            .bg-accent\\/5 { background-color: #f0fdf7 !important; }
            .bg-accent\\/10 { background-color: #e6fff7 !important; }
            .bg-accent\\/20 { background-color: #ccffed !important; }
            .bg-primary\\/5 { background-color: #f5f4fc !important; }
            .bg-primary\\/10 { background-color: #eceaf9 !important; }
            .bg-primary\\/20 { background-color: #d9d5f3 !important; }
            .bg-primary\\/80 { background-color: #4635B1 !important; appearance: none; }
            .bg-secondary\\/80 { background-color: #4635B1 !important; }
            .bg-destructive\\/5 { background-color: #fef2f2 !important; }
            .bg-destructive\\/10 { background-color: #fee2e2 !important; }
            .bg-destructive\\/80 { background-color: #EF4444 !important; }
            .bg-muted\\/50 { background-color: #f1f5f9 !important; }
            
            .border-accent\\/10 { border-color: rgba(0, 208, 132, 0.1) !important; }
            .border-accent\\/20 { border-color: rgba(0, 208, 132, 0.2) !important; }
            .border-destructive\\/10 { border-color: rgba(239, 68, 68, 0.1) !important; }
            
            .text-accent\\/70 { color: #00B872 !important; }
            .text-destructive\\/70 { color: #DC2626 !important; }
            
            /* Ensure charts and gradients are captured correctly */
            .recharts-responsive-container { background: white !important; }
            
            /* Hide non-essential interactive elements that often cause issues */
            .animate-pulse { animation: none !important; }
            .animate-bounce { animation: none !important; }
            button:not(#download-btn) { box-shadow: none !important; }
        `;
        document.head.appendChild(style);

        try {
            toast.loading("Generating your professional report...");
            
            // Give a small timeout for styles to apply
            await new Promise(resolve => setTimeout(resolve, 100));

            const canvas = await html2canvas(element, {
                scale: 2,
                useCORS: true,
                logging: false,
                backgroundColor: "#f8fafc",
                allowTaint: true,
                onclone: (doc) => {
                    // Additional cleanup if needed in the cloned document
                    const clonedExportBtn = doc.getElementById("download-btn");
                    const clonedDashBtn = doc.getElementById("dashboard-btn");
                    if (clonedExportBtn) clonedExportBtn.style.display = "none";
                    if (clonedDashBtn) clonedDashBtn.style.display = "none";
                }
            });
            
            const imgData = canvas.toDataURL("image/png");
            const pdf = new jsPDF("p", "mm", "a4");
            const imgProps = pdf.getImageProperties(imgData);
            const pdfWidth = pdf.internal.pageSize.getWidth();
            const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;
            
            pdf.addImage(imgData, "PNG", 0, 0, pdfWidth, pdfHeight);
            pdf.save(`EduWala-Diagnostic-${result.test?.title || 'Report'}.pdf`);
            toast.success("Report downloaded successfully!");
        } catch (error) {
            console.error("PDF generation failed:", error);
            toast.error("Failed to generate PDF. Please try again.");
        } finally {
            document.head.removeChild(style);
            if (downloadBtn) downloadBtn.style.display = "flex";
            if (shareBtn) shareBtn.style.display = "flex";
            if (dashboardBtn) dashboardBtn.style.display = "flex";
            toast.dismiss();
        }
    };

    const handleShare = async () => {
        const element = document.getElementById("share-card-target");
        if (!element) return;

        try {
            toast.loading("Crafting your success card...");
            
            const canvas = await html2canvas(element, {
                scale: 2,
                useCORS: true,
                backgroundColor: "#4635B1",
                logging: false,
            });
            
            const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'));
            if (!blob) throw new Error("Failed to create blob");

            const file = new File([blob], 'eduwala-result.png', { type: 'image/png' });
            
            const accuracy = result?.score || 0;
            const testTitle = result?.test?.title || "Advanced Mock Test";
            
            const shareData = {
                title: 'My EduWala Result',
                text: `🚀 My Diagnostic Result from EduWala! | Score: ${accuracy}% \n\nEducation is evolving. See your skills precision-mapped with EduWala's AI. \n\nCheck out your own diagnostic here: eduwala.in`,
                url: 'https://eduwala.in',
                files: [file]
            };

            // Check if sharing files is supported
            if (navigator.canShare && navigator.canShare({ files: [file] })) {
                await navigator.share(shareData);
                toast.success("Result shared successfully!");
            } else {
                // Fallback for desktop/unsupported browsers
                await navigator.clipboard.writeText(`${shareData.text} \nCheck it out at: eduwala.in`);
                
                // Also trigger image download as part of manual sharing flow
                const link = document.createElement('a');
                link.href = canvas.toDataURL();
                link.download = 'eduwala-result.png';
                link.click();
                
                toast.success("Caption copied & result image downloaded! Please share manually.");
            }
        } catch (err) {
            if ((err as Error).name !== 'AbortError') {
                console.error('Error sharing:', err);
                toast.error("Failed to share. Please try again.");
            }
        } finally {
            toast.dismiss();
        }
    };

    // Polling logic
    useEffect(() => {
        let interval: NodeJS.Timeout;
        if (result && result.recommendationStatus === "PENDING") {
            setIsPolling(true);
            interval = setInterval(fetchResult, 5000);
        }
        return () => clearInterval(interval);
    }, [result]);

    if (isLoading && !result) {
        return (
            <div className="min-h-screen flex flex-col items-center justify-center bg-white gap-6">
                <div className="relative">
                    <div className="h-20 w-20 border-[6px] border-[rgba(0,208,132,0.1)] rounded-full" />
                    <div className="h-20 w-20 border-[6px] border-accent border-t-transparent rounded-full animate-spin absolute top-0 left-0" />
                </div>
                <p className="text-primary font-heading font-black text-base animate-pulse tracking-tight">Synthesizing AI Report...</p>
            </div>
        );
    }

    if (!result) return null;

    const metadata = result.metadata || {};
    const strengths = metadata.strongAreas || [];
    const weaknesses = metadata.weakAreas || [];
    const learningStyle = metadata.learningStyle || "Adaptive";

    // Analytics Calculations
    const details = result.details || [];
    const totalQuestions = details.length;
    const correctCount = details.filter((d: any) => d.isCorrect).length;
    const wrongCount = totalQuestions - correctCount;
    const accuracy = totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 100) : 0;
    
    const totalTimeSeconds = details.reduce((sum: number, d: any) => sum + (d.timeTaken || 0), 0);
    const avgTimePerQuestion = totalQuestions > 0 ? Math.round(totalTimeSeconds / totalQuestions) : 0;
    
    // Efficiency: Correct answers per minute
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

    return (
        <div id="report-content" className="min-h-screen bg-muted relative overflow-hidden py-10 px-4 md:px-6">
            {/* Background Accents */}
            <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-[#F4FFF9] rounded-full blur-[100px] -z-10" />
            <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-[#F7F6FF] rounded-full blur-[100px] -z-10" />
 
            <div className="container max-w-6xl space-y-8 relative z-10">
                {/* Header */}
                <div className="text-center space-y-3">
                    <div className="inline-block px-3 py-1 rounded-full bg-[#EAFCF4] text-[#2FDD92] text-[10px] font-bold uppercase tracking-[0.2em] border border-[#dcfce7]">
                        Diagnostic Completed
                    </div>
                    <h1 className="text-2xl md:text-3xl font-heading font-black tracking-tight text-primary leading-tight">
                        Your AI <span className="text-accent text-glow-accent">Skill Report</span>
                    </h1>
                    <p className="text-gray-500 text-xs md:text-sm max-w-2xl mx-auto leading-relaxed font-sans font-medium">
                        Analysis of your cognitive profile in the {result.test?.title || "Diagnostic Session"}.
                        Our neural engine has precision-mapped your learning trajectory.
                    </p>
                </div>

                <div className="grid lg:grid-cols-12 gap-10">
                    {/* Score Card */}
                    <Card className="border-none shadow-[0_20px_40px_-10px_rgba(0,0,0,0.05)] bg-white rounded-2xl overflow-hidden lg:col-span-4 relative group">
                        <div className="bg-primary p-8 text-center text-white relative h-full flex flex-col items-center justify-center">
                            <div className="absolute top-0 right-0 w-24 h-24 bg-[rgba(255,255,255,0.05)] rounded-full blur-2xl group-hover:scale-150 transition-transform duration-700" />
 
                            <p className="text-[9px] text-gray-400 font-black uppercase tracking-[0.2em] mb-4">Performance Index</p>
 
                            <div className="relative inline-flex items-center justify-center">
                                <svg className="w-32 h-32 transform -rotate-90">
                                    <circle cx="64" cy="64" r="58" stroke="rgba(255,255,255,0.05)" strokeWidth="8" fill="transparent" />
                                    <circle
                                        cx="64" cy="64" r="58" stroke="#00D084" strokeWidth="8" fill="transparent"
                                        strokeDasharray={364.4}
                                        strokeDashoffset={364.4 - (364.4 * result.score) / 100}
                                        strokeLinecap="round"
                                        className="transition-all duration-1500 ease-out"
                                    />
                                </svg>
                                <div className="absolute flex flex-col items-center">
                                    <span className="text-3xl font-heading font-black tabular-nums">{result.score}</span>
                                    <span className="text-[8px] font-accent font-bold text-gray-400 uppercase tracking-widest mt-0.5">Score</span>
                                </div>
                            </div>
 
                            <div className="mt-6 space-y-1">
                                <p className="text-lg font-heading font-black text-white">
                                    {result.score >= 80 ? "Elite Potential" : result.score >= 50 ? "Solid Base" : "High Growth Curve"}
                                </p>
                                <div className="flex items-center justify-center gap-2 text-[#2FDD92]">
                                    <Sparkles className="h-3.5 w-3.5" />
                                    <span className="text-[9px] font-accent font-bold uppercase tracking-[0.2em]">AI Verified</span>
                                </div>
                            </div>
                        </div>
                    </Card>

                    {/* Analysis Card */}
                    <Card className="border-none shadow-[0_20px_40px_-10px_rgba(0,0,0,0.05)] rounded-2xl p-1 bg-white lg:col-span-8 overflow-hidden">
                        <div className="p-5 md:p-6 space-y-6">
                            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                                <div className="space-y-1">
                                    <h3 className="text-xl font-heading font-black text-primary tracking-tight flex items-center gap-3">
                                        <BrainCircuit className="h-6 w-6 text-[#2FDD92]" />
                                        Neural <span className="text-[#2FDD92]">Analysis</span>
                                    </h3>
                                    <p className="text-gray-500 font-sans font-medium text-xs">Detailed cognitive mapping and expert profile insights.</p>
                                </div>
                                <div className="flex flex-wrap gap-2">
                                    <Button 
                                        id="download-btn"
                                        variant="outline" 
                                        className="rounded-xl border-[#EAFCF4] text-[#2FDD92] font-black hover:bg-[#F4FFF9] h-9 px-4 text-xs"
                                        onClick={handleDownload}
                                    >
                                        <Download className="h-3.5 w-3.5 mr-1.5" /> PDF
                                    </Button>
                                    <Button 
                                        id="share-btn"
                                        variant="outline" 
                                        className="rounded-xl border-[#ECEAF9] text-[#4635B1] font-black hover:bg-[#F7F6FF] h-9 px-4 text-xs"
                                        onClick={handleShare}
                                    >
                                        <Share2 className="h-3.5 w-3.5 mr-1.5" /> Share
                                    </Button>
                                    <Button 
                                        id="dashboard-btn"
                                        variant="outline" 
                                        className="rounded-xl border-gray-100 font-black text-primary h-9 px-4 text-xs" 
                                        onClick={() => router.push("/dashboard")}
                                    >
                                        <LayoutDashboard className="h-3.5 w-3.5 mr-1.5" /> Home
                                    </Button>
                                </div>
                            </div>
 
                            <div className="grid md:grid-cols-2 gap-4">
                                {/* Summary */}
                                <div className="md:col-span-2 p-4 bg-muted rounded-2xl border border-gray-50">
                                    <h4 className="font-heading font-black text-[10px] text-primary mb-2 flex items-center gap-2 uppercase tracking-widest">
                                        <Star className="h-3.5 w-3.5 text-accent" /> Executive Summary
                                    </h4>
                                    <p className="text-gray-600 font-sans font-medium text-xs leading-relaxed">
                                        {metadata.summary || result.analysis || "Neural analysis processing complete."}
                                    </p>
                                </div>
 
                                {/* Strengths */}
                                <div className="p-4 bg-[#F4FFF9] rounded-2xl border border-[#EAFCF4]">
                                    <h4 className="font-heading font-black text-[#2FDD92] mb-3 flex items-center gap-2 text-[9px] uppercase tracking-widest">
                                        <TrendingUp className="h-3.5 w-3.5" /> Strengths
                                    </h4>
                                    <div className="flex flex-wrap gap-1.5">
                                        {strengths.length > 0 ? strengths.map((s: string, i: number) => (
                                            <Badge key={i} className="bg-[#EAFCF4] text-[#2FDD92] hover:bg-[#EAFCF4] border-none px-2 py-0.5 rounded-md font-black text-[8px] uppercase tracking-wider">
                                                {s}
                                            </Badge>
                                        )) : <p className="text-[9px] text-[#2FDD92] font-black uppercase">Adaptive Path</p>}
                                    </div>
                                </div>
 
                                {/* Weaknesses */}
                                <div className="p-4 bg-[#fef2f2] rounded-2xl border border-[#fee2e2]">
                                    <h4 className="font-heading font-black text-destructive mb-3 flex items-center gap-2 text-[9px] uppercase tracking-widest">
                                        <AlertCircle className="h-3.5 w-3.5" /> Focus Areas
                                    </h4>
                                    <div className="flex flex-wrap gap-1.5">
                                        {weaknesses.length > 0 ? weaknesses.map((w: string, i: number) => (
                                            <Badge key={i} className="bg-[#fee2e2] text-destructive hover:bg-[#fee2e2] border-none px-2 py-0.5 rounded-md font-black text-[8px] uppercase tracking-wider">
                                                {w}
                                            </Badge>
                                        )) : <p className="text-[9px] text-destructive font-black uppercase">Standard Profile</p>}
                                    </div>
                                </div>
                            </div>
 
                            {/* Learning Style Badge */}
                            <div className="flex items-center gap-2 justify-center py-2 bg-gray-50 rounded-xl border border-dashed border-gray-200">
                                <span className="text-[9px] font-black text-gray-400 uppercase tracking-widest">Cognitive Style:</span>
                                <Badge className="bg-primary text-white font-black text-[8px] px-3 py-0.5 rounded-full uppercase tracking-wider">
                                    {learningStyle}
                                </Badge>
                            </div>
 
                             {/* Holistic Journey Analysis */}
                             {holisticAnalysis && (
                                 <div className="pt-2">
                                     <div className="p-4 bg-[#F7F6FF] rounded-2xl border border-[#ECEAF9] relative overflow-hidden group">
                                         <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:scale-110 transition-transform duration-500">
                                             <Sparkles className="h-12 w-12 text-[#4635B1]" />
                                         </div>
                                         <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center gap-4">
                                             <div className="h-10 w-10 bg-white rounded-xl flex items-center justify-center shadow-sm border border-[#ECEAF9]">
                                                 <TrendingUp className="h-5 w-5 text-[#4635B1]" />
                                             </div>
                                             <div className="flex-1 space-y-1">
                                                 <div className="flex items-center gap-2">
                                                     <span className="text-[9px] font-black text-[#4635B1] uppercase tracking-[0.2em]">Holistic Journey Insight</span>
                                                     <Badge className="bg-[#4635B1] text-white text-[7px] px-2 py-0 border-none rounded-full uppercase">AI Analyzed</Badge>
                                                 </div>
                                                 <p className="text-gray-600 font-sans font-medium text-[10px] leading-relaxed">
                                                     {holisticAnalysis.narrative || holisticAnalysis.summary}
                                                 </p>
                                             </div>
                                         </div>
                                     </div>
                                 </div>
                             )}
                         </div>
                     </Card>

                     {/* Recommended Path - PROMOTED TO FULL WIDTH */}
                     <div className="lg:col-span-12">
                         <div className="grid md:grid-cols-12 gap-6 p-8 bg-primary rounded-[32px] relative overflow-hidden shadow-2xl shadow-blue-900/30 group">
                             <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full blur-[80px] -translate-y-1/2 translate-x-1/2 group-hover:scale-125 transition-transform duration-700" />
                             <div className="absolute bottom-0 left-0 w-1/2 h-1 bg-gradient-to-r from-accent to-transparent" />
                             
                             <div className="md:col-span-8 space-y-6 relative z-10">
                                 <div className="space-y-3">
                                     <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-accent text-[10px] font-black uppercase tracking-[0.2em]">
                                         <Star className="h-3 w-3 fill-accent" /> Expert Recommended Path
                                     </div>
                                     <h2 className="text-2xl md:text-3xl font-heading font-black text-white leading-tight tracking-tight">
                                         {result.suggestedCourse?.title || result.metadata?.suggestedCourse || "Advanced Mastery Core"}
                                     </h2>
                                     <p className="text-gray-300 font-sans font-medium leading-relaxed text-sm md:text-base max-w-2xl">
                                         {result.metadata?.courseReason || "Precision-curated based on your neural performance mapping and technical proficiency gaps identified in this diagnostic session."}
                                     </p>
                                 </div>
 
                                 <div className="flex flex-wrap items-center gap-6 pt-2">
                                     <div className="flex items-center gap-2">
                                         <ShieldCheck className="h-5 w-5 text-accent" />
                                         <span className="text-[10px] font-black text-white/60 uppercase tracking-widest">Certified Program</span>
                                     </div>
                                     <div className="flex items-center gap-2">
                                         <Lock className="h-5 w-5 text-accent" />
                                         <span className="text-[10px] font-black text-white/60 uppercase tracking-widest">Complete Access</span>
                                     </div>
                                 </div>
                             </div>
 
                             <div className="md:col-span-4 flex items-center justify-center md:justify-end relative z-10">
                                 <Button
                                     onClick={() => router.push(result.suggestedCourseId ? `/courses/${result.suggestedCourseId}` : "/courses")}
                                     className="bg-accent hover:bg-white hover:text-primary text-primary font-black py-7 px-10 rounded-2xl text-xs uppercase tracking-[0.2em] shadow-xl shadow-accent/20 transition-all active:scale-95 group/btn"
                                 >
                                     Unlock Your Potential 
                                     <ArrowRight className="ml-3 h-5 w-5 group-hover:translate-x-1 transition-transform" />
                                 </Button>
                             </div>
                         </div>
                     </div>

                    {/* Advanced Analytics Section */}
                    <div className="lg:col-span-12 space-y-10 pt-6">
                        <div className="flex items-center gap-4">
                            <div className="h-px flex-1 bg-gray-100" />
                            <h3 className="text-[10px] font-black text-gray-400 uppercase tracking-[0.4em] whitespace-nowrap px-4">Performance Analytics</h3>
                            <div className="h-px flex-1 bg-gray-100" />
                        </div>

                        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
                            {/* Accuracy card */}
                            <Card className="border-none shadow-sm bg-white rounded-3xl p-6 flex flex-col items-center justify-center text-center space-y-3 group hover:shadow-md transition-all">
                                <div className="h-12 w-12 rounded-2xl bg-blue-50 flex items-center justify-center text-blue-600 group-hover:scale-110 transition-transform">
                                    <Target className="h-6 w-6" />
                                </div>
                                <div>
                                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Accuracy</p>
                                    <p className="text-2xl font-heading font-black text-primary">{accuracy}%</p>
                                </div>
                            </Card>

                            {/* Efficiency card */}
                            <Card className="border-none shadow-sm bg-white rounded-3xl p-6 flex flex-col items-center justify-center text-center space-y-3 group hover:shadow-md transition-all">
                                <div className="h-12 w-12 rounded-2xl bg-[#F4FFF9] flex items-center justify-center text-[#2FDD92] group-hover:scale-110 transition-transform">
                                    <Zap className="h-6 w-6" />
                                </div>
                                <div>
                                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Efficiency</p>
                                    <p className="text-2xl font-heading font-black text-primary">{efficiency} <span className="text-xs text-gray-400 font-sans font-medium">pts/m</span></p>
                                </div>
                            </Card>

                            {/* Correct Count */}
                            <Card className="border-none shadow-sm bg-white rounded-3xl p-6 flex flex-col items-center justify-center text-center space-y-3 group hover:shadow-md transition-all">
                                <div className="h-12 w-12 rounded-2xl bg-emerald-50 flex items-center justify-center text-emerald-600 group-hover:scale-110 transition-transform">
                                    <CheckCircle2 className="h-6 w-6" />
                                </div>
                                <div>
                                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Correct</p>
                                    <p className="text-2xl font-heading font-black text-primary">{correctCount}</p>
                                </div>
                            </Card>

                            {/* Wrong Count */}
                            <Card className="border-none shadow-sm bg-white rounded-3xl p-6 flex flex-col items-center justify-center text-center space-y-3 group hover:shadow-md transition-all">
                                <div className="h-12 w-12 rounded-2xl bg-red-50 flex items-center justify-center text-red-600 group-hover:scale-110 transition-transform">
                                    <XCircle className="h-6 w-6" />
                                </div>
                                <div>
                                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Wrong</p>
                                    <p className="text-2xl font-heading font-black text-primary">{wrongCount}</p>
                                </div>
                            </Card>
                        </div>

                        {/* Chart Area & Performance History Grid */}
                        <div className="grid lg:grid-cols-12 gap-8">
                            <Card className="border-none shadow-[0_20px_40px_-10px_rgba(0,0,0,0.05)] rounded-2xl overflow-hidden bg-white p-6 md:p-8 lg:col-span-8">
                                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
                                    <div className="space-y-1">
                                        <h3 className="text-xl font-heading font-black text-primary tracking-tight flex items-center gap-3">
                                            <BarChart3 className="h-6 w-6 text-[#2FDD92]" />
                                            Topic <span className="text-[#2FDD92]">Mastery</span>
                                        </h3>
                                        <p className="text-gray-500 font-sans font-medium text-[10px] uppercase tracking-wider">Success rate % across domains</p>
                                    </div>
                                    <div className="px-3 py-1.5 rounded-xl bg-gray-50 border border-gray-100">
                                        <p className="text-[8px] font-black text-gray-400 uppercase tracking-widest mb-0.5">Time Invested</p>
                                        <p className="text-base font-heading font-black text-primary flex items-center gap-2">
                                            <Timer className="h-3.5 w-3.5 text-[#2FDD92]" />
                                            {Math.floor(totalTimeSeconds / 60)}m {totalTimeSeconds % 60}s
                                        </p>
                                    </div>
                                </div>
    
                                <div className="h-[250px] w-full">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <BarChart
                                            data={chartData}
                                            margin={{ top: 10, right: 20, left: 0, bottom: 10 }}
                                            barSize={24}
                                        >
                                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                                            <XAxis 
                                                dataKey="name" 
                                                axisLine={false} 
                                                tickLine={false} 
                                                tick={{ fill: '#94a3b8', fontSize: 8, fontWeight: 800 }}
                                                dy={5}
                                            />
                                            <YAxis 
                                                axisLine={false} 
                                                tickLine={false} 
                                                tick={{ fill: '#94a3b8', fontSize: 8, fontWeight: 800 }}
                                                domain={[0, 100]}
                                                tickCount={6}
                                            />
                                            <Tooltip 
                                                cursor={{ fill: 'rgba(0, 0, 0, 0.05)', radius: 8 }}
                                                contentStyle={{ 
                                                    borderRadius: '12px', 
                                                    border: 'none', 
                                                    boxShadow: '0 10px 20px -5px rgba(0,0,0,0.05)',
                                                    padding: '8px',
                                                    fontSize: '9px',
                                                    fontWeight: 800
                                                }}
                                            />
                                            <Bar 
                                                dataKey="score" 
                                                radius={[4, 4, 4, 4]}
                                                background={{ fill: '#f8fafc', radius: 4 }}
                                            >
                                                {chartData.map((entry, index) => (
                                                    <Cell 
                                                        key={`cell-${index}`} 
                                                        fill={entry.score >= 80 ? '#00D084' : entry.score >= 50 ? '#3b82f6' : '#ef4444'} 
                                                    />
                                                ))}
                                            </Bar>
                                        </BarChart>
                                    </ResponsiveContainer>
                                </div>
                            </Card>

                            {/* Performance History Section */}
                            <Card className="border-none shadow-[0_20px_40px_-10px_rgba(0,0,0,0.05)] rounded-2xl overflow-hidden bg-white p-6 lg:col-span-4 flex flex-col">
                                <div className="space-y-1 mb-6">
                                    <h3 className="text-xl font-heading font-black text-primary tracking-tight flex items-center gap-3">
                                        <History className="h-6 w-6 text-[#4635B1]" />
                                        Recent <span className="text-[#4635B1]">Trend</span>
                                    </h3>
                                    <p className="text-gray-500 font-sans font-medium text-[10px] uppercase tracking-wider">Your progression trajectory</p>
                                </div>

                                <div className="space-y-4 flex-1">
                                    {history.slice(0, 5).map((item, idx) => (
                                        <div key={item.id} className="flex items-center gap-4 p-3 rounded-xl bg-gray-50 hover:bg-gray-100 transition-colors cursor-pointer group" onClick={() => {
                                            setResult(item);
                                            window.scrollTo({ top: 0, behavior: 'smooth' });
                                        }}>
                                            <div className={`h-10 w-10 rounded-lg flex items-center justify-center font-black text-xs ${
                                                item.score >= 80 ? 'bg-[#EAFCF4] text-[#2FDD92]' : 
                                                item.score >= 50 ? 'bg-blue-50 text-blue-600' : 
                                                'bg-red-50 text-red-600'
                                            }`}>
                                                {item.score}%
                                            </div>
                                            <div className="flex-1 overflow-hidden">
                                                <p className="text-[10px] font-black text-primary truncate">{(item.test?.title || "Diagnostic").substring(0, 30)}</p>
                                                <div className="flex items-center gap-1.5">
                                                    <Clock className="h-2.5 w-2.5 text-gray-300" />
                                                    <span className="text-[8px] font-bold text-gray-400 uppercase">{new Date(item.createdAt).toLocaleDateString()}</span>
                                                </div>
                                            </div>
                                            <ArrowRight className="h-3 w-3 text-gray-300 group-hover:text-primary transition-colors" />
                                        </div>
                                    ))}
                                    
                                    {history.length > 5 && (
                                        <Button 
                                            variant="ghost" 
                                            className="w-full text-[9px] font-black uppercase text-gray-400 hover:text-primary"
                                            onClick={() => router.push("/test-reports")}
                                        >
                                            View Full Archive
                                        </Button>
                                    )}

                                    {history.length <= 1 && (
                                        <div className="flex flex-col items-center justify-center h-full text-center space-y-3 opacity-50">
                                            <Sparkles className="h-8 w-8 text-gray-300" />
                                            <p className="text-[9px] font-bold text-gray-400 uppercase max-w-[150px]">Take more tests to see your trajectory</p>
                                        </div>
                                    )}
                                </div>
                            </Card>
                        </div>

                    </div>
                </div>

                <p className="text-center mt-12 text-[10px] font-black text-gray-300 uppercase tracking-[0.4em]">
                    EduWala Intelligent Diagnostic Protocol v3.0
                </p>
            </div>

            {/* Hidden Share Card (1200x630 Social Preview) */}
            <div 
                id="share-card-target" 
                className="fixed left-[-9999px] top-0 w-[1200px] h-[630px] bg-[#4635B1] overflow-hidden flex flex-col p-16 font-sans text-white border-[12px] border-[#2FDD92]"
            >
                {/* Background Accents */}
                <div className="absolute top-[-100px] right-[-100px] w-[500px] h-[500px] bg-[rgba(47,221,146,0.1)] rounded-full blur-[100px]" />
                <div className="absolute bottom-[-100px] left-[-100px] w-[400px] h-[400px] bg-[rgba(47,221,146,0.05)] rounded-full blur-[80px]" />
                
                <div className="flex justify-between items-start relative z-10 w-full">
                    <div className="space-y-4 max-w-[60%]">
                        <div className="flex items-center gap-3 mb-6">
                            <div className="h-10 w-10 bg-[#2FDD92] rounded-xl flex items-center justify-center">
                                <Sparkles className="h-6 w-6 text-[#4635B1]" />
                            </div>
                            <span className="text-sm font-black uppercase tracking-[0.4em] text-[#2FDD92]">EduWala AI Diagnostic</span>
                        </div>
                        <h1 className="text-6xl font-heading font-black leading-tight tracking-tight mb-2">
                             Analysis <span className="text-[#2FDD92]">Success</span>
                        </h1>
                        <p className="text-xl text-gray-300 font-medium leading-relaxed">
                            {result.test?.title || "Advanced Proficiency Diagnostic"}<br/>
                            Authored for <span className="text-white font-bold">{session?.user?.name || "Academic Explorer"}</span>
                        </p>
                    </div>

                    <div className="relative flex items-center justify-center scale-110">
                        <svg className="w-64 h-64 transform -rotate-90">
                            <circle cx="128" cy="128" r="110" stroke="rgba(255,255,255,0.05)" strokeWidth="16" fill="transparent" />
                            <circle
                                cx="128" cy="128" r="110" stroke="#2FDD92" strokeWidth="16" fill="transparent"
                                strokeDasharray={691}
                                strokeDashoffset={691 - (691 * result.score) / 100}
                                strokeLinecap="round"
                            />
                        </svg>
                        <div className="absolute flex flex-col items-center">
                            <span className="text-6xl font-heading font-black">{result.score}</span>
                            <span className="text-xs font-black uppercase tracking-widest text-[#2FDD92] mt-1" style={{ opacity: 0.7 }}>Percentile</span>
                        </div>
                    </div>
                </div>

                <div className="mt-auto grid grid-cols-3 gap-8 relative z-10">
                    <div className="bg-[rgba(255,255,255,0.05)] backdrop-blur-md rounded-2xl p-6 border border-[rgba(255,255,255,0.1)]">
                        <p className="text-[10px] font-black text-[#2FDD92] uppercase tracking-[0.2em] mb-2">Accuracy</p>
                        <p className="text-3xl font-heading font-black">{accuracy}%</p>
                    </div>
                    <div className="bg-[rgba(255,255,255,0.05)] backdrop-blur-md rounded-2xl p-6 border border-[rgba(255,255,255,0.1)]">
                        <p className="text-[10px] font-black text-[#2FDD92] uppercase tracking-[0.2em] mb-2">Efficiency</p>
                        <p className="text-3xl font-heading font-black">{efficiency} q/m</p>
                    </div>
                    <div className="bg-[rgba(255,255,255,0.05)] backdrop-blur-md rounded-2xl p-6 border border-[rgba(255,255,255,0.1)] flex flex-col justify-center items-center text-center">
                        <p className="text-[10px] font-black text-white px-3 py-1 bg-[#2FDD92] rounded-full uppercase tracking-[0.2em] mb-2">Check yours at</p>
                        <p className="text-2xl font-black text-[#2FDD92] lowercase">eduwala.in</p>
                    </div>
                </div>
            </div>
        </div>
    );
}
