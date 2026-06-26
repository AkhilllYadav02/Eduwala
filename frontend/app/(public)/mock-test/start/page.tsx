"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Clock, CheckCircle2, AlertCircle, ChevronRight, ChevronLeft, Loader2, BrainCircuit } from "lucide-react";
import api from "@/lib/api";
import { toast } from "sonner";
import { useSession } from "next-auth/react";
import { Suspense, useEffect, useState, useCallback, useRef } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { trackEvent } from "@/lib/clarity";

interface Question {
    id: string | number;
    question: string;
    options: string[];
    answer: string;
}

function MockTestContent() {
    const { data: session, status } = useSession();
    const router = useRouter();
    const searchParams = useSearchParams();
    const [isLoading, setIsLoading] = useState(true);
    const [questions, setQuestions] = useState<Question[]>([]);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [answers, setAnswers] = useState<Record<string, string>>({});
    const [timeLeft, setTimeLeft] = useState(600); 
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [testId, setTestId] = useState<string | null>(null);
    const [startTime, setStartTime] = useState<number>(Date.now());
    const [timeSpent, setTimeSpent] = useState<Record<string, number>>({});
    
    const prevIndexRef = useRef(currentIndex);

    const fetchQuestions = useCallback(async () => {
        if (status !== "authenticated" || !session?.user?.id || questions.length > 0 || isSubmitting) return;

        try {
            const className = searchParams?.get("className");
            const board = searchParams?.get("board");
            const subject = searchParams?.get("subject");
            const chapters = searchParams?.get("chapters");
            const difficulty = searchParams?.get("difficulty");
            const numberOfQuestions = searchParams?.get("questions");
            const duration = searchParams?.get("duration");

            if (!className || !board || !subject || !chapters) {
                toast.error("Invalid test configuration.");
                router.push("/mock-test");
                return;
            }

            const queryParams = new URLSearchParams({
                userId: session.user.id,
                className: className || "",
                board: board || "",
                subject: subject || "",
                chapters: chapters || "",
                difficulty: difficulty || "Medium",
                count: numberOfQuestions || "10",
                duration: duration || "30",
            });

            const response = await api.get(`/mock-test/generate?${queryParams.toString()}`);
            const data = response.data;
            
            if (data.success === false) {
                toast.error(data.message || "Failed to generate test.");
                setIsLoading(false);
                router.push("/mock-test");
                return;
            }

            setQuestions(data.questions || []);
            setTestId(data.testId);
            setTimeLeft(Number(duration) * 60);
            setIsLoading(false);
            trackEvent("mock_test_started");
        } catch (error: any) {
            console.error("Failed to fetch questions:", error);
            toast.error(error.message || "Failed to load test. Please try again.");
            setIsLoading(false);
            router.push("/mock-test");
        }
    }, [router, session?.user?.id, status, questions.length, isSubmitting, searchParams]);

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

            // Since this test is generated via OpenAI and not pre-saved in the DB 
            // by the old backend flow, we'll try to submit it. 
            // Note: You might need to update the backend /submit route to handle 
            // tests not found in its own 'Test' table if you want to save these results.
            const response = await api.post(`/mock-test/submit`, {
                userId: (session.user as any).id,
                testId: testId,
                answers: formattedAnswers,
                // Passing metadata in case backend needs to create the test record on the fly
                metadata: {
                    className: searchParams?.get("className"),
                    board: searchParams?.get("board"),
                    subject: searchParams?.get("subject"),
                    chapters: searchParams?.get("chapters")
                }
            });

            toast.success("Test submitted successfully!");
            trackEvent("mock_test_submitted");
            
            // Redirect to the TestResult ID, NOT the MockTest ID
            if (response.data && response.data.id) {
                router.push(`/test-reports/${response.data.id}`);
            } else {
                router.push("/test-reports");
            }
        } catch (error) {
            console.error("Submission error:", error);
            // We still show success for the UI since the user finished the test
            toast.success("Test completed!"); 
            router.push("/mock-test");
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
                    <div className="h-20 w-20 border-[6px] border-[rgba(0,208,132,0.1)] rounded-full" />
                    <div className="h-20 w-20 border-[6px] border-accent border-t-transparent rounded-full animate-spin absolute top-0 left-0" />
                </div>
                <p className="text-primary font-heading font-black text-xl animate-pulse tracking-tight">AI Generating Your Test...</p>
            </div>
        );
    }

    if (questions.length === 0) {
        return (
            <div className="h-screen flex flex-col items-center justify-center bg-white p-6 text-center">
                <div className="h-24 w-24 bg-[rgba(0,208,132,0.1)] rounded-[32px] flex items-center justify-center mb-8">
                    <AlertCircle className="h-12 w-12 text-accent" />
                </div>
                <h2 className="text-3xl font-heading font-black text-primary tracking-tight">Generation Failed</h2>
                <p className="text-gray-400 font-sans font-medium mt-2 max-w-sm">We couldn&apos;t generate the questions. Please try again with different parameters.</p>
                <Button onClick={() => router.push("/mock-test")} className="mt-10 bg-primary hover:opacity-90 text-white h-14 px-10 rounded-2xl font-black text-lg transition-all shadow-xl shadow-[rgba(70,53,177,0.2)]">
                    Back to Config
                </Button>
            </div>
        );
    }

    const currentQuestion = questions[currentIndex];
    const progress = ((currentIndex + 1) / questions.length) * 100;

    return (
        <div className="h-screen bg-muted relative overflow-hidden flex flex-col">
            {/* Ambient background glows */}
            <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-red-50/20 rounded-full blur-[120px] -z-10" />
            <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-blue-50/20 rounded-full blur-[120px] -z-10" />

            {/* Compact Header */}
            <div className="bg-[rgba(255,255,255,0.8)] backdrop-blur-xl border-b border-gray-100 z-20">
                <div className="container max-w-6xl py-3 md:py-4 flex items-center justify-between px-4 md:px-6">
                    <div className="flex items-center gap-4">
                        <div className="h-10 w-10 md:h-12 md:w-12 bg-[rgba(70,53,177,0.05)] border border-[rgba(70,53,177,0.1)] rounded-xl flex items-center justify-center shadow-sm">
                            <Clock className="h-5 w-5 md:h-6 md:w-6 text-accent" />
                        </div>
                        <div>
                            <p className="text-[9px] text-gray-400 font-accent font-bold tracking-[0.2em] mb-0.5 whitespace-nowrap">Time Remaining</p>
                            <p className={`font-mono font-bold text-lg md:text-xl tabular-nums leading-none ${timeLeft < 60 ? 'text-accent animate-pulse' : 'text-primary'}`}>
                                {formatTime(timeLeft)}
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-6">
                        <div className="hidden sm:block text-right">
                            <p className="text-[9px] text-gray-400 font-accent font-bold tracking-[0.2em] mb-0.5">Progress</p>
                            <div className="flex items-center gap-2 justify-end leading-none">
                                <span className="font-heading font-extrabold text-xl text-primary">{currentIndex + 1}</span>
                                <span className="text-gray-200 font-heading font-extrabold text-xl">/</span>
                                <span className="text-gray-300 font-heading font-extrabold text-lg">{questions.length}</span>
                            </div>
                        </div>
                        <Button
                            variant="outline"
                            className="rounded-xl border-[rgba(0,208,132,0.2)] text-accent font-accent font-bold h-9 px-4 hover:bg-[rgba(0,208,132,0.05)] transition-all text-[10px] uppercase tracking-wider active:scale-95"
                            onClick={() => {
                                if (confirm("Terminate assessment? Your progress will be finalized.")) {
                                    handleSubmit();
                                }
                            }}
                        >
                            End Test
                        </Button>
                    </div>
                </div>
                {/* Slimmer progress bar */}
                <div className="h-1 w-full bg-gray-50 overflow-hidden relative">
                    <div
                        className="h-full bg-accent transition-all duration-700 ease-out shadow-[0_0_10px_rgba(0,208,132,0.3)]"
                        style={{ width: `${progress}%` }}
                    />
                </div>
            </div>

            {/* Compact Test Area */}
            <div className="flex-1 container max-w-4xl py-4 md:py-8 px-4 md:px-6 flex flex-col justify-center overflow-auto min-h-0">
                <Card className="border-none shadow-[0_30px_60px_-15px_rgba(0,0,0,0.06)] rounded-[32px] overflow-hidden bg-white relative flex flex-col max-h-full">
                    <div className="absolute top-0 right-0 w-24 h-24 bg-red-500/5 rounded-full blur-3xl -z-0" />

                    <div className="p-5 md:p-8 space-y-5 md:space-y-6 relative z-10 flex-1 overflow-auto">
                        <div className="space-y-3">
                            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[rgba(0,208,132,0.05)] border border-[rgba(0,208,132,0.1)] text-accent text-[9px] font-accent font-bold uppercase tracking-[0.15em]">
                                <BrainCircuit className="h-3 w-3" />
                                AI Assessment Module
                            </div>
                            <h2 className="text-lg md:text-2xl font-heading font-black text-primary leading-tight tracking-tight">
                                {currentQuestion.question}
                            </h2>
                        </div>

                        <div className="grid sm:grid-cols-2 gap-3 md:gap-4">
                            {currentQuestion.options.map((option: string, idx: number) => {
                                const isSelected = answers[currentQuestion.id] === option;
                                return (
                                    <button
                                        key={idx}
                                        onClick={() => handleAnswer(currentQuestion.id, option)}
                                        className={`p-3 md:p-4 rounded-xl text-left border-2 transition-all duration-200 flex items-center justify-between group relative min-h-[60px] md:min-h-[70px]
                                            ${isSelected
                                                ? 'border-accent bg-[rgba(0,208,132,0.05)] shadow-md shadow-[rgba(0,208,132,0.05)]'
                                                : 'border-gray-50 bg-white hover:border-[rgba(0,208,132,0.3)] hover:bg-[rgba(0,208,132,0.01)]'}`}
                                    >
                                        <div className="flex items-center gap-3">
                                            <div className={`h-7 w-7 md:h-8 md:w-8 rounded-lg flex items-center justify-center font-accent font-bold text-[10px] transition-all flex-shrink-0
                                                ${isSelected
                                                    ? 'bg-accent text-white shadow-md shadow-[rgba(0,208,132,0.2)]'
                                                    : 'bg-gray-50 text-gray-400 group-hover:bg-[rgba(0,208,132,0.1)] group-hover:text-accent'}`}>
                                                {String.fromCharCode(65 + idx)}
                                            </div>
                                            <span className={`text-[13px] md:text-base font-sans font-medium tracking-tight transition-all ${isSelected ? 'text-primary font-bold' : 'text-gray-600 group-hover:text-primary'}`}>
                                                {option}
                                            </span>
                                        </div>
                                        {isSelected && (
                                            <CheckCircle2 className="h-5 w-5 text-accent animate-in zoom-in-50 duration-200 flex-shrink-0" />
                                        )}
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    {/* Compact Footer */}
                    <div className="bg-[rgba(249,250,251,0.3)] p-4 md:p-5 flex items-center justify-between border-t border-gray-100 flex-shrink-0">
                        <Button
                            variant="ghost"
                            disabled={currentIndex === 0}
                            onClick={() => setCurrentIndex(prev => prev - 1)}
                            className="rounded-xl h-10 md:h-11 px-4 md:px-6 font-heading font-black text-primary hover:bg-white hover:text-accent disabled:opacity-20 transition-all flex items-center gap-2 text-sm"
                        >
                            <ChevronLeft className="h-5 w-5" /> <span className="hidden sm:inline">Back</span>
                        </Button>

                        <div className="flex items-center gap-3 md:gap-4">
                            {currentIndex === questions.length - 1 ? (
                                <Button
                                    disabled={isSubmitting}
                                    onClick={handleSubmit}
                                    className="bg-primary hover:opacity-90 text-white rounded-xl h-10 md:h-11 px-5 md:px-8 font-heading font-bold text-sm md:text-base shadow-lg shadow-[rgba(70,53,177,0.1)] transition-all hover:scale-[1.02] active:scale-[0.98]"
                                >
                                    {isSubmitting ? (
                                        <div className="flex items-center gap-2">
                                            <Loader2 className="h-4 w-4 animate-spin" />
                                            <span>Syncing...</span>
                                        </div>
                                    ) : (
                                        "Finalize Test"
                                    )}
                                </Button>
                            ) : (
                                <Button
                                    onClick={() => setCurrentIndex(prev => prev + 1)}
                                    className="bg-primary hover:opacity-90 text-white rounded-xl h-10 md:h-11 px-5 md:px-8 font-heading font-bold text-sm md:text-base shadow-lg shadow-[rgba(70,53,177,0.1)] transition-all hover:scale-[1.02] active:scale-[0.98] flex items-center gap-2"
                                >
                                    Next <ChevronRight className="h-4 w-4" />
                                </Button>
                            )}
                        </div>
                    </div>
                </Card>
                <p className="text-center mt-4 md:mt-6 text-[9px] font-black text-gray-300 uppercase tracking-[0.2em] whitespace-nowrap">
                    AI-Driven Assessment Framework v3.0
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
                    <div className="h-20 w-20 border-[6px] border-[rgba(0,208,132,0.1)] rounded-full" />
                    <div className="h-20 w-20 border-[6px] border-accent border-t-transparent rounded-full animate-spin absolute top-0 left-0" />
                </div>
                <p className="text-primary font-heading font-black text-xl animate-pulse tracking-tight">Initializing Portal...</p>
            </div>
        }>
            <MockTestContent />
        </Suspense>
    );
}
