"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { BrainCircuit, Star, ArrowRight, ShieldCheck, Lock, Sparkles, LayoutDashboard, TrendingUp, AlertCircle } from "lucide-react";
import axios from "axios";
import { toast } from "sonner";

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

export default function MockTestResultPage() {
    const { data: session } = useSession();
    const router = useRouter();
    const [isLoading, setIsLoading] = useState(true);
    const [result, setResult] = useState<any>(null);
    const [isPolling, setIsPolling] = useState(false);

    const fetchResult = async () => {
        if (!session?.user?.id) return;

        try {
            const response = await axios.get(`${API_URL}/mock-test/history?userId=${session.user.id}`);

            if (response.data && response.data.length > 0) {
                const latest = response.data[0]; // Assuming history is sorted desc or we take first
                setResult(latest);

                // Stop polling if published (or just settled)
                if (latest.recommendationStatus === "PUBLISHED" || latest.createdAt) {
                    setIsPolling(false);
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

    useEffect(() => {
        if (session) fetchResult();
    }, [session]);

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
                    <div className="h-20 w-20 border-[6px] border-accent/10 rounded-full" />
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

    return (
        <div className="min-h-screen bg-muted relative overflow-hidden py-24 px-4 md:px-6">
            {/* Background Accents */}
            <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-accent/5 rounded-full blur-[120px] -z-10" />
            <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-primary/5 rounded-full blur-[120px] -z-10" />

            <div className="container max-w-6xl space-y-12 relative z-10">
                {/* Header */}
                <div className="text-center space-y-6">
                    <div className="inline-block px-4 py-1.5 rounded-full bg-accent/10 text-accent text-xs font-bold uppercase tracking-[0.2em] border border-accent/20">
                        Diagnostic Completed
                    </div>
                    <h1 className="text-4xl md:text-5xl font-heading font-black tracking-tight text-primary">
                        Your <span className="text-accent text-glow-accent">Skill Report</span>
                    </h1>
                    <p className="text-gray-500 text-base md:text-lg max-w-3xl mx-auto leading-relaxed font-sans font-medium">
                        Analysis of your performance in the {result.test?.title || "AI Diagnostic Test"}.
                        Our engine has precision-mapped your cognitive trajectory.
                    </p>
                </div>

                <div className="grid lg:grid-cols-12 gap-10">
                    {/* Score Card */}
                    <Card className="border-none shadow-[0_40px_80px_-20px_rgba(0,0,0,0.1)] bg-white rounded-[40px] overflow-hidden lg:col-span-4 relative group">
                        <div className="bg-primary p-12 text-center text-white relative h-full flex flex-col items-center justify-center">
                            <div className="absolute top-0 right-0 w-32 h-32 bg-accent/10 rounded-full blur-2xl group-hover:scale-150 transition-transform duration-700" />

                            <p className="text-[10px] text-gray-400 font-black uppercase tracking-[0.3em] mb-8">Performance Index</p>

                            <div className="relative inline-flex items-center justify-center">
                                <svg className="w-48 h-48 transform -rotate-90">
                                    <circle cx="96" cy="96" r="88" stroke="rgba(255,255,255,0.05)" strokeWidth="12" fill="transparent" />
                                    <circle
                                        cx="96" cy="96" r="88" stroke="var(--color-accent)" strokeWidth="12" fill="transparent"
                                        strokeDasharray={552.9}
                                        strokeDashoffset={552.9 - (552.9 * result.score) / 100}
                                        strokeLinecap="round"
                                        className="transition-all duration-1500 ease-out shadow-[0_0_20px_rgba(0,208,132,0.5)]"
                                    />
                                </svg>
                                <div className="absolute flex flex-col items-center">
                                    <span className="text-4xl font-heading font-black tabular-nums">{result.score}</span>
                                    <span className="text-[10px] font-accent font-bold text-gray-400 uppercase tracking-widest mt-1">Percentile</span>
                                </div>
                            </div>

                            <div className="mt-10 space-y-2">
                                <p className="text-xl font-heading font-black text-white">
                                    {result.score >= 80 ? "Elite Potential" : result.score >= 50 ? "Solid Base" : "High Growth Curve"}
                                </p>
                                <div className="flex items-center justify-center gap-2 text-accent">
                                    <Sparkles className="h-4 w-4" />
                                    <span className="text-[10px] font-accent font-bold uppercase tracking-[0.25em]">AI Verified</span>
                                </div>
                            </div>
                        </div>
                    </Card>

                    {/* Analysis Card */}
                    <Card className="border-none shadow-[0_40px_80px_-20px_rgba(0,0,0,0.05)] rounded-[40px] p-1 md:p-2 bg-white lg:col-span-8 overflow-hidden">
                        <div className="p-8 md:p-12 space-y-10">
                            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                                <div className="space-y-2">
                                    <h3 className="text-2xl font-heading font-black text-primary tracking-tight flex items-center gap-3">
                                        <BrainCircuit className="h-8 w-8 text-accent" />
                                        Neural <span className="text-accent">Analysis</span>
                                    </h3>
                                    <p className="text-gray-500 font-sans font-medium text-sm">Detailed cognitive breakdown and expert feedback.</p>
                                </div>
                                <div className="flex gap-2">
                                    <Button variant="outline" className="rounded-2xl border-gray-100 font-black text-primary" onClick={() => router.push("/dashboard")}>
                                        <LayoutDashboard className="h-4 w-4 mr-2" /> Dashboard
                                    </Button>
                                </div>
                            </div>

                            <div className="grid md:grid-cols-2 gap-6">
                                {/* Summary */}
                                <div className="md:col-span-2 p-6 bg-muted rounded-[32px] border border-gray-50">
                                    <h4 className="font-heading font-black text-primary mb-2 flex items-center gap-2">
                                        <Star className="h-4 w-4 text-accent" /> Executive Summary
                                    </h4>
                                    <p className="text-gray-600 font-sans font-medium text-sm leading-relaxed">
                                        {metadata.summary || result.analysis || "Analysis pending..."}
                                    </p>
                                </div>

                                {/* Strengths */}
                                <div className="p-6 bg-accent/5 rounded-[32px] border border-accent/10">
                                    <h4 className="font-heading font-black text-accent mb-4 flex items-center gap-2">
                                        <TrendingUp className="h-4 w-4 text-accent" /> Strengths
                                    </h4>
                                    <div className="flex flex-wrap gap-2">
                                        {strengths.length > 0 ? strengths.map((s: string, i: number) => (
                                            <Badge key={i} className="bg-accent/10 text-accent hover:bg-accent/20 border-none px-3 py-1 rounded-lg font-accent font-bold text-[10px] uppercase tracking-wider">
                                                {s}
                                            </Badge>
                                        )) : <p className="text-xs text-accent/70 font-sans">None detected</p>}
                                    </div>
                                </div>

                                {/* Weaknesses */}
                                <div className="p-6 bg-destructive/5 rounded-[32px] border border-destructive/10">
                                    <h4 className="font-heading font-black text-destructive mb-4 flex items-center gap-2">
                                        <AlertCircle className="h-4 w-4 text-destructive" /> Focus Areas
                                    </h4>
                                    <div className="flex flex-wrap gap-2">
                                        {weaknesses.length > 0 ? weaknesses.map((w: string, i: number) => (
                                            <Badge key={i} className="bg-destructive/10 text-destructive hover:bg-destructive/20 border-none px-3 py-1 rounded-lg font-accent font-bold text-[10px] uppercase tracking-wider">
                                                {w}
                                            </Badge>
                                        )) : <p className="text-xs text-destructive/70 font-sans">None detected</p>}
                                    </div>
                                </div>
                            </div>

                            {/* Learning Style Badge */}
                            <div className="flex items-center gap-2 justify-center py-4 bg-gray-50 rounded-2xl border border-dashed border-gray-200">
                                <span className="text-xs font-bold text-gray-500 uppercase tracking-widest">Inferred Style:</span>
                                <Badge variant="outline" className="text-primary border-primary font-black">
                                    {learningStyle}
                                </Badge>
                            </div>

                            <div className="pt-4">
                                <div className="grid md:grid-cols-12 gap-8 p-10 bg-primary rounded-[40px] relative overflow-hidden shadow-2xl shadow-blue-900/40 group">
                                    <div className="absolute bottom-0 left-0 w-full h-1 bg-gradient-to-r from-accent to-transparent" />
                                    <div className="md:col-span-3 flex justify-center md:block">
                                        <div className="h-24 w-24 bg-white/10 rounded-3xl flex items-center justify-center backdrop-blur-lg border border-white/10 group-hover:scale-110 transition-transform duration-500">
                                            <TrendingUp className="h-12 w-12 text-accent" />
                                        </div>
                                    </div>

                                    <div className="md:col-span-9 space-y-6 text-center md:text-left">
                                        <div className="space-y-3">
                                            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-accent/20 text-accent text-[10px] font-accent font-bold uppercase tracking-[0.25em] mb-1">
                                                <Star className="h-3 w-3" />
                                                Recommended Action
                                            </div>
                                            <h3 className="text-2xl md:text-3xl font-heading font-black text-white leading-tight tracking-tight">
                                                {result.suggestedCourse?.title || result.metadata?.suggestedCourse || "Precision Learning Path"}
                                            </h3>
                                            <p className="text-gray-300 font-sans font-medium leading-relaxed text-sm md:text-base">
                                                {result.analysis || "Our AI has curated this based on your performance patterns and specific technical gaps."}
                                            </p>
                                        </div>
                                        <div className="flex flex-col sm:flex-row gap-4 pt-2">
                                            <Button
                                                onClick={() => router.push(result.suggestedCourseId ? `/courses/${result.suggestedCourseId}` : "/courses")}
                                                className="bg-accent hover:bg-white hover:text-primary text-white font-accent font-bold h-14 px-10 rounded-2xl text-base transition-all shadow-xl shadow-accent/20 active:scale-95 flex items-center gap-3"
                                            >
                                                Start Recommended Module <ArrowRight className="h-5 w-5" />
                                            </Button>

                                            {(!result.suggestedCourseId || result.score < 40) && (
                                                <Button
                                                    variant="ghost"
                                                    onClick={() => router.push("/mock-test")}
                                                    className="text-gray-400 hover:text-white font-accent font-bold h-14 px-8 rounded-2xl transition-all"
                                                >
                                                    Retake Diagnostic
                                                </Button>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </Card>
                </div>

                <p className="text-center mt-12 text-[10px] font-black text-gray-300 uppercase tracking-[0.4em]">
                    EduWala Intelligent Diagnostic Protocol v3.0
                </p>
            </div>
        </div>
    );
}
