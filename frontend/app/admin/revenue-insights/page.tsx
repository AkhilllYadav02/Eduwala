"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { DollarSign, TrendingUp, Users, CreditCard, AlertCircle } from "lucide-react";
import { useEffect, useState } from "react";
import adminService from "@/services/admin.service";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

const COLORS = ['#2B59FF', '#00D084', '#FF2E63', '#8B5CF6', '#EC4899'];

interface FinancialData {
    summary: {
        totalRevenue: number;
        totalTransactions: number;
        failedTransactions: number;
        averageOrderValue: number;
        averageCustomerLifetimeValue: number;
        conversionRate: number;
        totalCustomers: number;
    };
    byStatus: Array<{ status: string; count: number; amount: number }>;
    topCustomers: Array<{ userId: string; name: string; totalSpent: number }>;
    revenueByCourse: Array<{ courseId: string; courseName: string; revenue: number; transactions: number }>;
}

export default function FinancialDashboardPage() {
    const [data, setData] = useState<FinancialData | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const financial = await adminService.getFinancialDashboard();
                setData(financial);
            } catch (error) {
                console.error("Failed to fetch financial data", error);
            } finally {
                setIsLoading(false);
            }
        };
        fetchData();
    }, []);

    if (isLoading) {
        return <div className="flex justify-center items-center h-96">Loading financial dashboard...</div>;
    }

    if (!data) {
        return <div className="flex justify-center items-center h-96">No data available</div>;
    }

    const { summary, topCustomers, revenueByCourse, byStatus } = data;

    return (
        <div className="space-y-8">
            <div>
                <h1 className="text-3xl font-bold text-[#0F172A]">Financial Dashboard</h1>
                <p className="text-muted-foreground mt-2">Comprehensive revenue, customer, and payment analytics.</p>
            </div>

            {/* KPI Cards */}
            <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-4">
                <Card className="shadow-sm border-gray-100">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-1.5 p-4">
                        <CardTitle className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Total Revenue</CardTitle>
                        <DollarSign className="h-4 w-4 text-green-600" />
                    </CardHeader>
                    <CardContent className="p-4 pt-0">
                        <div className="text-xl font-black text-[#0F172A]">₹{(summary.totalRevenue ?? 0).toLocaleString()}</div>
                        <p className="text-[10px] text-muted-foreground font-medium mt-1">All time</p>
                    </CardContent>
                </Card>

                <Card className="shadow-sm border-gray-100">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-1.5 p-4">
                        <CardTitle className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Avg Order Value</CardTitle>
                        <CreditCard className="h-4 w-4 text-blue-600" />
                    </CardHeader>
                    <CardContent className="p-4 pt-0">
                        <div className="text-xl font-black text-[#0F172A]">₹{(summary.averageOrderValue ?? 0).toLocaleString()}</div>
                        <p className="text-[10px] text-muted-foreground font-medium mt-1">Per transaction</p>
                    </CardContent>
                </Card>

                <Card className="shadow-sm border-gray-100">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-1.5 p-4">
                        <CardTitle className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Avg CLV</CardTitle>
                        <TrendingUp className="h-4 w-4 text-purple-600" />
                    </CardHeader>
                    <CardContent className="p-4 pt-0">
                        <div className="text-xl font-black text-[#0F172A]">₹{(summary.averageCustomerLifetimeValue ?? 0).toLocaleString()}</div>
                        <p className="text-[10px] text-muted-foreground font-medium mt-1">Customer lifetime value</p>
                    </CardContent>
                </Card>

                <Card className="shadow-sm border-gray-100">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-1.5 p-4">
                        <CardTitle className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Conversion Rate</CardTitle>
                        <Users className="h-4 w-4 text-orange-600" />
                    </CardHeader>
                    <CardContent className="p-4 pt-0">
                        <div className="text-xl font-black text-[#0F172A]">{(summary.conversionRate ?? 0)}%</div>
                        <p className="text-[10px] text-muted-foreground font-medium mt-1">User to customer</p>
                    </CardContent>
                </Card>
            </div>

            {/* Transaction Status & More Stats */}
            <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
                <Card className="shadow-sm border-gray-100">
                    <CardHeader className="pb-2 p-4">
                        <CardTitle className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Total Transactions</CardTitle>
                    </CardHeader>
                    <CardContent className="p-4 pt-0">
                        <div className="text-2xl font-black text-[#0F172A]">{summary.totalTransactions}</div>
                        <p className="text-[10px] text-muted-foreground font-medium mt-1">Successful payments</p>
                    </CardContent>
                </Card>

                <Card className="shadow-sm border-gray-100">
                    <CardHeader className="pb-2 p-4">
                        <div className="flex items-center justify-between">
                            <CardTitle className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Failed Payments</CardTitle>
                            <AlertCircle className="h-4 w-4 text-red-600" />
                        </div>
                    </CardHeader>
                    <CardContent className="p-4 pt-0">
                        <div className="text-2xl font-black text-[#0F172A]">{summary.failedTransactions}</div>
                        <p className="text-[10px] text-muted-foreground font-medium mt-1">Pending transactions</p>
                    </CardContent>
                </Card>

                <Card className="shadow-sm border-gray-100">
                    <CardHeader className="pb-2 p-4">
                        <CardTitle className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Total Customers</CardTitle>
                    </CardHeader>
                    <CardContent className="p-4 pt-0">
                        <div className="text-2xl font-black text-[#0F172A]">{summary.totalCustomers}</div>
                        <p className="text-[10px] text-muted-foreground font-medium mt-1">Paying users</p>
                    </CardContent>
                </Card>
            </div>

            {/* Charts */}
            <div className="grid gap-4 md:grid-cols-2">
                {/* Transaction Status Pie Chart */}
                {byStatus.length > 0 && (
                    <Card className="shadow-sm border-gray-100">
                        <CardHeader className="pb-2">
                            <CardTitle className="text-base font-bold text-[#0F172A]">Transaction Status Distribution</CardTitle>
                        </CardHeader>
                        <CardContent className="p-4 pt-2">
                            <div className="h-[300px]">
                                <ResponsiveContainer width="100%" height="100%">
                                    <PieChart>
                                        <Pie
                                            data={byStatus}
                                            cx="50%"
                                            cy="50%"
                                            labelLine={false}
                                            outerRadius={80}
                                            fill="#8884d8"
                                            dataKey="count"
                                        >
                                            {byStatus.map((_, index) => (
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

                {/* Revenue by Course */}
                {revenueByCourse.length > 0 && (
                    <Card className="shadow-sm border-gray-100">
                        <CardHeader className="pb-2">
                            <CardTitle className="text-base font-bold text-[#0F172A]">Revenue by Course</CardTitle>
                        </CardHeader>
                        <CardContent className="p-4 pt-2">
                            <div className="h-[300px]">
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart data={revenueByCourse.slice(0, 6)}>
                                        <CartesianGrid strokeDasharray="3 3" vertical={false} />
                                        <XAxis dataKey="courseName" tick={{ fontSize: 10 }} />
                                        <YAxis tick={{ fontSize: 10 }} />
                                        <Tooltip formatter={(value) => `₹${value}`} />
                                        <Bar dataKey="revenue" fill="#00D084" radius={[4, 4, 0, 0]} />
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>
                        </CardContent>
                    </Card>
                )}
            </div>

            {/* Top Customers */}
            {topCustomers.length > 0 && (
                <Card className="shadow-sm border-gray-100">
                    <CardHeader className="pb-2">
                        <CardTitle className="text-base font-bold text-[#0F172A]">Top 10 Customers</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Rank</TableHead>
                                    <TableHead>Customer Name</TableHead>
                                    <TableHead className="text-right">Total Spent</TableHead>
                                    <TableHead className="text-right">% of Revenue</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {topCustomers.map((customer, index) => {
                                    const percentOfTotal = summary.totalRevenue > 0 ? (customer.totalSpent / summary.totalRevenue) * 100 : 0;
                                    return (
                                        <TableRow key={customer.userId}>
                                            <TableCell className="font-bold">{index + 1}</TableCell>
                                            <TableCell>{customer.name}</TableCell>
                                            <TableCell className="text-right font-medium">₹{customer.totalSpent.toLocaleString()}</TableCell>
                                            <TableCell className="text-right">
                                                <Badge variant="outline">{percentOfTotal.toFixed(2)}%</Badge>
                                            </TableCell>
                                        </TableRow>
                                    );
                                })}
                            </TableBody>
                        </Table>
                    </CardContent>
                </Card>
            )}

            {/* Revenue by Course Detailed */}
            {revenueByCourse.length > 0 && (
                <Card className="shadow-sm border-gray-100">
                    <CardHeader className="pb-2">
                        <CardTitle className="text-base font-bold text-[#0F172A]">Course Revenue Details</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Course Name</TableHead>
                                    <TableHead className="text-center">Transactions</TableHead>
                                    <TableHead className="text-right">Revenue</TableHead>
                                    <TableHead className="text-right">Avg/Transaction</TableHead>
                                    <TableHead className="text-right">% of Total</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {revenueByCourse.map((course) => {
                                    const percentOfTotal = summary.totalRevenue > 0 ? (course.revenue / summary.totalRevenue) * 100 : 0;
                                    const avgPerTxn = course.transactions > 0 ? course.revenue / course.transactions : 0;
                                    return (
                                        <TableRow key={course.courseId}>
                                            <TableCell className="font-medium">{course.courseName}</TableCell>
                                            <TableCell className="text-center">
                                                <Badge variant="outline">{course.transactions}</Badge>
                                            </TableCell>
                                            <TableCell className="text-right font-medium">₹{course.revenue.toLocaleString()}</TableCell>
                                            <TableCell className="text-right">₹{avgPerTxn.toLocaleString()}</TableCell>
                                            <TableCell className="text-right">
                                                <Badge variant="outline">{percentOfTotal.toFixed(2)}%</Badge>
                                            </TableCell>
                                        </TableRow>
                                    );
                                })}
                            </TableBody>
                        </Table>
                    </CardContent>
                </Card>
            )}
        </div>
    );
}
