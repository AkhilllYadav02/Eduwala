"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Clock, CheckCircle2, AlertCircle, ChevronRight, ChevronLeft, Loader2, BrainCircuit } from "lucide-react";
import api from "@/lib/api";
import { toast } from "sonner";

interface Question {
    id: string | number;
    question: string;
    options: string[];
    answer: string;
}

import { useSession } from "next-auth/react";
import { Suspense, useEffect, useState, useCallback, useRef } from "react";
import { useRouter, useSearchParams } from "next/navigation";

function MockTestContent() {
    const { data: session, status } = useSession();
    const router = useRouter();
    const searchParams = useSearchParams();
    const [isLoading, setIsLoading] = useState(true);
    const [isLoadingMore, setIsLoadingMore] = useState(false);
    const [questions, setQuestions] = useState<Question[]>([]);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [answers, setAnswers] = useState<Record<string, string>>({});
    const [timeLeft, setTimeLeft] = useState(600); // 10 minutes
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [testId, setTestId] = useState<string | null>(null);
    const [capReached, setCapReached] = useState(false);
    const [startTime, setStartTime] = useState<number>(Date.now());
    const [timeSpent, setTimeSpent] = useState<Record<string, number>>({});
    const isFetchingMoreRef = useRef(false);
    const prevIndexRef = useRef(currentIndex);
    const questionsRef = useRef(questions);

    const selectedDurationMins = Math.max(
        5,
        Number(searchParams?.get("duration")) || 10
    );
    const testDurationSecs = selectedDurationMins * 60;
    const initialBatchSize = selectedDurationMins >= 30 ? 10 : 5;
    const incrementalBatchSize = selectedDurationMins >= 30 ? 8 : 5;

    useEffect(() => {
        questionsRef.current = questions;
    }, [questions]);

    const fetchQuestions = useCallback(async () => {
        if (status !== "authenticated" || !session?.user?.id || questions.length > 0 || isSubmitting) return;

        try {
            const goal = searchParams?.get("goal");
            const topic = goal === "exam"
                ? "Exam Preparation"
                : goal === "career"
                    ? "Career Aptitude"
                    : "General Intelligence";
            const difficulty = selectedDurationMins >= 30 ? "Hard" : "Medium";

            const response = await api.get(`/mock-test/generate`, {
                params: {
                    userId: (session.user as any).id,
                    topic,
                    difficulty,
                    count: initialBatchSize,
                    duration: selectedDurationMins,
                },
            });
            setQuestions(response.data.questions);
            setTestId(response.data.testId);
            setCapReached(Boolean(response.data.capReached));
            setTimeLeft(testDurationSecs);
            setIsLoading(false);
        } catch (error: any) {
            console.error("Failed to fetch questions:", error);
            toast.error(error.response?.data?.message || "Failed to load test. Please try again.");
            // If already attempted or profile missing, redirect back
            if (error.response?.status === 400) {
                router.push("/mock-test");
            } else {
                setIsLoading(false);
            }
        }
    }, [router, session?.user?.id, status, questions.length, isSubmitting, searchParams, selectedDurationMins, initialBatchSize, testDurationSecs]);

    useEffect(() => {
        if (status === "unauthenticated") {
            router.push("/login");
        } else if (status === "authenticated") {
            fetchQuestions();
        }
    }, [status, fetchQuestions, router]);

    useEffect(() => {
        if (isLoading || isSubmitting || timeLeft <= 0) return;

        const timer = setInterval(() => {
            setTimeLeft(prev => {
                if (prev <= 1) {
                    clearInterval(timer);
                    handleSubmit();
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);

        return () => clearInterval(timer);
    }, [isLoading, isSubmitting, timeLeft]);

    const fetchMoreQuestions = useCallback(async () => {
        if (
            status !== "authenticated" ||
            !session?.user?.id ||
            isSubmitting ||
            isFetchingMoreRef.current ||
            capReached ||
            timeLeft <= 0
        ) {
            return;
        }

        isFetchingMoreRef.current = true;
        setIsLoadingMore(true);

        try {
            const goal = searchParams?.get("goal");
            const topic = goal === "exam"
                ? "Exam Preparation"
                : goal === "career"
                    ? "Career Aptitude"
                    : "General Intelligence";
            const difficulty = selectedDurationMins >= 30 ? "Hard" : "Medium";

            const response = await api.get(`/mock-test/generate`, {
                params: {
                    userId: (session.user as any).id,
                    topic,
                    difficulty,
                    count: incrementalBatchSize,
                    duration: selectedDurationMins,
                },
            });

            const incoming = response.data?.questions ?? [];
            setCapReached(Boolean(response.data?.capReached));
            if (incoming.length > 0) {
                setQuestions(prev => {
                    const existingIds = new Set(prev.map(q => String(q.id)));
                    const uniqueIncoming = incoming.filter((q: Question) => !existingIds.has(String(q.id)));
                    return [...prev, ...uniqueIncoming];
                });
            }
        } catch (error) {
            console.error("Failed to fetch additional questions:", error);
        } finally {
            isFetchingMoreRef.current = false;
            setIsLoadingMore(false);
        }
    }, [status, session?.user?.id, isSubmitting, capReached, timeLeft, searchParams, selectedDurationMins, incrementalBatchSize]);

    useEffect(() => {
        if (isLoading || isSubmitting || capReached || timeLeft <= 0 || questions.length === 0) return;
        const remainingQuestions = questions.length - (currentIndex + 1);
        if (remainingQuestions <= 2) {
            fetchMoreQuestions();
        }
    }, [currentIndex, questions.length, isLoading, isSubmitting, capReached, timeLeft, fetchMoreQuestions]);

    useEffect(() => {
        const now = Date.now();
        const delta = Math.floor((now - startTime) / 1000);

        const prevIdx = prevIndexRef.current;
        if (questions[prevIdx]) {
            const prevQuestionId = questions[prevIdx].id;
            setTimeSpent(prev => ({
                ...prev,
                [prevQuestionId]: (prev[prevQuestionId] || 0) + delta
            }));
        }

        setStartTime(now);
        prevIndexRef.current = currentIndex;
    }, [currentIndex, questions]);

    const handleAnswer = (questionId: string | number, answer: string) => {
        setAnswers(prev => ({ ...prev, [questionId]: answer }));
    };

    // Final time check-in on submission
    const syncFinalTime = () => {
        const now = Date.now();
        const delta = Math.floor((now - startTime) / 1000);
        const currentQuestion = questions[currentIndex];

        const latestTimeSpent = { ...timeSpent };
        if (currentQuestion) {
            latestTimeSpent[currentQuestion.id] = (latestTimeSpent[currentQuestion.id] || 0) + delta;
            setTimeSpent(latestTimeSpent);
        }
        setStartTime(now);
        return latestTimeSpent;
    };

    const handleSubmit = async () => {
        if (isSubmitting || !session?.user?.id) return;
        const finalTimeMap = syncFinalTime();
        setIsSubmitting(true);

        try {
            const formattedAnswers = Object.entries(answers).map(([id, answer]) => ({
                questionId: id,
                userAnswer: answer,
                timeTaken: finalTimeMap[id] || 0
            }));

            await api.post(`/mock-test/submit`, {
                userId: (session.user as any).id,
                testId: testId,
                answers: formattedAnswers
            });

            toast.success("Test submitted successfully!");
            router.push("/mock-test/result");
        } catch (error) {
            console.error("Submission error:", error);
            toast.error("Failed to submit test. Please contact support.");
            setIsSubmitting(false);
        }
    };

    const formatTime = (seconds: number) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    };

    if (isLoading) {
        return (
            <div className="h-screen flex flex-col items-center justify-center bg-white gap-6">
                <div className="relative">
                    <div className="h-20 w-20 border-[6px] border-accent/10 rounded-full" />
                    <div className="h-20 w-20 border-[6px] border-accent border-t-transparent rounded-full animate-spin absolute top-0 left-0" />
                </div>
                <p className="text-primary font-heading font-black text-xl animate-pulse tracking-tight">AI Diagnostics Generating...</p>
            </div>
        );
    }

    if (questions.length === 0) {
        return (
            <div className="h-screen flex flex-col items-center justify-center bg-white p-6 text-center">
                <div className="h-24 w-24 bg-accent/10 rounded-[32px] flex items-center justify-center mb-8">
                    <AlertCircle className="h-12 w-12 text-accent" />
                </div>
                <h2 className="text-3xl font-heading font-black text-primary tracking-tight">System Sync Interrupted</h2>
                <p className="text-gray-400 font-sans font-medium mt-2 max-w-sm">We couldn&apos;t synchronize the question set. Please return to base.</p>
                <Button onClick={() => router.push("/mock-test")} className="mt-10 bg-primary hover:bg-primary/90 text-white h-14 px-10 rounded-2xl font-black text-lg transition-all shadow-xl shadow-primary/20">
                    Back to Catalog
                </Button>
            </div>
        );
    }

    const currentQuestion = questions[currentIndex];
    const progress = ((currentIndex + 1) / questions.length) * 100;

    return (
        <div className="min-h-screen bg-muted relative overflow-hidden flex flex-col">
            {/* Ambient background glows */}
            <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-red-50/30 rounded-full blur-[120px] -z-10" />
            <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-blue-50/30 rounded-full blur-[120px] -z-10" />

            {/* Premium Header */}
            <div className="bg-white/80 backdrop-blur-xl border-b border-gray-100 sticky top-0 z-20">
                <div className="container max-w-6xl py-6 flex items-center justify-between px-4 md:px-6">
                    <div className="flex items-center gap-5">
                        <div className="h-14 w-14 bg-primary/5 border border-primary/10 rounded-2xl flex items-center justify-center shadow-sm">
                            <Clock className="h-7 w-7 text-accent" />
                        </div>
                        <div>
                            <p className="text-[10px] text-gray-400 uppercase font-accent font-bold tracking-[0.25em] mb-1">Time Sync ({selectedDurationMins}m)</p>
                            <p className={`font-mono font-bold text-xl md:text-2xl tabular-nums ${timeLeft < 60 ? 'text-accent animate-pulse' : 'text-primary'}`}>
                                {formatTime(timeLeft)}
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-10">
                        <div className="hidden md:block text-right">
                            <p className="text-[10px] text-gray-400 uppercase font-accent font-bold tracking-[0.25em] mb-1">Packet Progress</p>
                            <div className="flex items-center gap-3">
                                <span className="font-heading font-extrabold text-2xl text-primary">{currentIndex + 1}</span>
                                <span className="text-gray-200 font-heading font-extrabold text-2xl">/</span>
                                <span className="text-gray-300 font-heading font-extrabold text-xl">{questions.length}</span>
                            </div>
                            {isLoadingMore && (
                                <p className="text-[10px] font-accent font-bold text-accent mt-1 uppercase tracking-widest">Loading more questions...</p>
                            )}
                            {capReached && !isLoadingMore && (
                                <p className="text-[10px] font-accent font-bold text-gray-400 mt-1 uppercase tracking-widest">Question cap reached for this attempt</p>
                            )}
                        </div>
                        <Button
                            variant="outline"
                            className="rounded-xl border-accent/20 text-accent font-accent font-bold h-10 px-6 hover:bg-accent/5 transition-all active:scale-95 text-xs uppercase tracking-wider"
                            onClick={() => {
                                if (confirm("Terminate assessment? Your current progress will be finalized as your official attempt.")) {
                                    handleSubmit();
                                }
                            }}
                        >
                            End Test
                        </Button>
                    </div>
                </div>
                <div className="h-1.5 w-full bg-gray-50 overflow-hidden relative">
                    <div
                        className="h-full bg-accent transition-all duration-700 ease-out shadow-[0_0_15px_rgba(0,208,132,0.3)]"
                        style={{ width: `${progress}%` }}
                    />
                </div>
            </div>

            {/* Test Context Area */}
            <div className="flex-1 container max-w-4xl py-16 px-4 md:px-6">
                <Card className="border-none shadow-[0_40px_80px_-20px_rgba(0,0,0,0.08)] rounded-[40px] overflow-hidden bg-white relative">
                    {/* Decorative element */}
                    <div className="absolute top-0 right-0 w-32 h-32 bg-red-500/5 rounded-full blur-3xl -z-0" />

                    <div className="p-6 md:p-10 space-y-8 relative z-10">
                        <div className="space-y-6">
                            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-accent/5 border border-accent/10 text-accent text-[10px] font-accent font-bold uppercase tracking-[0.25em]">
                                <BrainCircuit className="h-3 w-3" />
                                Cognitive Assessment Module
                            </div>
                            <h2 className="text-2xl md:text-3xl font-heading font-black text-primary leading-tight tracking-tight">
                                {currentQuestion.question}
                            </h2>
                        </div>

                        <div className="grid gap-5">
                            {currentQuestion.options.map((option: string, idx: number) => {
                                const isSelected = answers[currentQuestion.id] === option;
                                return (
                                    <button
                                        key={idx}
                                        onClick={() => handleAnswer(currentQuestion.id, option)}
                                        className={`p-4 md:p-5 rounded-2xl text-left border-2 transition-all duration-300 flex items-center justify-between group relative overflow-hidden
                                            ${isSelected
                                                ? 'border-accent bg-accent/5 shadow-lg shadow-accent/5'
                                                : 'border-gray-100 bg-white hover:border-accent/30 hover:bg-accent/[0.02]'}`}
                                    >
                                        <div className="flex items-center gap-4">
                                            <div className={`h-8 w-8 md:h-9 md:w-9 rounded-xl flex items-center justify-center font-accent font-bold text-xs transition-all
                                                ${isSelected
                                                    ? 'bg-accent text-white shadow-md shadow-accent/20'
                                                    : 'bg-gray-50 text-gray-400 group-hover:bg-accent/10 group-hover:text-accent'}`}>
                                                {String.fromCharCode(65 + idx)}
                                            </div>
                                            <span className={`text-base md:text-lg font-sans font-medium tracking-tight transition-all ${isSelected ? 'text-primary' : 'text-gray-600 group-hover:text-primary'}`}>
                                                {option}
                                            </span>
                                        </div>
                                        {isSelected && (
                                            <CheckCircle2 className="h-8 w-8 text-accent animate-in zoom-in-50 duration-300" />
                                        )}
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    <div className="bg-muted/50 p-8 md:p-12 flex items-center justify-between border-t border-gray-100">
                        <Button
                            variant="ghost"
                            disabled={currentIndex === 0}
                            onClick={() => setCurrentIndex(prev => prev - 1)}
                            className="rounded-2xl h-14 px-8 font-heading font-black text-primary hover:bg-white hover:text-accent disabled:opacity-20 transition-all flex items-center gap-3"
                        >
                            <ChevronLeft className="h-6 w-6" /> <span className="hidden sm:inline">Back</span>
                        </Button>

                        <div className="flex items-center gap-6">
                            {currentIndex === questions.length - 1 ? (
                                <Button
                                    disabled={isSubmitting}
                                    onClick={handleSubmit}
                                    className="bg-primary hover:bg-primary/90 text-white rounded-2xl h-12 md:h-14 px-8 font-heading font-bold text-lg shadow-xl shadow-primary/10 transition-all hover:scale-[1.02] active:scale-[0.98]"
                                >
                                    {isSubmitting ? (
                                        <div className="flex items-center gap-2">
                                            <Loader2 className="h-5 w-5 animate-spin" />
                                            <span>Syncing...</span>
                                        </div>
                                    ) : (
                                        "Submit Final Diagnostics"
                                    )}
                                </Button>
                            ) : (
                                <Button
                                    onClick={() => setCurrentIndex(prev => prev + 1)}
                                    className="bg-primary hover:bg-primary/90 text-white rounded-2xl h-12 md:h-14 px-8 font-heading font-bold text-lg shadow-xl shadow-primary/10 transition-all hover:scale-[1.02] active:scale-[0.98] flex items-center gap-2"
                                >
                                    Continue <ChevronRight className="h-5 w-5" />
                                </Button>
                            )}
                        </div>
                    </div>
                </Card>
                <p className="text-center mt-12 text-[10px] font-black text-gray-300 uppercase tracking-[0.3em]">
                    End-to-End Encrypted Assessment Environment
                </p>
            </div>
        </div>
    );
}

export default function MockTestStartPage() {
    return (
        <Suspense fallback={
            <div className="h-screen flex flex-col items-center justify-center bg-white gap-6">
                <div className="relative">
                    <div className="h-20 w-20 border-[6px] border-accent/10 rounded-full" />
                    <div className="h-20 w-20 border-[6px] border-accent border-t-transparent rounded-full animate-spin absolute top-0 left-0" />
                </div>
                <p className="text-primary font-heading font-black text-xl animate-pulse tracking-tight">Initializing Portal...</p>
            </div>
        }>
            <MockTestContent />
        </Suspense>
    );
}
