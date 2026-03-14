"use client";

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { BrainCircuit, TrendingUp, ChevronRight, Calendar, AlertCircle, CheckCircle2, Zap, Sparkles } from "lucide-react";
import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { studentService } from "@/services/student.service";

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

    return (
        <div className="space-y-5 md:space-y-6 min-h-screen bg-[#FDFDFF] relative overflow-hidden p-4 md:p-6">
            {/* Ambient background glows */}
            <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-accent/5 blur-[100px] -z-10" />
            <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-primary/5 blur-[100px] -z-10" />

            <div className="flex flex-col gap-1 relative">
                <div className="flex items-center gap-2 mb-0.5">
                    <div className="h-1 bg-accent w-6 rounded-full" />
                    <span className="text-[10px] font-bold text-primary uppercase tracking-widest">Performance Insights</span>
                </div>
                <h1 className="text-xl md:text-2xl font-black tracking-tight text-primary leading-tight">
                    Your AI Diagnostic <span className="text-accent">Reports</span>
                </h1>
                <p className="text-xs text-gray-400 font-medium max-w-xl leading-relaxed">
                    Review your past assessments and discover personalized paths for growth based on our deep analysis of your skills.
                </p>
            </div>

            <div className="grid gap-4 relative">
                {isLoading ? (
                    <div className="space-y-4">
                        {[1, 2].map(i => <div key={i} className="h-32 bg-white rounded-2xl animate-pulse" />)}
                    </div>
                ) : reports.length === 0 ? (
                    <div className="text-center py-16 bg-white rounded-3xl shadow-[0_20px_40px_-10px_rgba(0,0,0,0.05)] border border-dashed border-gray-200 max-w-3xl mx-auto">
                        <div className="h-16 w-16 bg-gray-50 rounded-2xl flex items-center justify-center mx-auto mb-6">
                            <BrainCircuit className="h-8 w-8 text-gray-200" />
                        </div>
                        <h3 className="text-xl font-black text-primary mb-2">No Reports Yet</h3>
                        <p className="text-sm text-gray-400 font-medium mb-8 max-w-sm mx-auto">Take your first AI diagnostic test to unlock comprehensive insights into your learning profile.</p>
                        <Button className="bg-primary hover:bg-accent text-white px-8 h-10 rounded-xl text-sm font-bold shadow-lg shadow-blue-900/20 transition-all">
                            Take a Diagnostic Test
                        </Button>
                    </div>
                ) : (
                    reports.map((report) => (
                        <div key={report.id}>
                            <Card className="border-none shadow-sm bg-white hover:shadow-md transition-all duration-500 rounded-2xl overflow-hidden group border-b-2 border-transparent hover:border-accent/20">
                                <div className="flex flex-col md:flex-row divide-y md:divide-y-0 md:divide-x divide-gray-50">
                                    <div className="p-4 md:w-48 bg-gray-50/50 flex flex-col justify-center items-center text-center">
                                        <div className="relative group/score">
                                            <div className="absolute inset-0 bg-accent/10 rounded-full blur-xl group-hover/score:scale-125 transition-transform duration-700" />
                                            <div className="h-14 w-14 rounded-full bg-white flex items-center justify-center shadow-sm mb-2 relative z-10 border border-gray-50">
                                                <span className="text-lg font-black text-primary tracking-tighter">{report.score}%</span>
                                            </div>
                                        </div>
                                        <div className="text-[7px] font-bold text-gray-300 uppercase tracking-widest mb-1.5">Overall Score</div>
                                        <Badge variant="outline" className="bg-white border-gray-100 text-primary h-5 px-3 rounded-full font-bold text-[7px] uppercase tracking-widest shadow-sm">
                                            {report.score >= 80 ? 'Excellent' : report.score >= 60 ? 'Good Standing' : 'Needs Focus'}
                                        </Badge>
                                    </div>

                                    <div className="p-4 flex-1 flex flex-col justify-between">
                                        <div className="space-y-2">
                                            <div className="flex items-center justify-between">
                                                <div className="flex items-center gap-2 text-primary">
                                                    <div className="h-6 w-6 bg-primary/5 rounded-md flex items-center justify-center">
                                                        <BrainCircuit className="h-3.5 w-3.5 text-primary" />
                                                    </div>
                                                    <h3 className="text-sm font-black tracking-tight">{report.test?.category || "Diagnostic Analysis"}</h3>
                                                </div>
                                                <div className="flex items-center gap-1.5 text-gray-300">
                                                    <Calendar className="h-3 w-3" />
                                                    <span className="text-[9px] font-bold uppercase tracking-widest">
                                                        {new Date(report.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                                                    </span>
                                                </div>
                                            </div>
                                            <p className="text-xs text-gray-500 leading-relaxed font-medium italic">
                                                &quot;{report.analysisData?.summary || report.analysis || "Test analysis pending..."}&quot;
                                            </p>
                                        </div>

                                        <div className="mt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                                            {report.suggestedCourse && (
                                                <div className="flex items-center gap-2 px-3 py-1.5 bg-primary/5 rounded-lg border border-primary/20">
                                                    <TrendingUp className="h-3 w-3 text-accent" />
                                                    <div className="flex flex-col">
                                                        <span className="text-[7px] font-bold text-accent uppercase tracking-widest leading-none mb-0.5">Recommended</span>
                                                        <span className="text-[10px] font-bold text-primary">{report.suggestedCourse.title}</span>
                                                    </div>
                                                </div>
                                            )}
                                            <Button
                                                variant="ghost"
                                                className="h-8 rounded-lg gap-1.5 text-[10px] font-bold text-primary hover:bg-gray-50 hover:text-accent group-hover:translate-x-1 transition-all"
                                                onClick={() => setExpandedId(expandedId === report.id ? null : report.id)}
                                            >
                                                {expandedId === report.id ? 'Hide' : 'View'} Analysis <ChevronRight className="h-3 w-3" />
                                            </Button>
                                        </div>
                                    </div>
                                </div>
                            </Card>

                            {/* Expanded Analysis Section */}
                            {expandedId === report.id && report.analysisData && (
                                <Card className="border-none shadow-sm bg-gradient-to-br from-primary/5 to-accent/5 rounded-2xl mt-2 overflow-hidden">
                                    <CardContent className="p-6 space-y-6">
                                        {/* Summary */}
                                        <div className="space-y-2">
                                            <h4 className="font-bold text-sm text-primary flex items-center gap-2">
                                                <BrainCircuit className="h-4 w-4" />
                                                Overall Assessment
                                            </h4>
                                            <p className="text-xs text-gray-600 leading-relaxed">{report.analysisData.summary}</p>
                                        </div>

                                        {/* Learning Style */}
                                        <div className="space-y-2">
                                            <h4 className="font-bold text-sm text-primary flex items-center gap-2">
                                                <Zap className="h-4 w-4" />
                                                Learning Style
                                            </h4>
                                            <Badge className="bg-accent/20 text-accent border border-accent/30 hover:bg-accent/30">
                                                {report.analysisData.learningStyle}
                                            </Badge>
                                        </div>

                                        {/* Weak Areas */}
                                        <div className="space-y-2">
                                            <h4 className="font-bold text-sm text-primary flex items-center gap-2">
                                                <AlertCircle className="h-4 w-4 text-orange-500" />
                                                Areas for Improvement
                                            </h4>
                                            <div className="flex flex-wrap gap-2">
                                                {report.analysisData.weakAreas?.map((area, i) => (
                                                    <Badge key={i} variant="outline" className="border-orange-200 text-orange-700 bg-orange-50">
                                                        {area}
                                                    </Badge>
                                                ))}
                                            </div>
                                        </div>

                                        {/* Strong Areas */}
                                        <div className="space-y-2">
                                            <h4 className="font-bold text-sm text-primary flex items-center gap-2">
                                                <CheckCircle2 className="h-4 w-4 text-green-500" />
                                                Your Strengths
                                            </h4>
                                            <div className="flex flex-wrap gap-2">
                                                {report.analysisData.strongAreas?.map((area, i) => (
                                                    <Badge key={i} variant="outline" className="border-green-200 text-green-700 bg-green-50">
                                                        {area}
                                                    </Badge>
                                                ))}
                                            </div>
                                        </div>

                                        {/* Course Recommendation Reason */}
                                        <div className="space-y-2">
                                            <h4 className="font-bold text-sm text-primary flex items-center gap-2">
                                                <TrendingUp className="h-4 w-4 text-accent" />
                                                Why This Course?
                                            </h4>
                                            <p className="text-xs text-gray-600 leading-relaxed bg-white/50 p-3 rounded-lg border border-primary/10">
                                                {report.analysisData.courseReason}
                                            </p>
                                        </div>

                                        {/* Operational Insights */}
                                        {report.analysisData.operationalInsights && (
                                            <div className="space-y-2">
                                                <h4 className="font-bold text-sm text-primary">Performance Insights</h4>
                                                <p className="text-xs text-gray-600 leading-relaxed bg-white/50 p-3 rounded-lg border border-primary/10">
                                                    {report.analysisData.operationalInsights}
                                                </p>
                                            </div>
                                        )}
                                    </CardContent>
                                </Card>
                            )}
                        </div>
                    ))
                )}
            </div>

            <Card className="bg-primary border-none shadow-lg text-white rounded-3xl overflow-hidden relative group/banner mt-8">
                <div className="absolute top-0 right-0 w-[40%] h-full bg-accent skew-x-[-20deg] translate-x-[20%] opacity-10 group-hover:translate-x-[15%] transition-transform duration-1000" />
                <CardHeader className="text-center p-6 md:p-8 pb-3 relative z-10">
                    <CardTitle className="text-xl md:text-2xl font-black mb-1 tracking-tight">Ready to Check Your <span className="text-accent italic">Progress?</span></CardTitle>
                    <CardDescription className="text-white/60 text-sm font-medium max-w-lg mx-auto">
                        Take a fresh diagnostic test to see how your skills have evolved.
                    </CardDescription>
                </CardHeader>
                <div className="flex justify-center p-6 md:p-8 pt-0 relative z-10">
                    <Button
                        onClick={handleInitializeFreshScan}
                        disabled={isInitializing}
                        className="bg-accent hover:bg-white hover:text-accent transition-all duration-500 px-6 h-10 text-xs font-black shadow-xl shadow-accent/20 rounded-xl disabled:opacity-70 disabled:cursor-not-allowed flex items-center gap-2"
                    >
                        <Sparkles className="h-3.5 w-3.5" />
                        {isInitializing ? 'Preparing Test...' : 'Start New Test'}
                    </Button>
                </div>
            </Card>

            <p className="text-center mt-12 text-[9px] font-black text-gray-300 uppercase tracking-[0.3em]">
                EduWala Intelligent Diagnostics
            </p>
        </div>
    );
}