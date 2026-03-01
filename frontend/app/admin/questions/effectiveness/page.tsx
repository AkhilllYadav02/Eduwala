'use client';

import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, ScatterChart, Scatter } from 'recharts';
import { AlertCircle, TrendingUp, HelpCircle, Target } from 'lucide-react';
import adminService from '@/services/admin.service';
import { Spinner } from '@/components/ui/spinner';

interface QuestionMetric {
    id: string;
    text: string;
    topic: string;
    difficulty: string;
    totalAttempts: number;
    correctAttempts: number;
    incorrectAttempts: number;
    successRate: number;
    discriminationIndex: number;
    difficultyRating: string;
    effectiveness: string;
}

interface QuestionEffectivenessData {
    summary: {
        totalQuestions: number;
        avgSuccessRate: number;
        totalAttempts: number;
        averageDiscrimination: number;
    };
    questionMetrics: QuestionMetric[];
    topicDifficulty: Array<{
        topic: string;
        totalQuestions: number;
        avgSuccessRate: number;
        avgDiscrimination: number;
    }>;
    difficultQuestions: QuestionMetric[];
    easyQuestions: QuestionMetric[];
    poorDiscriminationQuestions: QuestionMetric[];
}

export default function QuestionEffectivenessPage() {
    const [data, setData] = useState<QuestionEffectivenessData | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const result = await adminService.getQuestionEffectiveness();
                setData(result);
            } catch (err) {
                setError(err instanceof Error ? err.message : 'Failed to load question effectiveness data');
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, []);

    if (loading) {
        return (
            <div className="flex items-center justify-center h-96">
                <Spinner />
            </div>
        );
    }

    if (error || !data) {
        return (
            <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>{error || 'Failed to load data'}</AlertDescription>
            </Alert>
        );
    }

    const { summary, topicDifficulty, difficultQuestions, easyQuestions, poorDiscriminationQuestions } = data;

    // Prepare data for scatter chart (Success Rate vs Discrimination Index)
    const scatterData = data.questionMetrics.map((q) => ({
        x: q.successRate,
        y: q.discriminationIndex,
        topic: q.topic,
        effectiveness: q.effectiveness,
    }));

    const getEffectivenessColor = (effectiveness: string) => {
        switch (effectiveness) {
            case 'Good':
                return '#10b981';
            case 'Fair':
                return '#f59e0b';
            case 'Poor':
                return '#ef4444';
            default:
                return '#6b7280';
        }
    };

    const getDifficultyColor = (rating: string) => {
        switch (rating) {
            case 'Easy':
                return '#10b981';
            case 'Medium':
                return '#f59e0b';
            case 'Hard':
                return '#ef4444';
            case 'Very Hard':
                return '#8b5cf6';
            default:
                return '#6b7280';
        }
    };

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold text-gray-900">Question Effectiveness Analysis</h1>
                <p className="text-gray-600 mt-2">Evaluate question quality, difficulty distribution, and discrimination power</p>
            </div>

            {/* Key Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Total Questions</CardTitle>
                        <HelpCircle className="h-4 w-4 text-blue-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{summary.totalQuestions}</div>
                        <p className="text-xs text-gray-600 mt-1">In test bank</p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Avg Success Rate</CardTitle>
                        <Target className="h-4 w-4 text-green-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{(summary.avgSuccessRate ?? 0).toFixed(1)}%</div>
                        <p className="text-xs text-gray-600 mt-1">Average difficulty</p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Total Attempts</CardTitle>
                        <TrendingUp className="h-4 w-4 text-purple-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{(summary.totalAttempts ?? 0).toLocaleString()}</div>
                        <p className="text-xs text-gray-600 mt-1">Aggregate</p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Avg Discrimination</CardTitle>
                        <TrendingUp className="h-4 w-4 text-orange-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{(summary.averageDiscrimination ?? 0).toFixed(2)}</div>
                        <p className="text-xs text-gray-600 mt-1">Quality metric</p>
                    </CardContent>
                </Card>
            </div>

            {/* Success Rate vs Discrimination Scatter */}
            <Card>
                <CardHeader>
                    <CardTitle>Question Quality Matrix (Success Rate vs Discrimination)</CardTitle>
                </CardHeader>
                <CardContent>
                    <ResponsiveContainer width="100%" height={400}>
                        <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis type="number" dataKey="x" name="Success Rate (%)" />
                            <YAxis type="number" dataKey="y" name="Discrimination Index" />
                            <Tooltip cursor={{ strokeDasharray: '3 3' }} />
                            <Scatter
                                name="Questions"
                                data={scatterData}
                                fill="#8b5cf6"
                                shape="circle"
                            >
                                {scatterData.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={getEffectivenessColor(entry.effectiveness)} />
                                ))}
                            </Scatter>
                        </ScatterChart>
                    </ResponsiveContainer>
                    <div className="mt-4 flex gap-4 text-sm">
                        <div className="flex items-center gap-2">
                            <div className="w-4 h-4 rounded-full bg-green-500"></div>
                            <span>Good Discrimination</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <div className="w-4 h-4 rounded-full bg-orange-500"></div>
                            <span>Fair Discrimination</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <div className="w-4 h-4 rounded-full bg-red-500"></div>
                            <span>Poor Discrimination</span>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Topic Difficulty Analysis */}
            <Card>
                <CardHeader>
                    <CardTitle>Difficulty by Topic</CardTitle>
                </CardHeader>
                <CardContent className="overflow-x-auto">
                    <table className="w-full text-sm">
                        <thead className="border-b">
                            <tr>
                                <th className="text-left py-2 px-4">Topic</th>
                                <th className="text-center py-2 px-4">Total Q</th>
                                <th className="text-center py-2 px-4">Avg Success %</th>
                                <th className="text-center py-2 px-4">Avg Discrimination</th>
                                <th className="text-center py-2 px-4">Difficulty</th>
                            </tr>
                        </thead>
                        <tbody>
                            {topicDifficulty.map((topic) => {
                                let difficulty = 'Medium';
                                if (topic.avgSuccessRate >= 70) difficulty = 'Easy';
                                else if (topic.avgSuccessRate <= 40) difficulty = 'Hard';

                                return (
                                    <tr key={topic.topic} className="border-b hover:bg-gray-50">
                                        <td className="py-3 px-4 font-medium">{topic.topic}</td>
                                        <td className="py-3 px-4 text-center">{topic.totalQuestions}</td>
                                        <td className="py-3 px-4 text-center">
                                            <span
                                                className={`inline-block px-3 py-1 rounded text-white font-bold`}
                                                style={{
                                                    backgroundColor: getDifficultyColor(difficulty)
                                                }}
                                            >
                                                {(topic.avgSuccessRate ?? 0).toFixed(1)}%
                                            </span>
                                        </td>
                                        <td className="py-3 px-4 text-center font-bold">{(topic.avgDiscrimination ?? 0).toFixed(2)}</td>
                                        <td className="py-3 px-4 text-center">
                                            <Badge variant={difficulty === 'Easy' ? 'default' : difficulty === 'Hard' ? 'destructive' : 'secondary'}>
                                                {difficulty}
                                            </Badge>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </CardContent>
            </Card>

            {/* Most Difficult Questions */}
            <Card>
                <CardHeader>
                    <CardTitle>Top 10 Most Difficult Questions</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="space-y-3">
                        {difficultQuestions.slice(0, 10).map((q, index) => (
                            <div key={q.id} className="p-3 bg-red-50 rounded-lg border border-red-200">
                                <div className="flex justify-between items-start gap-4">
                                    <div className="flex-1">
                                        <div className="flex items-start gap-2">
                                            <div className="text-lg font-bold text-red-600 min-w-fit">{index + 1}.</div>
                                            <div>
                                                <p className="font-medium text-gray-900 line-clamp-2">{q.text}</p>
                                                <div className="flex gap-2 mt-1">
                                                    <Badge variant="outline">{q.topic}</Badge>
                                                    <Badge variant="outline">{q.difficulty}</Badge>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="text-right min-w-fit">
                                        <div className="text-sm font-bold text-red-600">{(q.successRate ?? 0).toFixed(1)}%</div>
                                        <div className="text-xs text-gray-600">Success Rate</div>
                                        <div className="text-xs text-gray-600 mt-1">{q.totalAttempts} attempts</div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </CardContent>
            </Card>

            {/* Easiest Questions */}
            <Card>
                <CardHeader>
                    <CardTitle>Top 10 Easiest Questions</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="space-y-3">
                        {easyQuestions.slice(0, 10).map((q, index) => (
                            <div key={q.id} className="p-3 bg-green-50 rounded-lg border border-green-200">
                                <div className="flex justify-between items-start gap-4">
                                    <div className="flex-1">
                                        <div className="flex items-start gap-2">
                                            <div className="text-lg font-bold text-green-600 min-w-fit">{index + 1}.</div>
                                            <div>
                                                <p className="font-medium text-gray-900 line-clamp-2">{q.text}</p>
                                                <div className="flex gap-2 mt-1">
                                                    <Badge variant="outline">{q.topic}</Badge>
                                                    <Badge variant="outline">{q.difficulty}</Badge>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="text-right min-w-fit">
                                        <div className="text-sm font-bold text-green-600">{(q.successRate ?? 0).toFixed(1)}%</div>
                                        <div className="text-xs text-gray-600">Success Rate</div>
                                        <div className="text-xs text-gray-600 mt-1">{q.totalAttempts} attempts</div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </CardContent>
            </Card>

            {/* Poor Discrimination Questions */}
            {poorDiscriminationQuestions.length > 0 && (
                <Card>
                    <CardHeader>
                        <CardTitle>Questions with Poor Discrimination (Need Review)</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-3">
                            {poorDiscriminationQuestions.slice(0, 10).map((q, index) => (
                                <div key={q.id} className="p-3 bg-yellow-50 rounded-lg border border-yellow-200">
                                    <div className="flex justify-between items-start gap-4">
                                        <div className="flex-1">
                                            <div className="flex items-start gap-2">
                                                <div className="text-lg font-bold text-yellow-600 min-w-fit">{index + 1}.</div>
                                                <div>
                                                    <p className="font-medium text-gray-900 line-clamp-2">{q.text}</p>
                                                    <div className="flex gap-2 mt-1">
                                                        <Badge variant="outline">{q.topic}</Badge>
                                                        <Badge variant="outline">{q.difficulty}</Badge>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="text-right min-w-fit">
                                            <div className="text-sm font-bold text-yellow-600">{(q.discriminationIndex ?? 0).toFixed(2)}</div>
                                            <div className="text-xs text-gray-600">Discrimination</div>
                                            <div className="text-xs text-gray-600 mt-1">{q.totalAttempts} attempts</div>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>
            )}

            {/* Recommendations */}
            <Alert>
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>
                    <strong>Recommendations:</strong>
                    <ul className="list-disc ml-5 mt-2 space-y-1">
                        <li>Questions with success rate &lt;40% should be reviewed for clarity or appropriateness</li>
                        <li>Questions with negative discrimination index may have flawed answers or wording</li>
                        <li>Questions with success rate &gt;90% may be too easy and not differentiate well</li>
                        <li>Consider retiring or revising poor discrimination questions</li>
                    </ul>
                </AlertDescription>
            </Alert>
        </div>
    );
}
