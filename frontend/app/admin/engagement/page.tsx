'use client';

import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Spinner } from '@/components/ui/spinner';
import adminService from '@/services/admin.service';
import { TrendingUp, Users, Activity } from 'lucide-react';
import {
    LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts';

interface EngagementData {
    summary: {
        dau: number;
        wau: number;
        mau: number;
        dauWauRatio: string;
        wauMauRatio: string;
        testActivationRate: string;
        enrollmentActivationRate: string;
        newUsersThisWeek: number;
        newUsersThisMonth: number;
        retainedFromPreviousWeek: number;
        totalStudents: number;
        enrollmentRate: string;
        weeklyRetentionRate: string;
        monthlyRetentionRate: string;
    };
    dauTrend: Array<{ date: string; value: number }>;
    testAttemptsTrend: Array<{ date: string; value: number }>;
    registrationTrend: Array<{ date: string; value: number }>;
}

const EngagementMetricsPage = () => {
    const [data, setData] = useState<EngagementData | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const response = await adminService.getEngagementMetrics();
                setData(response);
            } catch (error) {
                console.error('Error fetching engagement metrics:', error);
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
                    <Activity className="h-4 w-4" />
                    <AlertTitle>Error</AlertTitle>
                    <AlertDescription>Failed to load engagement metrics</AlertDescription>
                </Alert>
            </div>
        );
    }

    return (
        <div className="space-y-8 p-8">
            <div>
                <h1 className="text-3xl font-bold">Engagement Metrics</h1>
                <p className="text-gray-600 mt-2">Daily, Weekly, and Monthly Active Users</p>
            </div>

            {/* Key Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Card>
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium text-gray-600">Daily Active Users (DAU)</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-3xl font-bold text-blue-600">{data.summary.dau}</div>
                        <p className="text-xs text-gray-500 mt-1">Users active in last 24 hours</p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium text-gray-600">Weekly Active Users (WAU)</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-3xl font-bold text-green-600">{data.summary.wau}</div>
                        <p className="text-xs text-gray-500 mt-1">Users active in last 7 days</p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium text-gray-600">Monthly Active Users (MAU)</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-3xl font-bold text-purple-600">{data.summary.mau}</div>
                        <p className="text-xs text-gray-500 mt-1">Users active in last 30 days</p>
                    </CardContent>
                </Card>
            </div>

            {/* Engagement Ratios */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Card className="bg-blue-50 border-blue-200">
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium text-blue-900">DAU/WAU Ratio</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-blue-700">{data.summary.dauWauRatio}%</div>
                        <p className="text-xs text-blue-600 mt-1">Daily vs Weekly engagement intensity</p>
                    </CardContent>
                </Card>

                <Card className="bg-green-50 border-green-200">
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium text-green-900">WAU/MAU Ratio</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-green-700">{data.summary.wauMauRatio}%</div>
                        <p className="text-xs text-green-600 mt-1">Weekly vs Monthly stickiness</p>
                    </CardContent>
                </Card>
            </div>

            {/* Activation Rates */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Card>
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium text-gray-600">Test Activation Rate</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-orange-600">{data.summary.testActivationRate}%</div>
                        <p className="text-xs text-gray-500 mt-1">% of users who have taken tests</p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium text-gray-600">Enrollment Activation Rate</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-cyan-600">{data.summary.enrollmentActivationRate}%</div>
                        <p className="text-xs text-gray-500 mt-1">% of users who have enrolled in courses</p>
                    </CardContent>
                </Card>
            </div>

            {/* Enrollment & Retention */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Card>
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium text-gray-600">Enrollment Rate</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-indigo-600">{data.summary.enrollmentRate}%</div>
                        <p className="text-xs text-gray-500 mt-1">Students enrolled in at least one course</p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium text-gray-600">Weekly Retention</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-cyan-600">{data.summary.weeklyRetentionRate}%</div>
                        <p className="text-xs text-gray-500 mt-1">WAU as % of total students</p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium text-gray-600">Monthly Retention</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-purple-600">{data.summary.monthlyRetentionRate}%</div>
                        <p className="text-xs text-gray-500 mt-1">MAU as % of total students</p>
                    </CardContent>
                </Card>
            </div>

            {/* New Users & Retention */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Card>
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium text-gray-600">New Users (Week)</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-indigo-600">{data.summary.newUsersThisWeek}</div>
                        <p className="text-xs text-gray-500 mt-1">Registered in last 7 days</p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium text-gray-600">New Users (Month)</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-indigo-600">{data.summary.newUsersThisMonth}</div>
                        <p className="text-xs text-gray-500 mt-1">Registered in last 30 days</p>
                    </CardContent>
                </Card>

                <Card className="bg-green-50 border-green-200">
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium text-green-900">Week-on-Week Retention</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-green-700">{data.summary.retainedFromPreviousWeek}</div>
                        <p className="text-xs text-green-600 mt-1">Users retained from previous week</p>
                    </CardContent>
                </Card>
            </div>

            {/* DAU Trend */}
            <Card>
                <CardHeader>
                    <CardTitle>Daily Active Users Trend (30 Days)</CardTitle>
                    <CardDescription>Track how many users are engaging daily</CardDescription>
                </CardHeader>
                <CardContent>
                    <ResponsiveContainer width="100%" height={300}>
                        <LineChart data={data.dauTrend}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis 
                                dataKey="date" 
                                angle={-45}
                                textAnchor="end"
                                height={80}
                                tick={{ fontSize: 12 }}
                            />
                            <YAxis />
                            <Tooltip 
                                contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #64748b' }}
                                labelStyle={{ color: '#fff' }}
                            />
                            <Legend />
                            <Line 
                                type="monotone" 
                                dataKey="value" 
                                stroke="#3b82f6" 
                                dot={{ fill: '#3b82f6', r: 3 }}
                                name="Active Users"
                            />
                        </LineChart>
                    </ResponsiveContainer>
                </CardContent>
            </Card>

            {/* Test Attempts Trend */}
            <Card>
                <CardHeader>
                    <CardTitle>Test Attempts Trend (30 Days)</CardTitle>
                    <CardDescription>Daily test-taking activity</CardDescription>
                </CardHeader>
                <CardContent>
                    <ResponsiveContainer width="100%" height={300}>
                        <LineChart data={data.testAttemptsTrend}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis 
                                dataKey="date" 
                                angle={-45}
                                textAnchor="end"
                                height={80}
                                tick={{ fontSize: 12 }}
                            />
                            <YAxis />
                            <Tooltip 
                                contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #64748b' }}
                                labelStyle={{ color: '#fff' }}
                            />
                            <Legend />
                            <Line 
                                type="monotone" 
                                dataKey="value" 
                                stroke="#f59e0b" 
                                dot={{ fill: '#f59e0b', r: 3 }}
                                name="Test Attempts"
                            />
                        </LineChart>
                    </ResponsiveContainer>
                </CardContent>
            </Card>

            {/* User Registration Trend */}
            <Card>
                <CardHeader>
                    <CardTitle>User Registration Trend (30 Days)</CardTitle>
                    <CardDescription>Daily new student registrations</CardDescription>
                </CardHeader>
                <CardContent>
                    <ResponsiveContainer width="100%" height={300}>
                        <LineChart data={data.registrationTrend}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis 
                                dataKey="date" 
                                angle={-45}
                                textAnchor="end"
                                height={80}
                                tick={{ fontSize: 12 }}
                            />
                            <YAxis />
                            <Tooltip 
                                contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #64748b' }}
                                labelStyle={{ color: '#fff' }}
                            />
                            <Legend />
                            <Line 
                                type="monotone" 
                                dataKey="value" 
                                stroke="#22c55e" 
                                dot={{ fill: '#22c55e', r: 3 }}
                                name="Registrations"
                            />
                        </LineChart>
                    </ResponsiveContainer>
                </CardContent>
            </Card>

            {/* Insights */}
            <Card className="bg-blue-50 border-blue-200">
                <CardHeader>
                    <CardTitle className="text-blue-900 flex items-center gap-2">
                        <TrendingUp className="h-5 w-5" />
                        Engagement Insights
                    </CardTitle>
                </CardHeader>
                <CardContent className="text-blue-900 space-y-2">
                    <p>• <strong>Stickiness:</strong> {parseFloat(data.summary.dauWauRatio) > 50 ? 'High daily engagement relative to weekly activity' : 'Moderate daily engagement - room for improvement'}</p>
                    <p>• <strong>Activation:</strong> {parseFloat(data.summary.testActivationRate) > 70 ? 'Strong test activation - good onboarding' : 'Test activation could be improved with better onboarding'}</p>
                    <p>• <strong>Growth:</strong> {data.summary.newUsersThisMonth > 100 ? 'Healthy user acquisition this month' : 'Monitor user acquisition channels'}</p>
                    <p>• <strong>Retention:</strong> {data.summary.retainedFromPreviousWeek > 100 ? 'Good week-to-week retention' : 'Focus on retention initiatives'}</p>
                </CardContent>
            </Card>
        </div>
    );
};

export default EngagementMetricsPage;
