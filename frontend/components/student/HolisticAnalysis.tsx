"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { BrainCircuit, Sparkles, AlertCircle, Loader2 } from "lucide-react";
import { studentService } from "@/services/student.service";
import ReactMarkdown from "react-markdown";
import { toast } from "sonner";

interface HolisticAnalysisProps {
    userId: string;
}

export function HolisticAnalysis({ userId }: HolisticAnalysisProps) {
    const [analysis, setAnalysis] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const fetchAnalysis = async () => {
        setIsLoading(true);
        setError(null);
        try {
            const data = await studentService.getHolisticAnalysis(userId);
            setAnalysis(data);
        } catch (err: any) {
            console.error("Failed to fetch holistic analysis", err);
            const message = err.response?.data?.message || "Take at least one mock test to unlock AI Holistic Analysis!";
            setError(message);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <Card className="border-2 border-indigo-100 shadow-lg overflow-hidden relative group">
            <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                <BrainCircuit className="w-24 h-24 text-indigo-600" />
            </div>
            
            <CardHeader className="bg-gradient-to-r from-indigo-50 to-white pb-6">
                <div className="flex items-center gap-2 mb-2">
                    <Sparkles className="w-5 h-5 text-indigo-600" />
                    <span className="text-[10px] font-black uppercase tracking-widest text-indigo-600">AI Powered</span>
                </div>
                <CardTitle className="text-2xl font-black text-[#0F172A] leading-tight">
                    Your Holistic Growth Journey
                </CardTitle>
                <CardDescription className="text-slate-600 max-w-xl text-sm font-medium">
                    Our AI analyzes your entire test history to pinpoint your trajectory, 3-month roadmap, and motivation profile.
                </CardDescription>
            </CardHeader>

            <CardContent className="pt-6">
                {!analysis && !isLoading && !error && (
                    <div className="flex flex-col items-center justify-center py-10 text-center">
                        <div className="bg-indigo-50 p-4 rounded-full mb-4">
                            <BrainCircuit className="w-8 h-8 text-indigo-600" />
                        </div>
                        <h4 className="font-bold text-[#0F172A] mb-2 text-lg">Analyze Your Performance</h4>
                        <p className="text-slate-500 text-sm max-w-sm mb-6 font-medium">
                            Ready to see your long-term growth strategy? Click below to generate your personalized journey analysis.
                        </p>
                        <Button 
                            onClick={fetchAnalysis}
                            className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-8 shadow-md shadow-indigo-200"
                        >
                            Generate Analysis
                        </Button>
                    </div>
                )}

                {isLoading && (
                    <div className="flex flex-col items-center justify-center py-20 text-center space-y-4">
                        <Loader2 className="w-10 h-10 text-indigo-600 animate-spin" />
                        <div>
                            <p className="font-black text-[#0F172A] text-lg">AI is Synthesizing Your Journey...</p>
                            <p className="text-slate-500 text-sm font-medium">This may take up to 30 seconds</p>
                        </div>
                    </div>
                )}

                {error && (
                    <div className="flex flex-col items-center justify-center py-10 text-center">
                        <div className="bg-amber-50 p-4 rounded-full mb-4">
                            <AlertCircle className="w-8 h-8 text-amber-600" />
                        </div>
                        <h4 className="font-bold text-[#0F172A] mb-2">{error}</h4>
                        <p className="text-slate-500 text-sm max-w-sm mb-6">
                            Make sure you've completed some tests so the AI has enough data to analyze.
                        </p>
                        <Button 
                            variant="outline"
                            onClick={fetchAnalysis}
                            className="font-bold"
                        >
                            Try Again
                        </Button>
                    </div>
                )}

                {analysis && (
                    <div className="prose prose-indigo max-w-none pt-2 animate-in fade-in slide-in-from-bottom-2 duration-700">
                        <ReactMarkdown 
                            components={{
                                h1: ({node, ...props}) => <h1 className="text-2xl font-black text-[#0F172A] mb-4 mt-8 first:mt-0" {...props} />,
                                h2: ({node, ...props}) => <h2 className="text-xl font-black text-[#0F172A] mb-3 mt-6 border-l-4 border-indigo-600 pl-3" {...props} />,
                                h3: ({node, ...props}) => <h3 className="text-lg font-bold text-[#0F172A] mb-2 mt-4" {...props} />,
                                p: ({node, ...props}) => <p className="text-slate-700 leading-relaxed mb-4 font-medium" {...props} />,
                                ul: ({node, ...props}) => <ul className="list-disc list-inside space-y-2 mb-6" {...props} />,
                                li: ({node, ...props}) => <li className="text-slate-700 font-medium" {...props} />,
                                strong: ({node, ...props}) => <strong className="text-indigo-900 font-black" {...props} />,
                            }}
                        >
                            {analysis}
                        </ReactMarkdown>

                        <div className="mt-10 pt-6 border-t border-indigo-50 flex justify-between items-center">
                            <p className="text-slate-400 text-xs font-bold uppercase tracking-widest">Analysis Snapshot • {new Date().toLocaleDateString()}</p>
                            <Button variant="ghost" size="sm" onClick={fetchAnalysis} className="text-indigo-600 hover:text-indigo-700 font-bold text-xs uppercase tracking-wider">
                                Refresh Strategy
                            </Button>
                        </div>
                    </div>
                )}
            </CardContent>
        </Card>
    );
}
