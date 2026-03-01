"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line } from 'recharts';
import { useEffect, useState } from "react";
import adminService from "@/services/admin.service";
import { BookOpen, TrendingUp, Users, Target } from "lucide-react";

const COLORS = ['#2B59FF', '#00D084', '#FF2E63', '#8B5CF6'];

interface TestAnalyticsData {
    summary: {
        totalTestsTaken: number;
        averageScore: number;
        totalTopics: number;
        totalStudentsTested: number;
    };
    scoreDistribution: Array<{ name: string; value: number }>;
    topicAnalytics: Array<{ topic: string; avgMastery: number; successRate: number; studentsAttempted: number; totalQuestions: number }>;
    topPerformers: Array<{ name: string; email: string; testsAttempted: number; averageScore: number }>;
}

export default function TestAnalyticsPage() {
    const [data, setData] = useState<TestAnalyticsData | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const testAnalytics = await adminService.getTestAnalytics();
                setData(testAnalytics);
            } catch (error) {
                console.error("Failed to fetch test analytics", error);
            } finally {
                setIsLoading(false);
            }
        };
        fetchData();
    }, []);

    if (isLoading) {
        return <div className="flex justify-center items-center h-96">Loading test analytics...</div>;
    }

    if (!data) {
        return <div className="flex justify-center items-center h-96">No data available</div>;
    }

    const { summary, scoreDistribution, topicAnalytics, topPerformers } = data;

    // Sort topics by mastery (weakest first)
    const weakestTopics = [...topicAnalytics].sort((a, b) => a.avgMastery - b.avgMastery).slice(0, 5);

    return (
        <div className="space-y-8">
            <div>
                <h1 className="text-3xl font-bold text-[#0F172A]">Test Analytics & Learning Insights</h1>
                <p className="text-muted-foreground mt-2">Student performance, topic mastery, and assessment analytics.</p>
            </div>

            {/* KPI Cards */}
            <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-4">
                <Card className="shadow-sm border-gray-100">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-1.5 p-4">
                        <CardTitle className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Total Tests</CardTitle>
                        <BookOpen className="h-4 w-4 text-blue-600" />
                    </CardHeader>
                    <CardContent className="p-4 pt-0">
                        <div className="text-xl font-black text-[#0F172A]">{summary.totalTestsTaken}</div>
                        <p className="text-[10px] text-muted-foreground font-medium mt-1">Tests taken</p>
                    </CardContent>
                </Card>

                <Card className="shadow-sm border-gray-100">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-1.5 p-4">
                        <CardTitle className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Avg Score</CardTitle>
                        <TrendingUp className="h-4 w-4 text-green-600" />
                    </CardHeader>
                    <CardContent className="p-4 pt-0">
                        <div className="text-xl font-black text-[#0F172A]">{summary.averageScore}%</div>
                        <p className="text-[10px] text-muted-foreground font-medium mt-1">Overall average</p>
                    </CardContent>
                </Card>

                <Card className="shadow-sm border-gray-100">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-1.5 p-4">
                        <CardTitle className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Topics</CardTitle>
                        <Target className="h-4 w-4 text-purple-600" />
                    </CardHeader>
                    <CardContent className="p-4 pt-0">
                        <div className="text-xl font-black text-[#0F172A]">{summary.totalTopics}</div>
                        <p className="text-[10px] text-muted-foreground font-medium mt-1">Topics covered</p>
                    </CardContent>
                </Card>

                <Card className="shadow-sm border-gray-100">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-1.5 p-4">
                        <CardTitle className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Students</CardTitle>
                        <Users className="h-4 w-4 text-orange-600" />
                    </CardHeader>
                    <CardContent className="p-4 pt-0">
                        <div className="text-xl font-black text-[#0F172A]">{summary.totalStudentsTested}</div>
                        <p className="text-[10px] text-muted-foreground font-medium mt-1">Tested students</p>
                    </CardContent>
                </Card>
            </div>

            {/* Charts */}
            <div className="grid gap-4 md:grid-cols-2">
                {/* Score Distribution */}
                {scoreDistribution.length > 0 && (
                    <Card className="shadow-sm border-gray-100">
                        <CardHeader className="pb-2">
                            <CardTitle className="text-base font-bold text-[#0F172A]">Score Distribution</CardTitle>
                        </CardHeader>
                        <CardContent className="p-4 pt-2">
                            <div className="h-[300px]">
                                <ResponsiveContainer width="100%" height="100%">
                                    <PieChart>
                                        <Pie
                                            data={scoreDistribution}
                                            cx="50%"
                                            cy="50%"
                                            labelLine={false}
                                            label={({ name, value }) => `${name}: ${value}`}
                                            outerRadius={80}
                                            fill="#8884d8"
                                            dataKey="value"
                                        >
                                            {scoreDistribution.map((_, index) => (
                                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                            ))}
                                        </Pie>
                                        <Tooltip />
                                    </PieChart>
                                </ResponsiveContainer>
                            </div>
                        </CardContent>
                    </Card>
                )}

                {/* Weakest Topics */}
                {weakestTopics.length > 0 && (
                    <Card className="shadow-sm border-gray-100">
                        <CardHeader className="pb-2">
                            <CardTitle className="text-base font-bold text-[#0F172A]">Weakest Topics (Need Support)</CardTitle>
                        </CardHeader>
                        <CardContent className="p-4 pt-2">
                            <div className="h-[300px]">
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart data={weakestTopics}>
                                        <CartesianGrid strokeDasharray="3 3" vertical={false} />
                                        <XAxis dataKey="topic" tick={{ fontSize: 10 }} />
                                        <YAxis tick={{ fontSize: 10 }} label={{ value: 'Mastery %', angle: -90, position: 'insideLeft' }} />
                                        <Tooltip formatter={(value) => `${value}%`} />
                                        <Bar dataKey="avgMastery" fill="#FF2E63" radius={[4, 4, 0, 0]} />
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>
                        </CardContent>
                    </Card>
                )}
            </div>

            {/* Topic Analytics Detailed */}
            {topicAnalytics.length > 0 && (
                <Card className="shadow-sm border-gray-100">
                    <CardHeader className="pb-2">
                        <CardTitle className="text-base font-bold text-[#0F172A]">Topic Mastery Analysis</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Topic</TableHead>
                                    <TableHead className="text-center">Avg Mastery</TableHead>
                                    <TableHead className="text-center">Success Rate</TableHead>
                                    <TableHead className="text-center">Students</TableHead>
                                    <TableHead className="text-right">Questions</TableHead>
                                    <TableHead>Level</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {topicAnalytics.map((topic) => {
                                    let level = 'Expert';
                                    if (topic.avgMastery < 40) level = 'Needs Work';
                                    else if (topic.avgMastery < 60) level = 'Intermediate';
                                    else if (topic.avgMastery < 80) level = 'Advanced';
                                    
                                    let color = 'bg-red-100 text-red-800';
                                    if (topic.avgMastery >= 80) color = 'bg-green-100 text-green-800';
                                    else if (topic.avgMastery >= 60) color = 'bg-blue-100 text-blue-800';
                                    else if (topic.avgMastery >= 40) color = 'bg-yellow-100 text-yellow-800';
                                    
                                    return (
                                        <TableRow key={topic.topic}>
                                            <TableCell className="font-medium">{topic.topic}</TableCell>
                                            <TableCell className="text-center">
                                                <span className={`inline-block px-3 py-1 rounded-full text-sm font-bold ${color}`}>
                                                    {topic.avgMastery}%
                                                </span>
                                            </TableCell>
                                            <TableCell className="text-center">{topic.successRate}%</TableCell>
                                            <TableCell className="text-center">
                                                <Badge variant="outline">{topic.studentsAttempted}</Badge>
                                            </TableCell>
                                            <TableCell className="text-right">{topic.totalQuestions}</TableCell>
                                            <TableCell>
                                                <Badge variant={topic.avgMastery >= 60 ? 'default' : 'destructive'}>
                                                    {level}
                                                </Badge>
                                            </TableCell>
                                        </TableRow>
                                    );
                                })}
                            </TableBody>
                        </Table>
                    </CardContent>
                </Card>
            )}

            {/* Top Performers */}
            {topPerformers.length > 0 && (
                <Card className="shadow-sm border-gray-100">
                    <CardHeader className="pb-2">
                        <CardTitle className="text-base font-bold text-[#0F172A]">Top Performers</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Rank</TableHead>
                                    <TableHead>Student Name</TableHead>
                                    <TableHead className="text-center">Tests Taken</TableHead>
                                    <TableHead className="text-right">Avg Score</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {topPerformers.map((student, index) => (
                                    <TableRow key={student.email}>
                                        <TableCell className="font-bold">
                                            {index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : `${index + 1}`}
                                        </TableCell>
                                        <TableCell className="font-medium">{student.name}</TableCell>
                                        <TableCell className="text-center">
                                            <Badge variant="outline">{student.testsAttempted}</Badge>
                                        </TableCell>
                                        <TableCell className="text-right font-bold text-green-600">{student.averageScore}%</TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </CardContent>
                </Card>
            )}
        </div>
    );
}
