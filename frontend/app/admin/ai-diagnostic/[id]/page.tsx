"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import adminService from "@/services/admin.service";
import { toast } from "sonner";
import { BrainCircuit, User, ChevronLeft, CheckCircle, Send, BookOpen } from "lucide-react";

export default function DiagnosticDetailPage() {
    const { id } = useParams() as { id?: string };
    const router = useRouter();
    const [result, setResult] = useState<any>(null);
    const [courses, setCourses] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Form state for approval
    const [formData, setFormData] = useState({
        courseId: "",
        adminNote: "",
    });

    useEffect(() => {
        const fetchData = async () => {
            try {
                // In a real app, we'd have a specific getResultById but for now we'll filter all results
                const allResults = await adminService.getDiagnosticResults();
                const found = allResults.find((r: any) => r.id === id);
                setResult(found);

                const courseList = await adminService.getCourses();
                setCourses(courseList);

                if (found) {
                    setFormData({
                        courseId: found.suggestedCourseId || "",
                        adminNote: found.adminNote || ""
                    });
                }
            } catch (error) {
                console.error("Fetch error:", error);
                toast.error("Failed to load details");
            } finally {
                setIsLoading(false);
            }
        };
        fetchData();
    }, [id]);

    const handlePublish = async () => {
        if (!formData.courseId) {
            toast.error("Please select a course to recommend");
            return;
        }

        setIsSubmitting(true);
        try {
            await adminService.approveRecommendation(id as string, {
                status: "PUBLISHED",
                ...formData
            });
            toast.success("Recommendation published to user dashboard!");
            router.push("/admin/ai-diagnostic");
        } catch (error) {
            console.error("Publish error:", error);
            toast.error("Failed to publish recommendation");
        } finally {
            setIsSubmitting(false);
        }
    };

    if (isLoading) return <div className="p-8 text-center">Loading assessment details...</div>;
    if (!result) return <div className="p-8 text-center">Result not found.</div>;

    return (
        <div className="space-y-8 max-w-6xl mx-auto">
            <div className="flex items-center gap-4">
                <Button variant="ghost" onClick={() => router.back()} className="h-10 w-10 p-0 rounded-full">
                    <ChevronLeft className="h-6 w-6" />
                </Button>
                <div>
                    <h1 className="text-3xl font-bold text-slate-900">Review Diagnostic Report</h1>
                    <p className="text-muted-foreground">Detailed skill analysis for {result.user?.name}</p>
                </div>
            </div>

            <div className="grid md:grid-cols-3 gap-8">
                {/* Left: User & Test Info */}
                <div className="space-y-6">
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-lg flex items-center gap-2">
                                <User className="h-5 w-5 text-blue-500" /> Student Profile
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div>
                                <Label className="text-xs text-slate-500 uppercase font-bold">Current Level</Label>
                                <p className="font-medium">{result.user?.currentClass || "N/A"}</p>
                            </div>
                            <div>
                                <Label className="text-xs text-slate-500 uppercase font-bold">Target Exam</Label>
                                <p className="font-medium text-blue-600">{result.user?.targetExam || "N/A"}</p>
                            </div>
                            <div>
                                <Label className="text-xs text-slate-500 uppercase font-bold">Language / Medium</Label>
                                <p className="font-medium">{result.user?.preferredLanguage} / {result.user?.medium}</p>
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle className="text-lg flex items-center gap-2">
                                <CheckCircle className="h-5 w-5 text-green-500" /> Test Performance
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                                <span className="text-sm font-medium">Final Score</span>
                                <span className="text-2xl font-black text-green-600">{result.score}%</span>
                            </div>
                            <div>
                                <Label className="text-xs text-slate-500 uppercase font-bold">AI Skill Fit</Label>
                                <p className="text-sm italic text-slate-600">&quot;{result.metadata?.careerFit}&quot;</p>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Right: AI Analysis & Admin Action */}
                <div className="md:col-span-2 space-y-6">
                    <Card className="border-purple-100 shadow-sm">
                        <CardHeader className="bg-purple-50">
                            <CardTitle className="text-lg flex items-center gap-2 text-purple-700">
                                <BrainCircuit className="h-5 w-5" /> AI Analysis Summary
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="pt-6">
                            <p className="text-slate-700 whitespace-pre-wrap leading-relaxed">
                                {result.analysis}
                            </p>
                        </CardContent>
                    </Card>

                    <Card className="border-2 border-slate-900 shadow-xl">
                        <CardHeader>
                            <CardTitle className="text-lg flex items-center gap-2">
                                <Send className="h-5 w-5 text-pink-500" /> Finalize Recommendation
                            </CardTitle>
                            <CardDescription>Select the actual course to unlock for the student.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            <div className="p-4 bg-pink-50 rounded-xl border border-pink-100">
                                <p className="text-xs font-bold text-pink-600 uppercase mb-2">AI Originally Suggested:</p>
                                <p className="font-medium text-[#2D2B5A]">{result.metadata?.suggestedCourse || "N/A"}</p>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="course">Approved Course *</Label>
                                <Select
                                    value={formData.courseId}
                                    onValueChange={(val: string) => setFormData(prev => ({ ...prev, courseId: val }))}
                                >
                                    <SelectTrigger className="h-12 border-slate-300">
                                        <SelectValue placeholder="Select course from library" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {courses.map(c => (
                                            <SelectItem key={c.id} value={c.id}>{c.title}</SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="note">Admin Note (Visible to Student)</Label>
                                <Textarea
                                    placeholder="Add specialized feedback or instructions..."
                                    className="min-h-[100px]"
                                    value={formData.adminNote}
                                    onChange={(e) => setFormData(prev => ({ ...prev, adminNote: e.target.value }))}
                                />
                            </div>
                        </CardContent>
                        <CardFooter className="bg-slate-50 border-t flex justify-between p-6">
                            <Badge variant="outline" className="h-fit">
                                Status: {result.recommendationStatus}
                            </Badge>
                            <Button
                                onClick={handlePublish}
                                disabled={isSubmitting}
                                className="bg-[#2D2B5A] hover:bg-black text-white h-12 px-8 font-bold gap-2"
                            >
                                <BookOpen className="h-4 w-4" />
                                {isSubmitting ? "Publishing..." : "Publish to Student Dashboard"}
                            </Button>
                        </CardFooter>
                    </Card>
                </div>
            </div>
        </div>
    );
}