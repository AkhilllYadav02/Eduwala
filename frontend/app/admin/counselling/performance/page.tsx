'use client';

import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { BarChart, Bar, PieChart, Pie, Cell, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { AlertCircle, TrendingUp, Users, CheckCircle, Clock } from 'lucide-react';
import adminService from '@/services/admin.service';
import { Spinner } from '@/components/ui/spinner';

interface CounsellorMetric {
    id: string;
    name: string;
    expertise: string;
    available: boolean;
    totalBookings: number;
    completedBookings: number;
    cancelledBookings: number;
    pendingBookings: number;
    completionRate: number;
    cancellationRate: number;
    utilizationRate: number;
}

interface CounsellorPerformanceData {
    summary: {
        totalCounsellors: number;
        totalBookings: number;
        totalCompleted: number;
        avgCompletionRate: number;
        activeCounsellors: number;
    };
    counsellorMetrics: CounsellorMetric[];
    statusDistribution: Array<{
        status: string;
        count: number;
    }>;
    topPerformers: CounsellorMetric[];
    expertiseDistribution: Array<{
        expertise: string;
        count: number;
        totalBookings: number;
    }>;
}

export default function CounsellorPerformancePage() {
    const [data, setData] = useState<CounsellorPerformanceData | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const fetchPerformance = async () => {
            try {
                const result = await adminService.getCounsellorPerformance();
                setData(result);
            } catch (err) {
                setError(err instanceof Error ? err.message : 'Failed to load counsellor performance data');
            } finally {
                setLoading(false);
            }
        };

        fetchPerformance();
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

    const { summary, counsellorMetrics, statusDistribution, topPerformers, expertiseDistribution } = data;

    // Chart data for status distribution
    const statusChartData = statusDistribution.map((item) => ({
        name: item.status,
        value: item.count,
    }));

    // Chart data for expertise
    const expertiseChartData = expertiseDistribution.map((item) => ({
        name: item.expertise,
        counsellors: item.count,
        bookings: item.totalBookings,
    }));

    const statusColors: { [key: string]: string } = {
        COMPLETED: '#10b981',
        PENDING: '#f59e0b',
        CANCELLED: '#ef4444',
    };

    const expertiseColors = ['#3b82f6', '#8b5cf6', '#ec4899', '#f59e0b', '#10b981'];

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold text-gray-900">Counsellor Performance Dashboard</h1>
                <p className="text-gray-600 mt-2">Monitor counsellor utilization, completion rates, and booking trends</p>
            </div>

            {/* Key Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Total Counsellors</CardTitle>
                        <Users className="h-4 w-4 text-blue-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{summary.totalCounsellors}</div>
                        <p className="text-xs text-gray-600 mt-1">{summary.activeCounsellors} active</p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Total Bookings</CardTitle>
                        <Clock className="h-4 w-4 text-orange-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{summary.totalBookings.toLocaleString()}</div>
                        <p className="text-xs text-gray-600 mt-1">All-time</p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Completed</CardTitle>
                        <CheckCircle className="h-4 w-4 text-green-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{summary.totalCompleted.toLocaleString()}</div>
                        <p className="text-xs text-gray-600 mt-1">Sessions</p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Avg Completion</CardTitle>
                        <TrendingUp className="h-4 w-4 text-green-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{summary.avgCompletionRate.toFixed(1)}%</div>
                        <p className="text-xs text-gray-600 mt-1">Success rate</p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Avg Utilization</CardTitle>
                        <TrendingUp className="h-4 w-4 text-blue-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">
                            {counsellorMetrics.length > 0
                                ? (counsellorMetrics.reduce((sum, c) => sum + c.utilizationRate, 0) / counsellorMetrics.length).toFixed(1)
                                : 0}
                            %
                        </div>
                        <p className="text-xs text-gray-600 mt-1">Across all</p>
                    </CardContent>
                </Card>
            </div>

            {/* Charts Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Status Distribution */}
                <Card>
                    <CardHeader>
                        <CardTitle>Booking Status Distribution</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <ResponsiveContainer width="100%" height={300}>
                            <PieChart>
                                <Pie
                                    data={statusChartData}
                                    cx="50%"
                                    cy="50%"
                                    labelLine={false}
                                    label={({ name, value }) => `${name}: ${value}`}
                                    outerRadius={80}
                                    fill="#8884d8"
                                    dataKey="value"
                                >
                                    {statusChartData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={statusColors[entry.name] || '#gray'} />
                                    ))}
                                </Pie>
                                <Tooltip />
                            </PieChart>
                        </ResponsiveContainer>
                    </CardContent>
                </Card>

                {/* Expertise Distribution */}
                <Card>
                    <CardHeader>
                        <CardTitle>Expertise Distribution</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <ResponsiveContainer width="100%" height={300}>
                            <BarChart data={expertiseChartData}>
                                <CartesianGrid strokeDasharray="3 3" />
                                <XAxis dataKey="name" angle={-45} textAnchor="end" height={80} />
                                <YAxis />
                                <Tooltip />
                                <Legend />
                                <Bar dataKey="counsellors" fill="#3b82f6" />
                                <Bar dataKey="bookings" fill="#8b5cf6" />
                            </BarChart>
                        </ResponsiveContainer>
                    </CardContent>
                </Card>
            </div>

            {/* Top Performers */}
            <Card>
                <CardHeader>
                    <CardTitle>Top Performing Counsellors</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="space-y-4">
                        {topPerformers.map((performer, index) => (
                            <div key={performer.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                                <div className="flex items-center gap-4">
                                    <div className="flex items-center justify-center w-10 h-10 rounded-full bg-gradient-to-br from-blue-400 to-purple-500 text-white font-bold">
                                        {index + 1}
                                    </div>
                                    <div>
                                        <div className="font-bold text-gray-900">{performer.name}</div>
                                        <div className="text-sm text-gray-600">{performer.expertise}</div>
                                    </div>
                                </div>
                                <div className="flex gap-4 items-center">
                                    <div className="text-right">
                                        <div className="text-sm font-bold text-gray-900">{performer.totalBookings}</div>
                                        <div className="text-xs text-gray-600">Bookings</div>
                                    </div>
                                    <div className="text-right">
                                        <div className="text-sm font-bold text-green-600">{performer.completionRate.toFixed(1)}%</div>
                                        <div className="text-xs text-gray-600">Completion</div>
                                    </div>
                                    <div className="text-right">
                                        <div className="text-sm font-bold text-blue-600">{performer.utilizationRate.toFixed(1)}%</div>
                                        <div className="text-xs text-gray-600">Utilization</div>
                                    </div>
                                    <Badge variant={performer.available ? 'default' : 'secondary'}>
                                        {performer.available ? 'Available' : 'Unavailable'}
                                    </Badge>
                                </div>
                            </div>
                        ))}
                    </div>
                </CardContent>
            </Card>

            {/* All Counsellors Table */}
            <Card>
                <CardHeader>
                    <CardTitle>All Counsellors Performance</CardTitle>
                </CardHeader>
                <CardContent className="overflow-x-auto">
                    <table className="w-full text-sm">
                        <thead className="border-b">
                            <tr>
                                <th className="text-left py-2 px-4">Name</th>
                                <th className="text-left py-2 px-4">Expertise</th>
                                <th className="text-center py-2 px-4">Total</th>
                                <th className="text-center py-2 px-4">Completed</th>
                                <th className="text-center py-2 px-4">Pending</th>
                                <th className="text-center py-2 px-4">Cancelled</th>
                                <th className="text-center py-2 px-4">Completion %</th>
                                <th className="text-center py-2 px-4">Utilization %</th>
                                <th className="text-center py-2 px-4">Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            {counsellorMetrics.map((counsellor) => (
                                <tr key={counsellor.id} className="border-b hover:bg-gray-50">
                                    <td className="py-3 px-4 font-medium">{counsellor.name}</td>
                                    <td className="py-3 px-4">{counsellor.expertise}</td>
                                    <td className="py-3 px-4 text-center font-bold">{counsellor.totalBookings}</td>
                                    <td className="py-3 px-4 text-center">
                                        <span className="inline-block bg-green-100 text-green-800 px-3 py-1 rounded">
                                            {counsellor.completedBookings}
                                        </span>
                                    </td>
                                    <td className="py-3 px-4 text-center">
                                        <span className="inline-block bg-orange-100 text-orange-800 px-3 py-1 rounded">
                                            {counsellor.pendingBookings}
                                        </span>
                                    </td>
                                    <td className="py-3 px-4 text-center">
                                        <span className="inline-block bg-red-100 text-red-800 px-3 py-1 rounded">
                                            {counsellor.cancelledBookings}
                                        </span>
                                    </td>
                                    <td className="py-3 px-4 text-center font-bold">
                                        <span
                                            className={`inline-block px-3 py-1 rounded ${
                                                counsellor.completionRate >= 80
                                                    ? 'bg-green-100 text-green-800'
                                                    : counsellor.completionRate >= 60
                                                      ? 'bg-blue-100 text-blue-800'
                                                      : 'bg-yellow-100 text-yellow-800'
                                            }`}
                                        >
                                            {counsellor.completionRate.toFixed(1)}%
                                        </span>
                                    </td>
                                    <td className="py-3 px-4 text-center font-bold">
                                        <span
                                            className={`inline-block px-3 py-1 rounded ${
                                                counsellor.utilizationRate >= 80
                                                    ? 'bg-green-100 text-green-800'
                                                    : counsellor.utilizationRate >= 60
                                                      ? 'bg-blue-100 text-blue-800'
                                                      : 'bg-yellow-100 text-yellow-800'
                                            }`}
                                        >
                                            {counsellor.utilizationRate.toFixed(1)}%
                                        </span>
                                    </td>
                                    <td className="py-3 px-4 text-center">
                                        <Badge variant={counsellor.available ? 'default' : 'secondary'}>
                                            {counsellor.available ? 'Active' : 'Inactive'}
                                        </Badge>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </CardContent>
            </Card>

            {/* Alerts */}
            {summary.avgCompletionRate < 70 && (
                <Alert variant="default">
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription>
                        ⚠️ Average completion rate is below 70%. Consider reviewing counsellor workload and training.
                    </AlertDescription>
                </Alert>
            )}
        </div>
    );
}
