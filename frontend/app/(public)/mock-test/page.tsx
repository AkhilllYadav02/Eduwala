"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { BrainCircuit, Clock, Check, ArrowRight, Loader2, Sparkles, GraduationCap, BookOpen, Layers } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { studentService } from "@/services/student.service";
import { useRouter } from "next/navigation";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";

const CLASSES = ["Class 9", "Class 10", "Class 11", "Class 12", "NEET 2026"];
const BOARDS_BY_CLASS: Record<string, string[]> = {
    "Class 9": ["CBSE", "ICSE"],
    "Class 10": ["CBSE", "ICSE"],
    "Class 11": ["CBSE", "ICSE"],
    "Class 12": ["CBSE", "ICSE"],
    "NEET 2026": ["NCERT"],
};
const SUBJECTS_BY_CLASS: Record<string, string[]> = {
    "Class 9": ["Science", "Mathematics", "Social Science", "English", "Hindi"],
    "Class 10": ["Science", "Mathematics", "Social Science", "English", "Hindi"],
    "Class 11": ["Physics", "Chemistry", "Mathematics", "Biology"],
    "Class 12": ["Physics", "Chemistry", "Mathematics", "Biology"],
    "NEET 2026": ["Physics", "Biology", "Physical Chemistry", "Organic Chemistry", "Inorganic Chemistry"],
};
const DIFFICULTIES = ["Easy", "Mixed", "Medium", "Hard"];

// Scale of 5, 10, 15... 50
const QUESTION_COUNTS = Array.from({ length: 10 }, (_, i) => (i + 1) * 5);

// Scale of 10, 20... 180
const DURATIONS = Array.from({ length: 18 }, (_, i) => (i + 1) * 10);

export default function MockTestPage() {
    const { data: session, status } = useSession();
    const router = useRouter();
    const [isLoading, setIsLoading] = useState(true);

    // Form State
    const [selectedClass, setSelectedClass] = useState<string>("");
    const [selectedBoard, setSelectedBoard] = useState<string>("");
    const [selectedSubject, setSelectedSubject] = useState<string>("");
    const [availableChapters, setAvailableChapters] = useState<string[]>([]);
    const [selectedChapters, setSelectedChapters] = useState<string[]>([]);
    const [selectedDifficulty, setSelectedDifficulty] = useState<string>("Mixed");
    const [numberOfQuestions, setNumberOfQuestions] = useState<string>("10");

    // Get subjects based on class
    const availableSubjects = selectedClass ? SUBJECTS_BY_CLASS[selectedClass] : [];

    // Reset subject when class changes if it's no longer valid
    useEffect(() => {
        if (selectedSubject && !availableSubjects.includes(selectedSubject)) {
            setSelectedSubject("");
        }
    }, [selectedClass, availableSubjects, selectedSubject]);
    const [duration, setDuration] = useState<string>("30");

    const [isFetchingChapters, setIsFetchingChapters] = useState(false);
    const [hasAttempted, setHasAttempted] = useState<boolean | null>(null);

    const isLoggedIn = status === "authenticated";

    useEffect(() => {
        const checkAttempt = async () => {
            if (!isLoggedIn || !session?.user?.id) {
                setIsLoading(false);
                return;
            }
            try {
                const history = await studentService.getTestReports(session.user.id);
                const diagnosticAttempt = history.find((report: any) => report.test?.category === "AI Diagnostic");
                setHasAttempted(!!diagnosticAttempt);
            } catch (e) {
                console.error("Failed to check diagnostic history", e);
                setHasAttempted(false);
            } finally {
                setIsLoading(false);
            }
        };
        checkAttempt();
    }, [status, session?.user?.id, isLoggedIn]);

    // Fetch chapters when Class, Board, and Subject are selected
    useEffect(() => {
        const fetchChapters = async () => {
            if (selectedClass && selectedBoard && selectedSubject) {
                setIsFetchingChapters(true);
                try {
                    const response = await fetch("/next-api/openai/chapters", {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({
                            className: selectedClass,
                            board: selectedBoard,
                            subject: selectedSubject,
                        }),
                    });

                    if (!response.ok) throw new Error("Failed to fetch chapters");

                    const data = await response.json();
                    setAvailableChapters(data.chapters || []);
                    setSelectedChapters([]); // Reset selected chapters when new ones are loaded
                } catch (error) {
                    console.error("Error fetching chapters:", error);
                    toast.error("Failed to load chapters. Please try again.");
                } finally {
                    setIsFetchingChapters(false);
                }
            }
        };

        fetchChapters();
    }, [selectedClass, selectedBoard, selectedSubject]);

    const handleChapterToggle = (chapter: string) => {
        setSelectedChapters(prev =>
            prev.includes(chapter)
                ? prev.filter(c => c !== chapter)
                : [...prev, chapter]
        );
    };

    const handleGenerateMockTest = () => {
        if (!selectedClass || !selectedBoard || !selectedSubject || selectedChapters.length === 0) {
            toast.error("Please complete all selections, including at least one chapter.");
            return;
        }

        const queryParams = new URLSearchParams({
            className: selectedClass,
            board: selectedBoard,
            subject: selectedSubject,
            chapters: selectedChapters.join(","),
            difficulty: selectedDifficulty,
            questions: numberOfQuestions,
            duration: duration,
        });

        router.push(`/mock-test/start?${queryParams.toString()}`);
    };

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

            <div className="container py-16 md:py-24 px-4 md:px-6 relative z-10">
                <div className="text-center space-y-6 mb-16 max-w-3xl mx-auto">
                    <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-accent/10 text-accent text-[10px] font-black uppercase tracking-[0.2em] border border-accent/20 shadow-sm shadow-accent/5">
                        <Sparkles className="h-3 w-3" /> Future Path Architect
                    </div>
                    <h1 className="text-4xl md:text-6xl font-black tracking-tight text-primary leading-[1.1] text-balance">
                        AI Career <span className="text-accent text-glow-accent italic">Aptitude Test</span>
                    </h1>
                    <p className="text-gray-400 font-medium text-base md:text-lg leading-relaxed">
                        Our advanced neural engine decodes your cognitive patterns to suggest the most optimal career trajectories. Select your current goal to begin.
                    </p>
                </div>

                <div className="max-w-4xl mx-auto">
                    <div className="relative group">
                        <div className="absolute -inset-4 bg-gradient-to-r from-accent to-blue-600 rounded-[50px] blur-2xl opacity-10 group-hover:opacity-20 transition-opacity duration-500" />
                        <Card className="border border-gray-100 shadow-[0_20px_40px_-10px_rgba(0,0,0,0.08),0_10px_10px_-5px_rgba(0,0,0,0.02)] bg-white rounded-3xl relative overflow-hidden p-4 md:p-8 transition-all duration-500">
                            <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-accent to-primary" />

                            <CardHeader className="pb-8 px-0">
                                <div className="flex items-center gap-4 mb-4">
                                    <div className="h-12 w-12 bg-[rgba(0,208,132,0.1)] rounded-2xl flex items-center justify-center shadow-sm border border-[rgba(0,208,132,0.1)]">
                                        <Sparkles className="h-6 w-6 text-accent" />
                                    </div>
                                    <div>
                                        <CardTitle className="text-xl md:text-2xl font-heading font-black text-primary">Test Configuration</CardTitle>
                                        <CardDescription className="text-sm font-sans font-medium text-gray-500">
                                            Select your goal, board, and subject to begin.
                                        </CardDescription>
                                    </div>
                                </div>
                            </CardHeader>

                            <CardContent className="space-y-10 px-0">
                                {/* Step 1: Goal, Board, Subject */}
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                    <div className="space-y-2">
                                        <Label className="text-[10px] font-accent font-bold text-gray-400 uppercase tracking-[0.2em] flex items-center gap-2">
                                            <GraduationCap className="h-3 w-3" /> 1. Select Class
                                        </Label>
                                        <Select onValueChange={setSelectedClass} value={selectedClass}>
                                            <SelectTrigger className="rounded-xl border-gray-100 bg-gray-50/50 h-12">
                                                <SelectValue placeholder="Select Class" />
                                            </SelectTrigger>
                                            <SelectContent className="rounded-xl">
                                                {CLASSES.map((c) => (
                                                    <SelectItem key={c} value={c} className="rounded-lg">{c}</SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    </div>

                                    <div className="space-y-2">
                                        <Label className="text-[10px] font-accent font-bold text-gray-400 uppercase tracking-[0.2em] flex items-center gap-2">
                                            <Layers className="h-3 w-3" /> 2. Select Board
                                        </Label>
                                        <Select onValueChange={setSelectedBoard} value={selectedBoard}>
                                            <SelectTrigger className="rounded-xl border-gray-100 bg-gray-50/50 h-12">
                                                <SelectValue placeholder="Select Board" />
                                            </SelectTrigger>
                                            <SelectContent className="rounded-xl">
                                                {selectedClass && BOARDS_BY_CLASS[selectedClass] ? (
                                                    BOARDS_BY_CLASS[selectedClass].map((b) => (
                                                        <SelectItem key={b} value={b} className="rounded-lg">{b}</SelectItem>
                                                    ))
                                                ) : (
                                                    <SelectItem value="none" disabled>Select class first</SelectItem>
                                                )}
                                            </SelectContent>
                                        </Select>
                                    </div>

                                    <div className="space-y-2">
                                        <Label className="text-[10px] font-accent font-bold text-gray-400 uppercase tracking-[0.2em] flex items-center gap-2">
                                            <BookOpen className="h-3 w-3" /> 3. Select Subject
                                        </Label>
                                        <Select onValueChange={setSelectedSubject} value={selectedSubject}>
                                            <SelectTrigger className="rounded-xl border-gray-100 bg-gray-50/50 h-12">
                                                <SelectValue placeholder="Select Subject" />
                                            </SelectTrigger>
                                            <SelectContent className="rounded-xl">
                                                {availableSubjects.length > 0 ? (
                                                    availableSubjects.map((s) => (
                                                        <SelectItem key={s} value={s} className="rounded-lg">{s}</SelectItem>
                                                    ))
                                                ) : (
                                                    <SelectItem value="none" disabled>Select class first</SelectItem>
                                                )}
                                            </SelectContent>
                                        </Select>
                                    </div>
                                </div>

                                {/* Step 2: Chapters Section */}
                                <div className="space-y-4">
                                    <div className="flex items-center justify-between">
                                        <Label className="text-[10px] font-accent font-bold text-gray-400 uppercase tracking-[0.2em]">
                                            4. Select Chapters
                                        </Label>
                                        {isFetchingChapters && (
                                            <div className="flex items-center gap-2 text-accent">
                                                <Loader2 className="h-3 w-3 animate-spin" />
                                                <span className="text-[10px] font-bold">Syncing AI Data...</span>
                                            </div>
                                        )}
                                    </div>

                                    <div className={`min-h-[120px] p-6 rounded-2xl border-2 border-dashed transition-all duration-300 ${availableChapters.length > 0
                                        ? "border-accent/20 bg-accent/[0.02]"
                                        : "border-gray-100 bg-gray-50/30"
                                        }`}>
                                        {availableChapters.length > 0 ? (
                                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                                {availableChapters.map((chapter) => (
                                                    <div key={chapter} className="flex items-center space-x-3 p-3 rounded-xl border border-transparent hover:border-accent/10 hover:bg-white transition-all">
                                                        <Checkbox
                                                            id={chapter}
                                                            checked={selectedChapters.includes(chapter)}
                                                            onCheckedChange={() => handleChapterToggle(chapter)}
                                                            className="data-[state=checked]:bg-accent data-[state=checked]:border-accent rounded-md"
                                                        />
                                                        <Label
                                                            htmlFor={chapter}
                                                            className="text-sm font-medium text-gray-700 cursor-pointer select-none leading-tight"
                                                        >
                                                            {chapter}
                                                        </Label>
                                                    </div>
                                                ))}
                                            </div>
                                        ) : (
                                            <div className="h-full flex flex-col items-center justify-center text-center space-y-2 opacity-50">
                                                <BookOpen className="h-8 w-8 text-gray-300" />
                                                <p className="text-sm font-medium text-gray-400">
                                                    {selectedClass && selectedBoard && selectedSubject
                                                        ? "Fetching curriculum data..."
                                                        : "Select Class, Board, and Subject to load chapters"}
                                                </p>
                                            </div>
                                        )}
                                    </div>
                                    {selectedChapters.length > 0 && (
                                        <div className="flex flex-wrap gap-2 pt-2">
                                            {selectedChapters.map(c => (
                                                <Badge key={c} variant="secondary" className="bg-accent/10 text-accent border-none font-bold py-1 px-3 rounded-full flex items-center gap-1">
                                                    {c} <span className="cursor-pointer hover:text-primary" onClick={() => handleChapterToggle(c)}>×</span>
                                                </Badge>
                                            ))}
                                        </div>
                                    )}
                                </div>

                                {/* Step 3: Test Params */}
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4 border-t border-gray-50">
                                    <div className="space-y-2">
                                        <Label className="text-[10px] font-accent font-bold text-gray-400 uppercase tracking-[0.2em]">
                                            Difficulty
                                        </Label>
                                        <Select onValueChange={setSelectedDifficulty} value={selectedDifficulty}>
                                            <SelectTrigger className="rounded-xl border-gray-100 bg-gray-50/50 h-12">
                                                <SelectValue placeholder="Difficulty" />
                                            </SelectTrigger>
                                            <SelectContent className="rounded-xl">
                                                {DIFFICULTIES.map((d) => (
                                                    <SelectItem key={d} value={d} className="rounded-lg">{d}</SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    </div>

                                    <div className="space-y-2">
                                        <Label className="text-[10px] font-accent font-bold text-gray-400 uppercase tracking-[0.2em]">
                                            Questions
                                        </Label>
                                        <Select onValueChange={setNumberOfQuestions} value={numberOfQuestions}>
                                            <SelectTrigger className="rounded-xl border-gray-100 bg-gray-50/50 h-12">
                                                <SelectValue placeholder="Number of Questions" />
                                            </SelectTrigger>
                                            <SelectContent className="rounded-xl">
                                                {QUESTION_COUNTS.map((q) => (
                                                    <SelectItem key={q} value={q.toString()} className="rounded-lg">{q} Questions</SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    </div>

                                    <div className="space-y-2">
                                        <Label className="text-[10px] font-accent font-bold text-gray-400 uppercase tracking-[0.2em]">
                                            Duration
                                        </Label>
                                        <Select onValueChange={setDuration} value={duration}>
                                            <SelectTrigger className="rounded-xl border-gray-100 bg-gray-50/50 h-12">
                                                <SelectValue placeholder="Duration" />
                                            </SelectTrigger>
                                            <SelectContent className="rounded-xl">
                                                {DURATIONS.map((d) => (
                                                    <SelectItem key={d} value={d.toString()} className="rounded-lg">{d} Minutes</SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    </div>
                                </div>

                                <div className="pt-6">
                                    {isLoggedIn ? (
                                        <Button
                                            size="lg"
                                            className="w-full text-base h-14 bg-accent hover:opacity-90 text-white rounded-2xl font-heading font-black shadow-lg shadow-[rgba(0,208,132,0.2)] transition-all hover:scale-[1.01] flex items-center justify-center gap-3 disabled:grayscale disabled:opacity-50"
                                            disabled={!selectedClass || !selectedBoard || !selectedSubject || selectedChapters.length === 0 || isFetchingChapters}
                                            onClick={handleGenerateMockTest}
                                        >
                                            {isFetchingChapters ? (
                                                <Loader2 className="h-5 w-5 animate-spin" />
                                            ) : (
                                                <>Generate Mock Test <ArrowRight className="h-5 w-5" /></>
                                            )}
                                        </Button>
                                    ) : (
                                        <Link href={`/login?callbackUrl=/mock-test`}>
                                            <Button size="lg" className="w-full text-base h-14 bg-accent hover:opacity-90 text-white rounded-2xl font-heading font-black shadow-lg shadow-[rgba(0,208,132,0.2)] transition-all hover:scale-[1.01]">
                                                Login to Start Assessment
                                            </Button>
                                        </Link>
                                    )}
                                    {hasAttempted && (
                                        <Link href="/test-reports" className="block mt-4">
                                            <Button variant="ghost" className="w-full text-xs font-bold text-gray-400 hover:text-accent transition-all">
                                                View Past Test Reports
                                            </Button>
                                        </Link>
                                    )}
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>
        </div>
    );
}
