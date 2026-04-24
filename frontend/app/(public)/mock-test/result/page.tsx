"use client";

import { useEffect, useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
    BrainCircuit, 
    TrendingUp, 
    AlertCircle, 
    Timer, 
    CheckCircle2, 
    XCircle, 
    BarChart3, 
    Target, 
    Zap, 
    Download, 
    Share2, 
    History, 
    Clock,
    ChevronLeft,
    RotateCcw,
    LayoutDashboard,
    ChevronDown,
    ChevronUp,
    MinusCircle,
    Sparkles
} from "lucide-react";
import axios from "axios";
import { toast } from "sonner";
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

type TabType = "topic" | "difficulty" | "time" | "review";

export default function MockTestResultPage() {
    const { data: session } = useSession();
    const router = useRouter();
    const [isLoading, setIsLoading] = useState(true);
    const [result, setResult] = useState<any>(null);
    const [history, setHistory] = useState<any[]>([]);
    const [activeTab, setActiveTab] = useState<TabType>("topic");
    const [expandedQuestion, setExpandedQuestion] = useState<string | null>(null);

    const fetchResult = async () => {
        if (!session?.user?.id) return;

        try {
            const response = await axios.get(`${API_URL}/mock-test/history?userId=${session.user.id}`);

            if (response.data && response.data.length > 0) {
                const results = response.data;
                // Redirect to the latest result's detailed page
                router.push(`/test-reports/${results[0].id}`);
            } else {
                toast.error("No test results found.");
                router.push("/mock-test");
            }
        } catch (error) {
            console.error("Failed to fetch results:", error);
            router.push("/mock-test");
        }
    };

    useEffect(() => {
        if (session) fetchResult();
    }, [session]);

    const analytics = useMemo(() => {
        if (!result) return null;

        const details = result.details || [];
        const total = details.length;
        const correct = details.filter((d: any) => d.isCorrect).length;
        const wrong = details.filter((d: any) => !d.isCorrect && d.userAnswer).length;
        const skipped = total - correct - wrong;
        const timeTaken = details.reduce((sum: number, d: any) => sum + (d.timeTaken || 0), 0);
        const score = result.score;

        // Topic Data
        const topicMap = new Map();
        details.forEach((d: any) => {
            const topic = d.question?.topic || "General";
            if (!topicMap.has(topic)) topicMap.set(topic, { name: topic, correct: 0, total: 0 });
            const stats = topicMap.get(topic);
            stats.total++;
            if (d.isCorrect) stats.correct++;
        });
        const topicData = Array.from(topicMap.values()).map(d => ({
            name: d.name,
            score: Math.round((d.correct / d.total) * 100),
            display: `${d.correct}/${d.total}`
        })).sort((a, b) => b.score - a.score);

        // Difficulty Data
        const diffMap: { [key: string]: { c: number, t: number } } = { 
            EASY: { c: 0, t: 0 }, 
            MEDIUM: { c: 0, t: 0 }, 
            HARD: { c: 0, t: 0 } 
        };
        details.forEach((d: any) => {
            const diff = (d.question?.difficulty || "MEDIUM").toUpperCase();
            if (diffMap[diff]) {
                diffMap[diff].t++;
                if (d.isCorrect) diffMap[diff].c++;
            }
        });
        const difficultyData = [
            { name: "Easy", score: diffMap["EASY"].t ? Math.round((diffMap["EASY"].c / diffMap["EASY"].t) * 100) : 0, correct: diffMap["EASY"].c, total: diffMap["EASY"].t },
            { name: "Medium", score: diffMap["MEDIUM"].t ? Math.round((diffMap["MEDIUM"].c / diffMap["MEDIUM"].t) * 100) : 0, correct: diffMap["MEDIUM"].c, total: diffMap["MEDIUM"].t },
            { name: "Hard", score: diffMap["HARD"].t ? Math.round((diffMap["HARD"].c / diffMap["HARD"].t) * 100) : 0, correct: diffMap["HARD"].c, total: diffMap["HARD"].t },
        ];

        // Time Data
        const timeData = details.map((d: any, idx: number) => ({
            name: `Q${idx + 1}`,
            time: d.timeTaken || 0,
            status: d.isCorrect ? "correct" : d.userAnswer ? "wrong" : "skipped"
        }));

        return { total, correct, wrong, skipped, timeTaken, score, topicData, difficultyData, timeData };
    }, [result]);

    const formatTime = (seconds: number) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    };

    if (isLoading) {
        return (
            <div className="min-h-screen flex flex-col items-center justify-center bg-white gap-6">
                <div className="relative">
                    <div className="h-20 w-20 border-[6px] border-[rgba(0,208,132,0.1)] rounded-full" />
                    <div className="h-20 w-20 border-[6px] border-accent border-t-transparent rounded-full animate-spin absolute top-0 left-0" />
                </div>
                <p className="text-primary font-heading font-black text-base animate-pulse tracking-tight">Generating Report...</p>
            </div>
        );
    }

    if (!result || !analytics) return null;

    return (
        <div className="min-h-screen bg-gray-50/50 pb-20">
            {/* Header / Actions */}
            <div className="bg-white border-b border-gray-100 sticky top-0 z-30">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                        <Button variant="ghost" size="icon" onClick={() => router.push("/mock-test")} className="rounded-xl">
                            <ChevronLeft className="h-5 w-5" />
                        </Button>
                        <div>
                            <h1 className="text-xl font-black text-primary tracking-tight leading-tight">
                                {result.test?.title || "Mock Test Report"}
                            </h1>
                            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mt-0.5">
                                {result.test?.category || "General"} • Class {result.metadata?.className || "9"} • {result.metadata?.subject || "Science"}
                            </p>
                        </div>
                    </div>
                    <div className="flex items-center gap-2">
                        <Button variant="outline" onClick={() => router.push("/mock-test")} className="rounded-xl border-gray-100 text-[10px] font-black uppercase tracking-widest h-10 px-4">
                            <RotateCcw className="h-3.5 w-3.5 mr-2" /> Retake
                        </Button>
                        <Button variant="outline" onClick={() => router.push("/mock-test")} className="rounded-xl border-gray-100 text-[10px] font-black uppercase tracking-widest h-10 px-4">
                            <Clock className="h-3.5 w-3.5 mr-2" /> New Test
                        </Button>
                        <Button className="bg-primary hover:bg-primary/90 text-white rounded-xl text-[10px] font-black uppercase tracking-widest h-10 px-6 shadow-lg shadow-primary/20" onClick={() => router.push("/test-reports")}>
                            All Analytics
                        </Button>
                    </div>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8 space-y-8">
                {/* Score Summary Card */}
                <Card className="border-none shadow-[0_30px_60px_-15px_rgba(0,0,0,0.05)] rounded-[40px] overflow-hidden bg-white p-8 md:p-12">
                    <div className="flex flex-col items-center text-center space-y-6">
                        <div className="relative inline-flex items-center justify-center">
                            <svg className="w-48 h-48 transform -rotate-90">
                                <circle cx="96" cy="96" r="88" stroke="#F1F5F9" strokeWidth="12" fill="transparent" />
                                <circle
                                    cx="96" cy="96" r="88" stroke={analytics.score >= 80 ? "#00D084" : analytics.score >= 50 ? "#4635B1" : "#EF4444"} strokeWidth="12" fill="transparent"
                                    strokeDasharray={552.9}
                                    strokeDashoffset={552.9 - (552.9 * analytics.score) / 100}
                                    strokeLinecap="round"
                                    className="transition-all duration-1000 ease-out"
                                />
                            </svg>
                            <div className="absolute flex flex-col items-center">
                                <span className="text-5xl font-black text-primary leading-none">{analytics.score}%</span>
                            </div>
                        </div>
                        
                        <div className="space-y-2">
                            <h2 className={`text-3xl font-black ${analytics.score >= 80 ? "text-emerald-500" : analytics.score >= 50 ? "text-primary" : "text-destructive"}`}>
                                {analytics.score >= 80 ? "Excellent!" : analytics.score >= 50 ? "Stable Performance" : "Needs Work"}
                            </h2>
                            <p className="text-gray-400 font-bold uppercase tracking-widest text-sm">Score: {analytics.correct}/{analytics.total}</p>
                        </div>
                    </div>

                    {/* Quick Stats Grid */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-12">
                        <div className="bg-[#EAFCF4] rounded-3xl p-6 flex flex-col items-center justify-center space-y-2 border border-emerald-100/50">
                            <div className="h-10 w-10 bg-white rounded-2xl flex items-center justify-center shadow-sm">
                                <CheckCircle2 className="h-6 w-6 text-emerald-500" />
                            </div>
                            <span className="text-2xl font-black text-emerald-600 leading-none">{analytics.correct}</span>
                            <span className="text-[10px] font-black text-emerald-600/60 uppercase tracking-widest">Correct</span>
                        </div>
                        <div className="bg-[#FFF1F1] rounded-3xl p-6 flex flex-col items-center justify-center space-y-2 border border-red-100/50">
                            <div className="h-10 w-10 bg-white rounded-2xl flex items-center justify-center shadow-sm">
                                <XCircle className="h-6 w-6 text-red-500" />
                            </div>
                            <span className="text-2xl font-black text-red-600 leading-none">{analytics.wrong}</span>
                            <span className="text-[10px] font-black text-red-600/60 uppercase tracking-widest">Wrong</span>
                        </div>
                        <div className="bg-[#F8FAFC] rounded-3xl p-6 flex flex-col items-center justify-center space-y-2 border border-gray-100">
                            <div className="h-10 w-10 bg-white rounded-2xl flex items-center justify-center shadow-sm">
                                <MinusCircle className="h-6 w-6 text-gray-400" />
                            </div>
                            <span className="text-2xl font-black text-gray-600 leading-none">{analytics.skipped}</span>
                            <span className="text-[10px] font-black text-gray-600/60 uppercase tracking-widest">Skipped</span>
                        </div>
                        <div className="bg-[#F6F4FF] rounded-3xl p-6 flex flex-col items-center justify-center space-y-2 border border-primary/10">
                            <div className="h-10 w-10 bg-white rounded-2xl flex items-center justify-center shadow-sm">
                                <Timer className="h-6 w-6 text-primary" />
                            </div>
                            <span className="text-2xl font-black text-primary leading-none">{formatTime(analytics.timeTaken)}</span>
                            <span className="text-[10px] font-black text-primary/60 uppercase tracking-widest">Time Taken</span>
                        </div>
                    </div>
                </Card>

                {/* Tabs & Content */}
                <div className="space-y-6">
                    <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-hide">
                        {[
                            { id: "topic", label: "Topic Analysis", icon: BarChart3 },
                            { id: "difficulty", label: "Difficulty", icon: Target },
                            { id: "time", label: "Time Analysis", icon: Clock },
                            { id: "review", label: "Answer Review", icon: CheckCircle2 },
                        ].map((tab) => (
                            <button
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id as TabType)}
                                className={`flex items-center gap-2 px-6 h-12 rounded-2xl font-black text-[11px] uppercase tracking-widest transition-all whitespace-nowrap
                                    ${activeTab === tab.id 
                                        ? "bg-primary text-white shadow-lg shadow-primary/20" 
                                        : "bg-white text-gray-400 hover:text-primary hover:bg-white"}`}
                            >
                                <tab.icon className="h-4 w-4" />
                                {tab.label}
                            </button>
                        ))}
                    </div>

                    <Card className="border-none shadow-[0_20px_40px_-10px_rgba(0,0,0,0.03)] rounded-[32px] overflow-hidden bg-white p-8 min-h-[400px]">
                        {activeTab === "topic" && (
                            <div className="space-y-8 animate-in fade-in duration-500">
                                <h3 className="text-2xl font-black text-primary tracking-tight">Topic-wise Analysis</h3>
                                <div className="h-[350px] w-full">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <BarChart layout="vertical" data={analytics.topicData} margin={{ left: 20, right: 40, top: 0, bottom: 0 }}>
                                            <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="#f0f0f0" />
                                            <XAxis type="number" hide />
                                            <YAxis 
                                                dataKey="name" 
                                                type="category" 
                                                axisLine={false} 
                                                tickLine={false} 
                                                width={100}
                                                tick={{ fill: '#64748b', fontSize: 11, fontWeight: 800 }}
                                            />
                                            <Tooltip 
                                                cursor={{ fill: 'transparent' }}
                                                contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 30px rgba(0,0,0,0.05)', padding: '12px' }}
                                            />
                                            <Bar dataKey="score" radius={[0, 8, 8, 0]} barSize={24}>
                                            {analytics.topicData.map((entry: any, index: number) => (
                                                <Cell key={`cell-${index}`} fill={entry.score >= 80 ? "#10B981" : entry.score >= 50 ? "#6366F1" : "#F43F5E"} />
                                            ))}
                                            </Bar>
                                        </BarChart>
                                    </ResponsiveContainer>
                                </div>
                                <div className="bg-red-50/50 border border-red-100 rounded-[24px] p-6 space-y-4">
                                    <div className="flex items-center gap-2 text-destructive">
                                        <AlertCircle className="h-5 w-5" />
                                        <h4 className="font-black text-[12px] uppercase tracking-widest">Weak Areas — Focus Here</h4>
                                    </div>
                                    <div className="space-y-2">
                                        {analytics.topicData.filter(t => t.score < 60).map((t, i) => (
                                            <div key={i} className="flex items-center justify-between">
                                                <span className="text-sm font-bold text-gray-600">{t.name}</span>
                                                <span className="text-sm font-black text-destructive">{t.score}%</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        )}

                        {activeTab === "difficulty" && (
                            <div className="space-y-8 animate-in fade-in duration-500">
                                <h3 className="text-2xl font-black text-primary tracking-tight">Difficulty-wise Performance</h3>
                                <div className="grid md:grid-cols-2 gap-8 items-center">
                                    <div className="h-[300px] w-full">
                                        <ResponsiveContainer width="100%" height="100%">
                                            <BarChart data={analytics.difficultyData} margin={{ top: 20, right: 30, left: 0, bottom: 0 }}>
                                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                                                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 11, fontWeight: 800 }} dy={10} />
                                                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 11, fontWeight: 800 }} domain={[0, 100]} />
                                                <Tooltip cursor={{ fill: 'rgba(0,0,0,0.02)' }} />
                                                <Bar dataKey="score" radius={[8, 8, 0, 0]} barSize={40}>
                                                    {analytics.difficultyData.map((entry, index) => (
                                                        <Cell key={`cell-${index}`} fill={entry.name === "Easy" ? "#10B981" : entry.name === "Medium" ? "#F59E0B" : "#F43F5E"} />
                                                    ))}
                                                </Bar>
                                            </BarChart>
                                        </ResponsiveContainer>
                                    </div>
                                    <div className="space-y-4">
                                        {analytics.difficultyData.map((item, i) => (
                                            <div key={i} className={`p-5 rounded-2xl border flex items-center justify-between transition-all hover:scale-[1.02] 
                                                ${item.name === "Easy" ? "bg-emerald-50/50 border-emerald-100" : item.name === "Medium" ? "bg-amber-50/50 border-amber-100" : "bg-red-50/50 border-red-100"}`}>
                                                <div className="flex items-center gap-3">
                                                    <div className={`h-3 w-3 rounded-full ${item.name === "Easy" ? "bg-emerald-500" : item.name === "Medium" ? "bg-amber-500" : "bg-red-500"}`} />
                                                    <span className="font-black text-primary text-sm">{item.name}</span>
                                                </div>
                                                <div className="text-right">
                                                    <span className="block text-[10px] font-bold text-gray-400 uppercase">{item.correct}/{item.total} correct</span>
                                                    <span className={`font-black text-lg ${item.name === "Easy" ? "text-emerald-600" : item.name === "Medium" ? "text-amber-600" : "text-red-600"}`}>{item.score}%</span>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        )}

                        {activeTab === "time" && (
                            <div className="space-y-8 animate-in fade-in duration-500">
                                <div className="flex items-center justify-between">
                                    <h3 className="text-2xl font-black text-primary tracking-tight">Time per Question</h3>
                                    <div className="text-right">
                                        <span className="block text-[10px] font-black text-gray-400 uppercase tracking-widest">Average</span>
                                        <span className="text-xl font-black text-primary">{Math.round(analytics.timeTaken / analytics.total)}s</span>
                                    </div>
                                </div>
                                <div className="h-[350px] w-full">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <BarChart data={analytics.timeData} margin={{ top: 20, right: 30, left: 0, bottom: 20 }}>
                                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                                            <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 10, fontWeight: 800 }} dy={10} />
                                            <YAxis axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 10, fontWeight: 800 }} />
                                            <Tooltip 
                                                cursor={{ fill: 'rgba(0,0,0,0.02)' }}
                                                content={({ active, payload }) => {
                                                    if (active && payload && payload.length) {
                                                        const data = payload[0].payload;
                                                        return (
                                                            <div className="bg-white p-3 rounded-xl shadow-xl border border-gray-50 flex flex-col gap-1">
                                                                <p className="text-[10px] font-black uppercase text-gray-400">{data.name}</p>
                                                                <p className="text-sm font-black text-primary">{data.time} seconds</p>
                                                                <Badge className={`h-5 text-[8px] font-black uppercase border-none w-fit
                                                                    ${data.status === 'correct' ? 'bg-emerald-100 text-emerald-600' : 
                                                                      data.status === 'wrong' ? 'bg-red-100 text-red-600' : 'bg-gray-100 text-gray-600'}`}>
                                                                    {data.status}
                                                                </Badge>
                                                            </div>
                                                        );
                                                    }
                                                    return null;
                                                }}
                                            />
                                            <Bar dataKey="time" radius={[4, 4, 4, 4]} barSize={20}>
                                                {analytics.timeData.map((entry: any, index: number) => (
                                                    <Cell key={`cell-${index}`} fill={entry.status === 'correct' ? "#10B981" : entry.status === 'wrong' ? "#F43F5E" : "#94a3b8"} />
                                                ))}
                                            </Bar>
                                        </BarChart>
                                    </ResponsiveContainer>
                                </div>
                                <div className="flex items-center justify-center gap-6 pt-4 border-t border-gray-50">
                                    <div className="flex items-center gap-2">
                                        <div className="h-3 w-3 rounded-full bg-emerald-500" />
                                        <span className="text-[10px] font-black text-gray-400 uppercase">Correct</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <div className="h-3 w-3 rounded-full bg-red-500" />
                                        <span className="text-[10px] font-black text-gray-400 uppercase">Wrong</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <div className="h-3 w-3 rounded-full bg-gray-400" />
                                        <span className="text-[10px] font-black text-gray-400 uppercase">Skipped</span>
                                    </div>
                                </div>
                            </div>
                        )}

                        {activeTab === "review" && (
                            <div className="space-y-6 animate-in fade-in duration-500">
                                <div className="flex items-center justify-between mb-8">
                                    <h3 className="text-2xl font-black text-primary tracking-tight">Answer Review</h3>
                                    <div className="flex items-center gap-2">
                                        <Badge className="bg-emerald-100 text-emerald-600 border-none font-black text-[9px] px-3 py-1 uppercase">All</Badge>
                                        <Badge variant="outline" className="text-gray-400 border-gray-100 font-black text-[9px] px-3 py-1 uppercase">Correct</Badge>
                                        <Badge variant="outline" className="text-gray-400 border-gray-100 font-black text-[9px] px-3 py-1 uppercase">Wrong</Badge>
                                        <Badge variant="outline" className="text-gray-400 border-gray-100 font-black text-[9px] px-3 py-1 uppercase">Skipped</Badge>
                                    </div>
                                </div>

                                <div className="space-y-4">
                                    {result.details.map((detail: any, idx: number) => {
                                        const isExpanded = expandedQuestion === detail.id;
                                        return (
                                            <div key={detail.id} className={`border rounded-3xl transition-all duration-300 overflow-hidden
                                                ${detail.isCorrect ? 'bg-emerald-50/20 border-emerald-100/50' : detail.userAnswer ? 'bg-red-50/20 border-red-100/50' : 'bg-gray-50/50 border-gray-100'}`}>
                                                <button 
                                                    onClick={() => setExpandedQuestion(isExpanded ? null : detail.id)}
                                                    className="w-full p-6 flex items-start gap-4 text-left group"
                                                >
                                                    <div className={`mt-1 h-6 w-6 rounded-lg flex items-center justify-center flex-shrink-0 transition-all group-hover:scale-110
                                                        ${detail.isCorrect ? 'bg-emerald-500 text-white' : detail.userAnswer ? 'bg-red-500 text-white' : 'bg-gray-200 text-gray-500'}`}>
                                                        {detail.isCorrect ? <CheckCircle2 className="h-4 w-4" /> : detail.userAnswer ? <XCircle className="h-4 w-4" /> : <MinusCircle className="h-4 w-4" />}
                                                    </div>
                                                    <div className="flex-1 space-y-2">
                                                        <div className="flex items-center gap-3">
                                                            <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Question {idx + 1}</span>
                                                            <span className="text-[10px] font-black text-primary uppercase tracking-widest bg-white/50 px-2 py-0.5 rounded-full border border-gray-100">
                                                                {detail.question?.topic || "General"} • {detail.timeTaken || 0}s
                                                            </span>
                                                        </div>
                                                        <p className="text-sm md:text-base font-bold text-primary leading-tight tracking-tight">
                                                            {detail.question?.text}
                                                        </p>
                                                    </div>
                                                    <div className="mt-1 transition-transform duration-300">
                                                        {isExpanded ? <ChevronUp className="h-5 w-5 text-gray-400" /> : <ChevronDown className="h-5 w-5 text-gray-400" />}
                                                    </div>
                                                </button>

                                                {isExpanded && (
                                                    <div className="px-6 pb-8 space-y-6 animate-in slide-in-from-top-2 duration-300">
                                                        <div className="grid sm:grid-cols-2 gap-3">
                                                            {(detail.question?.options || []).map((opt: string, i: number) => {
                                                                const isCorrect = opt === detail.question?.correctAnswer;
                                                                const isUserChoice = opt === detail.userAnswer;
                                                                return (
                                                                    <div key={i} className={`p-4 rounded-2xl border flex items-center justify-between text-sm
                                                                        ${isCorrect ? 'bg-emerald-50 border-emerald-200 text-emerald-700' : 
                                                                          isUserChoice ? 'bg-red-50 border-red-200 text-red-700' : 'bg-white border-gray-100 text-gray-600'}`}>
                                                                        <div className="flex items-center gap-3">
                                                                            <div className={`h-6 w-6 rounded-lg flex items-center justify-center font-black text-[10px]
                                                                                ${isCorrect ? 'bg-emerald-500 text-white' : 
                                                                                  isUserChoice ? 'bg-red-500 text-white' : 'bg-gray-100 text-gray-400'}`}>
                                                                                {String.fromCharCode(65 + i)}
                                                                            </div>
                                                                            <span className="font-bold">{opt}</span>
                                                                        </div>
                                                                        {isCorrect && <CheckCircle2 className="h-4 w-4" />}
                                                                        {isUserChoice && !isCorrect && <XCircle className="h-4 w-4" />}
                                                                    </div>
                                                                );
                                                            })}
                                                        </div>
                                                        <div className="bg-blue-50/50 border border-blue-100 rounded-2xl p-6 space-y-2">
                                                            <h4 className="text-[10px] font-black text-blue-600 uppercase tracking-widest flex items-center gap-2">
                                                                <Sparkles className="h-3.5 w-3.5" /> Explanation
                                                            </h4>
                                                            <p className="text-xs md:text-sm text-blue-800/80 font-medium leading-relaxed">
                                                                {detail.question?.explanation || "No explanation provided for this question."}
                                                            </p>
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        )}
                    </Card>
                </div>
            </div>
        </div>
    );
};
