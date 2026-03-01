"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Search, DollarSign, CreditCard, TrendingUp } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useEffect, useState, useCallback } from "react";
import adminService from "@/services/admin.service";
import { toast } from "sonner";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";
import { ExportButton } from "@/components/admin/ExportData";

interface Transaction {
    id: string;
    orderId: string;
    amount: number;
    status: string;
    createdAt: string;
    user?: { name: string; email: string };
    course?: { title: string };
}

export default function PaymentsPage() {
    const [transactions, setTransactions] = useState<Transaction[]>([]);
    const [filteredTransactions, setFilteredTransactions] = useState<Transaction[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState("");
    const [timeframe, setTimeframe] = useState('30'); // days

    // Stats
    const [totalRevenue, setTotalRevenue] = useState(0);
    const [successRate, setSuccessRate] = useState(0);
    const [chartData, setChartData] = useState<any[]>([]);

    const generateChartData = useCallback((data: Transaction[]) => {
        const days = parseInt(timeframe);
        const startDate = new Date();
        startDate.setDate(startDate.getDate() - days);

        // Group transactions by date
        const grouped: Record<string, number> = {};
        data.forEach(txn => {
            if (txn.status === 'SUCCESS') {
                const date = new Date(txn.createdAt).toISOString().split('T')[0];
                if (new Date(date) >= startDate) {
                    grouped[date] = (grouped[date] || 0) + txn.amount;
                }
            }
        });

        // Convert to chart format
        const chartArray = Object.entries(grouped)
            .sort(([dateA], [dateB]) => dateA.localeCompare(dateB))
            .map(([date, revenue]) => ({
                date,
                displayDate: new Date(date + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
                revenue
            }));

        setChartData(chartArray);
    }, [timeframe]);

    const calculateStats = useCallback((data: Transaction[]) => {
        const total = data.reduce((acc, curr) => curr.status === 'SUCCESS' ? acc + curr.amount : acc, 0);
        setTotalRevenue(total);

        const successCount = data.filter(t => t.status === 'SUCCESS').length;
        const rate = data.length > 0 ? (successCount / data.length) * 100 : 0;
        setSuccessRate(Math.round(rate));

        // Generate chart data
        generateChartData(data);
    }, [generateChartData]);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const data = await adminService.getTransactions();
                setTransactions(data);
                setFilteredTransactions(data);
                calculateStats(data);
            } catch (error) {
                console.error("Failed to fetch transactions", error);
                toast.error("Failed to load payment data");
            } finally {
                setIsLoading(false);
            }
        };
        fetchData();
    }, [calculateStats]);

    useEffect(() => {
        if (searchQuery) {
            const lowerQuery = searchQuery.toLowerCase();
            const filtered = transactions.filter(txn =>
                txn.orderId.toLowerCase().includes(lowerQuery) ||
                txn.user?.name?.toLowerCase().includes(lowerQuery) ||
                txn.user?.email?.toLowerCase().includes(lowerQuery)
            );
            setFilteredTransactions(filtered);
        } else {
            setFilteredTransactions(transactions);
        }
    }, [searchQuery, transactions]);

    useEffect(() => {
        generateChartData(transactions);
    }, [timeframe, transactions, generateChartData]);



    return (
        <div className="space-y-8">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-[#0F172A]">Payments & Transactions</h1>
                    <p className="text-muted-foreground mt-2">View and manage all user payments.</p>
                </div>
                <ExportButton
                    data={filteredTransactions}
                    filename="transactions"
                    columns={['orderId', 'amount', 'status', 'createdAt']}
                    columnLabels={{
                        'orderId': 'Order ID',
                        'amount': 'Amount',
                        'status': 'Status',
                        'createdAt': 'Date'
                    }}
                />
            </div>

            <div className="grid gap-4 md:grid-cols-3">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
                        <DollarSign className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">₹{totalRevenue.toLocaleString()}</div>
                        <p className="text-xs text-muted-foreground">Lifetime earnings</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Transactions</CardTitle>
                        <CreditCard className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{transactions.length}</div>
                        <p className="text-xs text-muted-foreground">Total orders processed</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Success Rate</CardTitle>
                        <TrendingUp className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{successRate}%</div>
                        <p className="text-xs text-muted-foreground">Successful payments</p>
                    </CardContent>
                </Card>
            </div>

            <Card>
                <CardHeader className="p-4 pb-3 flex flex-row items-center justify-between">
                    <div>
                        <CardTitle className="text-base font-bold text-[#0F172A]">
                            Revenue Trend
                        </CardTitle>
                        <p className="text-xs text-muted-foreground mt-1">
                            Last {timeframe} days
                        </p>
                    </div>
                    <Select value={timeframe} onValueChange={setTimeframe}>
                        <SelectTrigger className="w-20 h-8 text-xs">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="7">7 Days</SelectItem>
                            <SelectItem value="30">30 Days</SelectItem>
                            <SelectItem value="90">90 Days</SelectItem>
                        </SelectContent>
                    </Select>
                </CardHeader>
                <CardContent className="p-4 pt-2">
                    <div className="h-[250px] w-full">
                        {chartData.length > 0 ? (
                            <ResponsiveContainer width="100%" height="100%">
                                <LineChart data={chartData}>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                                    <XAxis
                                        dataKey="displayDate"
                                        tick={{ fontSize: 12 }}
                                        stroke="#9ca3af"
                                    />
                                    <YAxis
                                        tick={{ fontSize: 12 }}
                                        stroke="#9ca3af"
                                        label={{ value: 'Revenue (₹)', angle: -90, position: 'insideLeft' }}
                                    />
                                    <Tooltip
                                        contentStyle={{ background: '#fff', border: '1px solid #ccc', borderRadius: '8px' }}
                                        formatter={(value) => `₹${value?.toLocaleString()}`}
                                        labelFormatter={(label) => `Date: ${label}`}
                                    />
                                    <Legend />
                                    <Line
                                        type="monotone"
                                        dataKey="revenue"
                                        stroke="#3b82f6"
                                        strokeWidth={2}
                                        dot={{ fill: '#3b82f6', r: 4 }}
                                        activeDot={{ r: 6 }}
                                        name="Daily Revenue"
                                    />
                                </LineChart>
                            </ResponsiveContainer>
                        ) : (
                            <div className="h-full flex items-center justify-center text-muted-foreground text-xs">
                                No revenue data available
                            </div>
                        )}
                    </div>

                    {/* Summary Stats */}
                    {chartData.length > 0 && (
                        <div className="grid grid-cols-3 gap-3 mt-4 pt-4 border-t">
                            <div className="text-center">
                                <div className="text-sm font-bold text-[#0F172A]">
                                    ₹{chartData.reduce((sum, d) => sum + d.revenue, 0).toLocaleString('en-IN')}
                                </div>
                                <p className="text-xs text-muted-foreground">Total Revenue</p>
                            </div>
                            <div className="text-center">
                                <div className="text-sm font-bold text-[#0F172A]">
                                    ₹{Math.round(chartData.reduce((sum, d) => sum + d.revenue, 0) / chartData.length).toLocaleString('en-IN')}
                                </div>
                                <p className="text-xs text-muted-foreground">Daily Average</p>
                            </div>
                            <div className="text-center">
                                <div className="text-sm font-bold text-[#0F172A]">
                                    ₹{Math.max(...chartData.map(d => d.revenue)).toLocaleString('en-IN')}
                                </div>
                                <p className="text-xs text-muted-foreground">Peak Day</p>
                            </div>
                        </div>
                    )}
                </CardContent>
            </Card>
            <Card>
                <CardHeader className="pb-4">
                    <div className="flex items-center gap-4">
                        <div className="relative flex-1 max-w-sm">
                            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                            <Input
                                type="search"
                                placeholder="Search by Order ID, Name or Email..."
                                className="pl-8"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                            />
                        </div>
                    </div>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Order ID</TableHead>
                                <TableHead>User</TableHead>
                                <TableHead>Course</TableHead>
                                <TableHead>Amount</TableHead>
                                <TableHead>Date</TableHead>
                                <TableHead>Status</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {isLoading ? (
                                <TableRow><TableCell colSpan={6} className="text-center h-24">Loading transactions...</TableCell></TableRow>
                            ) : filteredTransactions.length === 0 ? (
                                <TableRow><TableCell colSpan={6} className="text-center h-24">No transactions found.</TableCell></TableRow>
                            ) : (
                                filteredTransactions.map((txn) => (
                                    <TableRow key={txn.id}>
                                        <TableCell className="font-mono text-xs">{txn.orderId}</TableCell>
                                        <TableCell>
                                            <div className="font-medium">{txn.user?.name || "Unknown"}</div>
                                            <div className="text-xs text-muted-foreground">{txn.user?.email}</div>
                                        </TableCell>
                                        <TableCell>{txn.course?.title || "N/A"}</TableCell>
                                        <TableCell className="font-medium">₹{txn.amount}</TableCell>
                                        <TableCell>{new Date(txn.createdAt).toLocaleDateString()}</TableCell>
                                        <TableCell>
                                            <Badge variant={txn.status === 'SUCCESS' ? 'default' : 'destructive'}>
                                                {txn.status}
                                            </Badge>
                                        </TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </div>
    );
}