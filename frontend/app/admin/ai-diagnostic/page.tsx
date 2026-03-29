"use client";

import { Save, Plus, Trash, ExternalLink, RotateCcw } from "lucide-react";
import { useEffect, useState } from "react";
import adminService from "@/services/admin.service";
import Link from "next/link";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export default function AIDiagnosticPage() {
    const [results, setResults] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);

    // Settings State
    const [promptGen, setPromptGen] = useState("You are an expert academic counselor. Generate 5 multiple-choice questions to assess the user's aptitude in logical reasoning...");
    const [promptAnalysis, setPromptAnalysis] = useState("Given the user's answers, identify weak areas and suggest a career path...");
    const [timeLimit, setTimeLimit] = useState(10);
    const [questionCount, setQuestionCount] = useState(25);
    const [scoringRules, setScoringRules] = useState("{\n  \"logic\": 1.5,\n  \"verbal\": 1.0\n}");

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [resultsData, settingsData] = await Promise.all([
                    adminService.getDiagnosticResults(),
                    adminService.getSettings()
                ]);

                setResults(resultsData);

                // Parse settings from backend (assuming array of {key, value})
                const settingsMap = new Map(settingsData.map((s: any) => [s.key, s.value]));

                if (settingsMap.has('diagnostic_prompt_gen')) setPromptGen(String(settingsMap.get('diagnostic_prompt_gen')));
                if (settingsMap.has('diagnostic_prompt_analysis')) setPromptAnalysis(String(settingsMap.get('diagnostic_prompt_analysis')));
                if (settingsMap.has('diagnostic_time_limit')) setTimeLimit(parseInt(String(settingsMap.get('diagnostic_time_limit'))) || 10);
                if (settingsMap.has('diagnostic_question_count')) setQuestionCount(parseInt(String(settingsMap.get('diagnostic_question_count'))) || 25);
                if (settingsMap.has('diagnostic_scoring_rules')) setScoringRules(String(settingsMap.get('diagnostic_scoring_rules')));

            } catch (error) {
                console.error("Failed to fetch data:", error);
                toast.error("Failed to load diagnostic data");
            } finally {
                setIsLoading(false);
            }
        };
        fetchData();
    }, []);

    const handleSave = async () => {
        setIsSaving(true);
        try {
            toast.info("Saving settings...");
            await Promise.all([
                adminService.updateSetting('diagnostic_prompt_gen', promptGen),
                adminService.updateSetting('diagnostic_prompt_analysis', promptAnalysis),
                adminService.updateSetting('diagnostic_time_limit', timeLimit.toString()),
                adminService.updateSetting('diagnostic_question_count', questionCount.toString()),
                adminService.updateSetting('diagnostic_scoring_rules', scoringRules)
            ]);
            toast.success("Settings saved successfully");
        } catch (error) {
            console.error("Failed to save settings", error);
            toast.error("Failed to save settings");
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <div className="space-y-8">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-[#0F172A]">AI Diagnostic Manager</h1>
                    <p className="text-muted-foreground mt-2">Configure logic, prompts, and settings for the AI Engine.</p>
                </div>
                <Button className="gap-2" onClick={handleSave} disabled={isSaving}>
                    {isSaving ? <RotateCcw className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                    Save Changes
                </Button>
            </div>

            <Tabs defaultValue="results" className="space-y-4">
                <TabsList>
                    <TabsTrigger value="results">User Results</TabsTrigger>
                    <TabsTrigger value="prompts">Prompts</TabsTrigger>
                    <TabsTrigger value="rules">Scoring Rules</TabsTrigger>
                    <TabsTrigger value="settings">Test Settings</TabsTrigger>
                </TabsList>

                <TabsContent value="results" className="space-y-4">
                    {/* Quick Analytics Section */}
                    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                        <Card className="bg-slate-50 border-slate-200">
                            <CardContent className="p-4">
                                <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Total Diagnostics</div>
                                <div className="text-2xl font-black text-slate-900">{results.length}</div>
                            </CardContent>
                        </Card>
                        <Card className="bg-emerald-50 border-emerald-200">
                            <CardContent className="p-4">
                                <div className="text-[10px] font-black text-emerald-400 uppercase tracking-widest mb-1">Avg Performance</div>
                                <div className="text-2xl font-black text-emerald-900">
                                    {results.length > 0 
                                        ? Math.round(results.reduce((acc, curr) => acc + (curr.score || 0), 0) / results.length) 
                                        : 0}%
                                </div>
                            </CardContent>
                        </Card>
                        <Card className="bg-purple-50 border-purple-200">
                            <CardContent className="p-4">
                                <div className="text-[10px] font-black text-purple-400 uppercase tracking-widest mb-1">Conversion Rate</div>
                                <div className="text-2xl font-black text-purple-900">
                                    {results.length > 0 
                                        ? Math.round((results.filter(r => r.recommendationStatus === "PUBLISHED").length / results.length) * 100) 
                                        : 0}%
                                </div>
                            </CardContent>
                        </Card>
                        <Card className="bg-amber-50 border-amber-200">
                            <CardContent className="p-4">
                                <div className="text-[10px] font-black text-amber-400 uppercase tracking-widest mb-1">Top Recommendation</div>
                                <div className="text-sm font-black text-amber-900 truncate mt-1">
                                    {(() => {
                                        const counts: Record<string, number> = {};
                                        results.forEach(r => {
                                            const course = r.metadata?.suggestedCourse;
                                            if (course) counts[course] = (counts[course] || 0) + 1;
                                        });
                                        return Object.entries(counts).sort((a, b) => b[1] - a[1])[0]?.[0] || "None yet";
                                    })()}
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    <Card>
                        <CardHeader>
                            <CardTitle>AI Diagnostic Results</CardTitle>
                            <CardDescription>Review student performance and approve AI-suggested courses.</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="overflow-x-auto">
                                <table className="w-full text-sm text-left">
                                    <thead className="text-xs text-slate-500 uppercase bg-slate-50">
                                        <tr>
                                            <th className="px-4 py-3">Student</th>
                                            <th className="px-4 py-3">Assessment Info</th>
                                            <th className="px-4 py-3">Date & Time</th>
                                            <th className="px-4 py-3">Score</th>
                                            <th className="px-4 py-3">Status</th>
                                            <th className="px-4 py-3 text-right">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y">
                                        {results.length === 0 && !isLoading ? (
                                            <tr>
                                                <td colSpan={6} className="px-4 py-8 text-center text-slate-500">
                                                    No diagnostic results found yet.
                                                </td>
                                            </tr>
                                        ) : (
                                            results.map((res) => (
                                                <tr key={res.id} className="hover:bg-slate-50 transition-colors">
                                                    <td className="px-4 py-4">
                                                        <div className="font-bold text-slate-900">{res.user?.name || "Anonymous"}</div>
                                                        <div className="text-xs text-slate-500">{res.user?.currentClass} • {res.user?.targetExam}</div>
                                                    </td>
                                                    <td className="px-4 py-4">
                                                        <div className="text-[10px] font-bold text-slate-400 uppercase mb-1">AI Suggestion</div>
                                                        <div className="font-medium text-purple-700">{res.metadata?.suggestedCourse || "N/A"}</div>
                                                    </td>
                                                    <td className="px-4 py-4">
                                                        <div className="text-xs text-slate-600 font-medium">
                                                            {new Date(res.createdAt).toLocaleDateString()}
                                                        </div>
                                                        <div className="text-[10px] text-slate-400">
                                                            {new Date(res.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                        </div>
                                                    </td>
                                                    <td className="px-4 py-4">
                                                        <span className={`font-bold ${res.score >= 50 ? 'text-green-600' : 'text-amber-600'}`}>
                                                            {res.score}%
                                                        </span>
                                                    </td>
                                                    <td className="px-4 py-4">
                                                        <Badge variant={res.recommendationStatus === "PUBLISHED" ? "default" : "secondary"} className="text-[10px] uppercase">
                                                            {res.recommendationStatus || "PENDING"}
                                                        </Badge>
                                                    </td>
                                                    <td className="px-4 py-4 text-right">
                                                        <Link href={`/admin/ai-diagnostic/${res.id}`}>
                                                            <Button size="sm" variant="outline" className="h-8 gap-1 rounded-lg">
                                                                Review <ExternalLink className="h-3 w-3" />
                                                            </Button>
                                                        </Link>
                                                    </td>
                                                </tr>
                                            ))
                                        )}
                                        {isLoading && (
                                            <tr>
                                                <td colSpan={6} className="px-4 py-8 text-center">
                                                    <div className="flex items-center justify-center gap-2 text-slate-500">
                                                        <RotateCcw className="h-4 w-4 animate-spin" /> Loading reports...
                                                    </div>
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="prompts" className="space-y-4">
                    <Card>
                        <CardHeader>
                            <CardTitle>System Prompts</CardTitle>
                            <CardDescription>
                                Define the base instructions for the LLM to generate questions and analyze results.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            <div className="space-y-2">
                                <Label htmlFor="gen-prompt">Question Generation Prompt</Label>
                                <Textarea
                                    id="gen-prompt"
                                    className="min-h-[150px] font-mono text-sm"
                                    placeholder="You are an expert examiner..."
                                    value={promptGen}
                                    onChange={(e) => setPromptGen(e.target.value)}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="analysis-prompt">Result Analysis Prompt</Label>
                                <Textarea
                                    id="analysis-prompt"
                                    className="min-h-[150px] font-mono text-sm"
                                    placeholder="Analyze the following test results..."
                                    value={promptAnalysis}
                                    onChange={(e) => setPromptAnalysis(e.target.value)}
                                />
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="rules" className="space-y-4">
                    <Card>
                        <CardHeader>
                            <CardTitle>Skill Mapping Rules (JSON)</CardTitle>
                            <CardDescription>Map topics to specific skills and career suggestions using JSON format.</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <Textarea
                                className="min-h-[300px] font-mono text-sm"
                                placeholder="{}"
                                value={scoringRules}
                                onChange={(e) => setScoringRules(e.target.value)}
                            />
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="settings" className="space-y-4">
                    <Card>
                        <CardHeader>
                            <CardTitle>General Settings</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="grid gap-2">
                                <Label htmlFor="time-limit">Default Time Limit (Minutes)</Label>
                                <Input
                                    id="time-limit"
                                    type="number"
                                    className="max-w-[200px]"
                                    value={timeLimit}
                                    onChange={(e) => setTimeLimit(parseInt(e.target.value) || 0)}
                                />
                            </div>
                            <div className="grid gap-2">
                                <Label htmlFor="q-count">Questions per Test</Label>
                                <Input
                                    id="q-count"
                                    type="number"
                                    className="max-w-[200px]"
                                    value={questionCount}
                                    onChange={(e) => setQuestionCount(parseInt(e.target.value) || 0)}
                                />
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>
            </Tabs>
        </div >
    );
}
