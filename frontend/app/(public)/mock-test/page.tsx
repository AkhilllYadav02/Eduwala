"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { BrainCircuit, Clock, Zap, Award, AlertCircle, Check, ArrowRight, Target, Shield, Sparkles } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import adminService from "@/services/admin.service";
import { studentService } from "@/services/student.service";
import { useRouter } from "next/navigation";
// For this MVP we'll check via the transaction/history api or a local flag

const GOALS = [
    { id: "career", label: "Career Exploration" },
    { id: "exam", label: "Exam Preparation" },
    { id: "curiosity", label: "Just Curious" },
];

const DURATIONS = [
    { id: "quick", label: "Quick (10 mins)", time: 10 },
    { id: "full", label: "Full (30 mins)", time: 30 },
];

export default function MockTestPage() {
    const { data: session, status } = useSession();
    const router = useRouter();
    const [hasAttempted, setHasAttempted] = useState<boolean | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [selectedGoal, setSelectedGoal] = useState<string | null>(null);
    const [selectedDuration, setSelectedDuration] = useState<number | null>(null);

    const isLoggedIn = status === "authenticated";

    useEffect(() => {
        const checkAttempt = async () => {
            if (!isLoggedIn || !session?.user?.id) {
                setIsLoading(false);
                return;
            }
            try {
                // Fetch real history from backend
                const history = await studentService.getTestReports(session.user.id);
                // Check if any test in history is of type 'AI Diagnostic'
                const diagnosticAttempt = history.find((report: any) => report.test?.category === "AI Diagnostic");

                if (diagnosticAttempt) {
                    setHasAttempted(true);
                } else {
                    setHasAttempted(false);
                }
            } catch (e) {
                console.error("Failed to check diagnostic history", e);
                // Fallback to false so user isn't blocked by error, but log it
                setHasAttempted(false);
            } finally {
                setIsLoading(false);
            }
        };
        checkAttempt();
    }, [status, session?.user?.id]);

    if (isLoading) return (
        <div className="h-screen flex items-center justify-center bg-white">
            <div className="flex flex-col items-center gap-4">
                <div className="h-12 w-12 border-4 border-accent border-t-transparent rounded-full animate-spin" />
                <p className="font-bold text-primary animate-pulse">Preparing Assessments...</p>
            </div>
        </div>
    );

    return (
        <div className="min-h-screen bg-white relative overflow-hidden">
            {/* Background Blobs */}
            <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-[rgba(0,208,132,0.05)] rounded-full blur-[120px] -z-10" />
            <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-blue-50/50 rounded-full blur-[120px] -z-10" />

            <div className="container py-16 md:py-20 px-4 md:px-6 relative z-10">
                <div className="text-center space-y-5 mb-12">
                    <div className="inline-block px-4 py-1.5 rounded-full bg-[rgba(0,208,132,0.1)] text-accent text-[10px] font-accent font-bold uppercase tracking-[0.25em] border border-[rgba(0,208,132,0.2)]">
                        AI-Powered Assessment
                    </div>
                    <h1 className="text-3xl md:text-4xl font-heading font-black tracking-tight text-primary leading-tight text-balance">
                        Discover Your <span className="text-accent text-glow-accent">True Potential</span>
                    </h1>
                    <p className="max-w-2xl mx-auto text-gray-500 font-sans font-medium text-base leading-relaxed">
                        {hasAttempted
                            ? "You've already started your journey! Take another assessment to update your profile and see your growth trajectory in real-time."
                            : "Our AI-powered diagnostic test is the first step. In just 10 minutes, uncover your hidden strengths and get a data-driven recommendation for your ideal career path."}
                    </p>
                </div>

                <div className="grid lg:grid-cols-2 gap-12 max-w-6xl mx-auto items-center">
                    {/* Test Card */}
                    <div className="relative group">
                        <div className="absolute -inset-4 bg-gradient-to-r from-accent to-blue-600 rounded-[50px] blur-2xl opacity-10 group-hover:opacity-20 transition-opacity duration-500" />
                        <Card className="border border-gray-100 shadow-[0_20px_40px_-10px_rgba(0,0,0,0.08),0_10px_10px_-5px_rgba(0,0,0,0.02)] bg-white rounded-3xl relative overflow-hidden p-4 md:p-6 transition-all duration-500">
                            <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-accent to-primary" />
                            <CardHeader className="pb-6">
                                <div className="h-16 w-16 bg-[rgba(0,208,132,0.1)] rounded-2xl flex items-center justify-center mb-5 shadow-sm border border-[rgba(0,208,132,0.1)]">
                                    <BrainCircuit className="h-8 w-8 text-accent" />
                                </div>
                                <CardTitle className="text-xl md:text-2xl font-heading font-black text-primary mb-2">AI Career Aptitude Test</CardTitle>
                                <CardDescription className="text-sm font-sans font-medium text-gray-500">
                                    Personalize your assessment. Select your primary goal and preferred test duration to begin.
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-8">

                                <div>
                                    <h3 className="text-[10px] font-accent font-bold text-gray-400 uppercase tracking-[0.2em] mb-4">1. Select Your Goal</h3>
                                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                                        {GOALS.map((goal) => (
                                            <button
                                                key={goal.id}
                                                onClick={() => setSelectedGoal(goal.id)}
                                                className={`p-5 rounded-2xl border text-left transition-all ${selectedGoal === goal.id
                                                    ? "bg-[rgba(0,208,132,0.1)] border-[rgba(0,208,132,0.3)] ring-2 ring-accent shadow-lg shadow-[rgba(0,208,132,0.1)]"
                                                    : "bg-[rgba(249,250,251,0.3)] border-gray-100 hover:bg-[rgba(0,208,132,0.05)]"
                                                    }`}
                                            >
                                                <div className="flex items-center justify-between">
                                                    <span className="font-heading font-black text-sm text-primary">{goal.label}</span>
                                                    {selectedGoal === goal.id && <Check className="h-4 w-4 text-accent" />}
                                                </div>
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                <div>
                                    <h3 className="text-[10px] font-accent font-bold text-gray-400 uppercase tracking-[0.2em] mb-4">2. Choose Test Duration</h3>
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                        {DURATIONS.map((duration) => (
                                            <button
                                                key={duration.id}
                                                onClick={() => setSelectedDuration(duration.time)}
                                                className={`p-5 rounded-2xl border text-left transition-all ${selectedDuration === duration.time
                                                    ? "bg-[rgba(0,208,132,0.1)] border-[rgba(0,208,132,0.3)] ring-2 ring-accent shadow-lg shadow-[rgba(0,208,132,0.1)]"
                                                    : "bg-[rgba(249,250,251,0.3)] border-gray-100 hover:bg-[rgba(0,208,132,0.05)]"
                                                    }`}
                                            >
                                                <div className="flex items-center justify-between">
                                                    <span className="font-heading font-black text-sm text-primary">{duration.label}</span>
                                                    {selectedDuration === duration.time && <Check className="h-4 w-4 text-accent" />}
                                                </div>
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                <div className="pt-4 space-y-3">
                                    {isLoggedIn ? (
                                        <>
                                            <Button
                                                size="lg"
                                                className="w-full text-base h-12 bg-accent hover:opacity-90 text-white rounded-xl font-heading font-black shadow-lg shadow-[rgba(0,208,132,0.2)] transition-all hover:scale-[1.02] flex items-center gap-2"
                                                disabled={!selectedGoal || !selectedDuration}
                                                onClick={() => router.push(`/mock-test/start?goal=${selectedGoal}&duration=${selectedDuration}`)}
                                            >
                                                {hasAttempted ? "Start New Assessment" : "Start My Assessment"} <ArrowRight className="h-4 w-4" />
                                            </Button>
                                            {hasAttempted && (
                                                <Link href="/test-reports" className="block">
                                                    <Button variant="outline" size="lg" className="w-full text-xs h-10 border-indigo-100 text-indigo-600 rounded-xl font-bold transition-all">
                                                        View Past Reports
                                                    </Button>
                                                </Link>
                                            )}
                                        </>
                                    ) : (
                                        <Link href={`/login?callbackUrl=/mock-test`}>
                                            <Button size="lg" className="w-full text-base h-12 bg-accent hover:opacity-90 text-white rounded-xl font-heading font-black shadow-lg shadow-[rgba(0,208,132,0.2)] transition-all hover:scale-[1.02]">
                                                Login to Start Assessment
                                            </Button>
                                        </Link>
                                    )}
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Features List */}
                    <div className="space-y-8">
                        <div className="space-y-3">
                            <h3 className="text-2xl md:text-3xl font-heading font-black text-primary text-balance">How It <span className="text-accent">Works</span></h3>
                            <p className="text-gray-500 font-sans font-medium text-base">A continuous journey of discovery and growth.</p>
                        </div>
                        <div className="space-y-4">
                            {[
                                { title: "Iterative Benchmarking", desc: "Take assessments regularly to track how your skills evolve. Our AI monitors your trajectory to ensure you're always on the right path.", color: "bg-accent text-white", icon: Target },
                                { title: "Secure & Permanent Profile", desc: "Every result is saved permanently, allowing our Holistic Analysis engine to synthesize long-term growth strategies for you.", color: "bg-primary text-white", icon: Shield },
                                { title: "Neural Journey Mapping", desc: "Our adaptive AI identifies natural talents over time, suggesting career pivots and learning milestones as you progress.", color: "bg-accent text-white", icon: Sparkles },
                            ].map((feature, i) => (
                                <div key={i} className="flex gap-4 p-6 rounded-2xl bg-white border border-gray-100 shadow-[0_4px_6px_-1px_rgba(0,0,0,0.05)] hover:shadow-xl hover:shadow-blue-900/5 hover:-translate-y-1 transition-all duration-300 group">
                                    <div className={`h-10 w-10 rounded-xl ${feature.color} flex items-center justify-center shrink-0 shadow-lg group-hover:scale-110 transition-all`}>
                                        <feature.icon className="h-5 w-5" />
                                    </div>
                                    <div className="space-y-2">
                                        <h4 className="text-lg font-heading font-black text-primary">{feature.title}</h4>
                                        <p className="text-xs md:text-sm text-gray-500 font-sans font-medium leading-relaxed">{feature.desc}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
