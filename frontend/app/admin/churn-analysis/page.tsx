'use client';

import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Spinner } from '@/components/ui/spinner';
import adminService from '@/services/admin.service';
import { AlertTriangle, TrendingDown, Users } from 'lucide-react';
import {
    LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Cell
} from 'recharts';

interface ChurnUser {
    id: string;
    email: string;
    name: string;
    careerGoal: string | null;
    targetExam: string | null;
    createdAt: string;
    lastActivity: string;
}

interface HighValueChurned {
    id: string;
    email: string;
    name: string;
    totalSpent: number;
}

interface ChurnData {
    summary: {
        totalUsers: number;
        totalStudents: number;
        churnedCount30Days: number;
        churnedCount60Days: number;
        churnedCount90Days: number;
        churnRate30Days: string;
        churnRate60Days: string;
        churnRate90Days: string;
        atRiskCount: number;
        atRiskPercentage: string;
        highValueChurnedCount: number;
    };
    atRiskUsers: ChurnUser[];
    highValueChurned: HighValueChurned[];
}

const ChurnAnalysisPage = () => {
    const [data, setData] = useState<ChurnData | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const response = await adminService.getUserChurnAnalysis();
                setData(response);
            } catch (error) {
                console.error('Error fetching churn data:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, []);

    if (loading) {
        return (
            <div className="flex justify-center items-center h-screen">
                <Spinner />
            </div>
        );
    }

    if (!data) {
        return (
            <div className="p-8">
                <Alert>
                    <AlertTriangle className="h-4 w-4" />
                    <AlertTitle>Error</AlertTitle>
                    <AlertDescription>Failed to load churn analysis data</AlertDescription>
                </Alert>
            </div>
        );
    }

    // Prepare chart data
    const churnTrendData = [
        { period: '30 Days', rate: parseFloat(data.summary.churnRate30Days), count: data.summary.churnedCount30Days },
        { period: '60 Days', rate: parseFloat(data.summary.churnRate60Days), count: data.summary.churnedCount60Days },
        { period: '90 Days', rate: parseFloat(data.summary.churnRate90Days), count: data.summary.churnedCount90Days }
    ];

    const riskDistributionData = [
        { name: 'At Risk', value: data.summary.atRiskCount, fill: '#f59e0b' },
        { name: 'Churned (30d)', value: data.summary.churnedCount30Days, fill: '#ef4444' },
        { name: 'Healthy', value: data.summary.totalStudents - data.summary.churnedCount30Days - data.summary.atRiskCount, fill: '#10b981' }
    ];

    const COLORS = ['#f59e0b', '#ef4444', '#10b981', '#3b82f6'];

    return (
        <div className="space-y-8 p-8">
            <div>
                <h1 className="text-3xl font-bold">User Churn Analysis</h1>
                <p className="text-gray-600 mt-2">Track user engagement and identify at-risk segments</p>
            </div>

            {/* Key Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <Card>
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium text-gray-600">Total Students</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{data.summary.totalStudents}</div>
                        <p className="text-xs text-gray-500 mt-1">Active user base</p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium text-gray-600">Churn Rate (30d)</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-red-600">{data.summary.churnRate30Days}%</div>
                        <p className="text-xs text-gray-500 mt-1">{data.summary.churnedCount30Days} users churned</p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium text-gray-600">At Risk Users</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-amber-600">{data.summary.atRiskCount}</div>
                        <p className="text-xs text-gray-500 mt-1">{data.summary.atRiskPercentage}% of user base</p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium text-gray-600">High-Value Churned</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-purple-600">{data.summary.highValueChurnedCount}</div>
                        <p className="text-xs text-gray-500 mt-1">Paid over ₹1000</p>
                    </CardContent>
                </Card>
            </div>

            {/* High-Value Churn Alert */}
            {data.summary.highValueChurnedCount > 0 && (
                <Alert className="border-red-200 bg-red-50">
                    <AlertTriangle className="h-4 w-4 text-red-600" />
                    <AlertTitle className="text-red-800">Critical: High-Value Customers Churned</AlertTitle>
                    <AlertDescription className="text-red-700">
                        {data.summary.highValueChurnedCount} customers who spent over ₹1000 have churned. Immediate re-engagement recommended.
                    </AlertDescription>
                </Alert>
            )}

            {/* Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Churn Trend */}
                <Card>
                    <CardHeader>
                        <CardTitle>Churn Trend Over Time</CardTitle>
                        <CardDescription>Churn rate progression across time windows</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <ResponsiveContainer width="100%" height={300}>
                            <LineChart data={churnTrendData}>
                                <CartesianGrid strokeDasharray="3 3" />
                                <XAxis dataKey="period" />
                                <YAxis yAxisId="left" label={{ value: 'Churn Rate (%)', angle: -90, position: 'insideLeft' }} />
                                <YAxis yAxisId="right" orientation="right" label={{ value: 'User Count', angle: 90, position: 'insideRight' }} />
                                <Tooltip />
                                <Legend />
                                <Line yAxisId="left" type="monotone" dataKey="rate" stroke="#ef4444" name="Churn Rate (%)" />
                                <Line yAxisId="right" type="monotone" dataKey="count" stroke="#3b82f6" name="Churned Count" />
                            </LineChart>
                        </ResponsiveContainer>
                    </CardContent>
                </Card>

                {/* User Status Distribution */}
                <Card>
                    <CardHeader>
                        <CardTitle>User Status Distribution</CardTitle>
                        <CardDescription>Health status of user segments</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <ResponsiveContainer width="100%" height={300}>
                            <BarChart data={riskDistributionData}>
                                <CartesianGrid strokeDasharray="3 3" />
                                <XAxis dataKey="name" />
                                <YAxis />
                                <Tooltip />
                                <Bar dataKey="value" radius={[8, 8, 0, 0]}>
                                    {riskDistributionData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={entry.fill} />
                                    ))}
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    </CardContent>
                </Card>
            </div>

            {/* At-Risk Users Table */}
            {data.atRiskUsers.length > 0 && (
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <AlertTriangle className="h-5 w-5 text-amber-600" />
                            At-Risk Users ({data.atRiskUsers.length})
                        </CardTitle>
                        <CardDescription>Users inactive for 14+ days but had activity in past 30 days</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm">
                                <thead>
                                    <tr className="border-b">
                                        <th className="text-left p-2 font-semibold">Name</th>
                                        <th className="text-left p-2 font-semibold">Email</th>
                                        <th className="text-left p-2 font-semibold">Goal</th>
                                        <th className="text-left p-2 font-semibold">Exam</th>
                                        <th className="text-left p-2 font-semibold">Last Activity</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {data.atRiskUsers.map((user) => (
                                        <tr key={user.id} className="border-b hover:bg-gray-50">
                                            <td className="p-2">{user.name}</td>
                                            <td className="p-2 text-gray-600">{user.email}</td>
                                            <td className="p-2">
                                                <Badge variant="outline">{user.careerGoal || 'N/A'}</Badge>
                                            </td>
                                            <td className="p-2">
                                                <Badge variant="outline">{user.targetExam || 'N/A'}</Badge>
                                            </td>
                                            <td className="p-2 text-gray-600">
                                                {new Date(user.lastActivity).toLocaleDateString()}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </CardContent>
                </Card>
            )}

            {/* High-Value Churned Users */}
            {data.highValueChurned.length > 0 && (
                <Card className="border-red-200 bg-red-50">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-red-800">
                            <TrendingDown className="h-5 w-5" />
                            High-Value Churned Users ({data.highValueChurned.length})
                        </CardTitle>
                        <CardDescription className="text-red-700">Customers with high lifetime value who have churned</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm">
                                <thead>
                                    <tr className="border-b border-red-200">
                                        <th className="text-left p-2 font-semibold text-red-800">Name</th>
                                        <th className="text-left p-2 font-semibold text-red-800">Email</th>
                                        <th className="text-left p-2 font-semibold text-red-800">Total Spent</th>
                                        <th className="text-left p-2 font-semibold text-red-800">Action</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {data.highValueChurned.map((user) => (
                                        <tr key={user.id} className="border-b border-red-100">
                                            <td className="p-2 font-medium">{user.name}</td>
                                            <td className="p-2">{user.email}</td>
                                            <td className="p-2">
                                                <Badge variant="destructive">₹{user.totalSpent.toLocaleString()}</Badge>
                                            </td>
                                            <td className="p-2">
                                                <button className="text-red-600 hover:text-red-800 font-semibold text-xs">
                                                    Re-engage
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </CardContent>
                </Card>
            )}

            {/* Insights */}
            <Card className="bg-blue-50 border-blue-200">
                <CardHeader>
                    <CardTitle className="text-blue-900">Key Insights</CardTitle>
                </CardHeader>
                <CardContent className="text-blue-900 space-y-2">
                    <p>• <strong>Churn Trend:</strong> {parseFloat(data.summary.churnRate30Days) > 25 ? 'High churn rate detected. Consider engagement initiatives.' : 'Churn rate within normal range.'}</p>
                    <p>• <strong>At-Risk Segment:</strong> {data.summary.atRiskCount} users need immediate re-engagement to prevent churn.</p>
                    <p>• <strong>Revenue Risk:</strong> {data.summary.highValueChurnedCount} high-value customers have churned, representing potential revenue loss.</p>
                    <p>• <strong>Action Item:</strong> Implement win-back campaigns for churned high-value customers and retention emails for at-risk users.</p>
                </CardContent>
            </Card>
        </div>
    );
};

export default ChurnAnalysisPage;
