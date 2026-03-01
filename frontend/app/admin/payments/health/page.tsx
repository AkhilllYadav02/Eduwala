'use client';

import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { AlertCircle, TrendingDown, TrendingUp, DollarSign, CheckCircle, XCircle } from 'lucide-react';
import adminService from '@/services/admin.service';
import { Spinner } from '@/components/ui/spinner';

interface PaymentHealthData {
    summary: {
        totalTransactions: number;
        successfulTransactions: number;
        failedTransactions: number;
        successRate: number;
        failureRate: number;
        last30DaysSuccessRate: number;
    };
    statusDistribution: Array<{
        status: string;
        count: number;
        amount: number;
    }>;
    transactionSizeDistribution: Array<{
        size: string;
        count: number;
    }>;
    paymentMethodInsights: {
        razorpay: number;
        direct: number;
        razorpayPercentage: number;
    };
}

export default function PaymentHealthPage() {
    const [data, setData] = useState<PaymentHealthData | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const fetchPaymentHealth = async () => {
            try {
                const result = await adminService.getPaymentHealth();
                setData(result);
            } catch (err) {
                setError(err instanceof Error ? err.message : 'Failed to load payment health data');
            } finally {
                setLoading(false);
            }
        };

        fetchPaymentHealth();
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
                <AlertDescription>{error || 'Failed to load payment health data'}</AlertDescription>
            </Alert>
        );
    }

    const { summary, statusDistribution, transactionSizeDistribution, paymentMethodInsights } = data;

    // Color mapping for status
    const statusColors: { [key: string]: string } = {
        SUCCESS: '#10b981',
        PENDING: '#f59e0b',
        FAILED: '#ef4444',
        REFUNDED: '#8b5cf6',
    };

    // Status distribution chart data
    const statusChartData = statusDistribution.map((item) => ({
        name: item.status,
        value: item.count,
        amount: item.amount,
    }));

    // Transaction size distribution chart data
    const sizeChartData = transactionSizeDistribution.map((item) => ({
        name: item.size,
        count: item.count,
    }));

    // Payment method chart data
    const methodChartData = [
        { name: 'Razorpay', value: paymentMethodInsights.razorpay, percentage: paymentMethodInsights.razorpayPercentage },
        { name: 'Direct', value: paymentMethodInsights.direct, percentage: 100 - paymentMethodInsights.razorpayPercentage },
    ];

    const methodColors = ['#3b82f6', '#8b5cf6'];

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold text-gray-900">Payment Health Analytics</h1>
                <p className="text-gray-600 mt-2">Monitor transaction success rates and payment system health</p>
            </div>

            {/* Key Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Total Transactions</CardTitle>
                        <DollarSign className="h-4 w-4 text-blue-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{summary.totalTransactions.toLocaleString()}</div>
                        <p className="text-xs text-gray-600 mt-1">All-time transactions</p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Success Rate</CardTitle>
                        <CheckCircle className="h-4 w-4 text-green-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{summary.successRate.toFixed(2)}%</div>
                        <p className="text-xs text-gray-600 mt-1">{summary.successfulTransactions.toLocaleString()} successful</p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Failure Rate</CardTitle>
                        <XCircle className="h-4 w-4 text-red-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{summary.failureRate.toFixed(2)}%</div>
                        <p className="text-xs text-gray-600 mt-1">{summary.failedTransactions.toLocaleString()} failed</p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">30-Day Success Rate</CardTitle>
                        <TrendingUp className="h-4 w-4 text-orange-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{summary.last30DaysSuccessRate.toFixed(2)}%</div>
                        <p className="text-xs text-gray-600 mt-1">Recent performance</p>
                    </CardContent>
                </Card>
            </div>

            {/* Charts Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Transaction Status Distribution */}
                <Card>
                    <CardHeader>
                        <CardTitle>Transaction Status Distribution</CardTitle>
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
                                <Tooltip formatter={(value?: any) => {
                                    if (typeof value === 'number') return value.toLocaleString();
                                    return value ?? '';
                                }} />
                            </PieChart>
                        </ResponsiveContainer>
                    </CardContent>
                </Card>

                {/* Transaction Size Distribution */}
                <Card>
                    <CardHeader>
                        <CardTitle>Transaction Size Distribution</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <ResponsiveContainer width="100%" height={300}>
                            <BarChart data={sizeChartData}>
                                <CartesianGrid strokeDasharray="3 3" />
                                <XAxis dataKey="name" />
                                <YAxis />
                                <Tooltip />
                                <Bar dataKey="count" fill="#3b82f6" />
                            </BarChart>
                        </ResponsiveContainer>
                    </CardContent>
                </Card>

                {/* Payment Method Distribution */}
                <Card>
                    <CardHeader>
                        <CardTitle>Payment Method Distribution</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <ResponsiveContainer width="100%" height={300}>
                            <PieChart>
                                <Pie
                                    data={methodChartData}
                                    cx="50%"
                                    cy="50%"
                                    labelLine={false}
                                    outerRadius={80}
                                    fill="#8884d8"
                                    dataKey="value"
                                >
                                    {methodChartData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={methodColors[index]} />
                                    ))}
                                </Pie>
                                <Tooltip formatter={(value: any) => {
                                    if (typeof value === 'number') return value.toLocaleString();
                                    return value;
                                }} />
                            </PieChart>
                        </ResponsiveContainer>
                    </CardContent>
                </Card>

                {/* Status Summary Table */}
                <Card>
                    <CardHeader>
                        <CardTitle>Status Breakdown</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-3">
                            {statusDistribution.map((status) => (
                                <div key={status.status} className="flex items-center justify-between p-3 bg-gray-50 rounded">
                                    <div className="flex items-center gap-2">
                                        <div
                                            className="w-3 h-3 rounded-full"
                                            style={{ backgroundColor: statusColors[status.status] || '#gray' }}
                                        ></div>
                                        <span className="font-medium">{status.status}</span>
                                    </div>
                                    <div className="text-right">
                                        <div className="font-bold">{status.count.toLocaleString()}</div>
                                        <div className="text-xs text-gray-600">₹{status.amount.toLocaleString()}</div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Health Alerts */}
            {summary.failureRate > 5 && (
                <Alert variant="destructive">
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription>
                        ⚠️ High failure rate detected ({summary.failureRate.toFixed(2)}%). Please review payment system configuration.
                    </AlertDescription>
                </Alert>
            )}

            {summary.last30DaysSuccessRate < summary.successRate && (
                <Alert variant="default">
                    <TrendingDown className="h-4 w-4" />
                    <AlertDescription>
                        ℹ️ Recent success rate ({summary.last30DaysSuccessRate.toFixed(2)}%) is lower than overall ({summary.successRate.toFixed(2)}%). Monitor system closely.
                    </AlertDescription>
                </Alert>
            )}
        </div>
    );
}
