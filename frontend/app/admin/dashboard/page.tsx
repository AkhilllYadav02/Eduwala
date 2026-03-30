"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, BookOpen, DollarSign, Activity, Globe, Sparkles, FileText, BrainCircuit } from "lucide-react";
import { useEffect, useState, useCallback } from "react";
import adminService from "@/services/admin.service";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";

export default function AdminDashboard() {
    const [stats, setStats] = useState({
        totalRevenue: 0,
        totalUsers: 0,
        totalCourses: 0,
        totalTransactions: 0,
        totalStudyLeads: 0,
        featuredCourses: 0,
        totalCmsPages: 0
    });
    const [testStats, setTestStats] = useState({
        totalTestsTaken: 0,
        averageScore: 0
    });
    const [recentActivity, setRecentActivity] = useState<any[]>([]);
    const [revenueData, setRevenueData] = useState<any[]>([]);
    const [engagement, setEngagement] = useState<any>(null);
    const [revenueTimeframe, setRevenueTimeframe] = useState<string>("30");
    const [, setIsLoading] = useState(true);

    const fetchRevenueData = useCallback(async () => {
        try {
            const data = await adminService.getRevenueAnalytics(parseInt(revenueTimeframe));
            setRevenueData(data);
        } catch (error) {
            console.error("Failed to fetch revenue analytics", error);
        }
    }, [revenueTimeframe]);

    const fetchDashboardData = useCallback(async () => {
        setIsLoading(true);
        try {
            const [statsData, activityData, engagementData, testAnalyticsData] = await Promise.all([
                adminService.getDashboardStats(),
                adminService.getRecentActivity(),
                adminService.getEngagementMetrics(),
                adminService.getTestAnalytics()
            ]);
            setStats(statsData);
            setRecentActivity(activityData);
            setEngagement(engagementData);
            if (testAnalyticsData?.summary) {
                setTestStats({
                    totalTestsTaken: testAnalyticsData.summary.totalTestsTaken || 0,
                    averageScore: testAnalyticsData.summary.averageScore || 0
                });
            }
        } catch (error) {
            console.error("Failed to fetch dashboard data", error);
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchDashboardData();
    }, [fetchDashboardData]);

    useEffect(() => {
        fetchRevenueData();
    }, [fetchRevenueData]);

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-black text-[#0F172A] tracking-tight">Dashboard Overview</h1>
                    <p className="text-muted-foreground text-sm mt-1">Welcome back, Administrator.</p>
                </div>
                <div className="flex items-center gap-3">
                    <Badge variant="outline" className="bg-emerald-50 text-emerald-700 border-emerald-200">
                        System Online
                    </Badge>
                </div>
            </div>

            <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-8">
                {/* Total Revenue Card */}
                <Card className="bg-emerald-50/80 border-emerald-200 shadow-sm hover:shadow-md transition-shadow group">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-1.5 p-4">
                        <CardTitle className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Revenue</CardTitle>
                        <div className="bg-emerald-100 p-1.5 rounded-lg text-emerald-600 group-hover:bg-emerald-200 transition-colors">
                            <DollarSign className="h-4 w-4" />
                        </div>
                    </CardHeader>
                    <CardContent className="p-4 pt-0">
                        <div className="text-xl font-black text-[#0F172A]">₹{stats.totalRevenue.toLocaleString()}</div>
                        <p className="text-[10px] text-muted-foreground font-medium mt-1">Lifetime earnings</p>
                    </CardContent>
                </Card>

                {/* Total Users Card */}
                <Card className="bg-blue-50/80 border-blue-200 shadow-sm hover:shadow-md transition-shadow group">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-1.5 p-4">
                        <CardTitle className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Users</CardTitle>
                        <div className="bg-blue-100 p-1.5 rounded-lg text-blue-600 group-hover:bg-blue-200 transition-colors">
                            <Users className="h-4 w-4" />
                        </div>
                    </CardHeader>
                    <CardContent className="p-4 pt-0">
                        <div className="text-xl font-black text-[#0F172A]">{stats.totalUsers.toLocaleString()}</div>
                        <p className="text-[10px] text-muted-foreground font-medium mt-1">Registered students</p>
                    </CardContent>
                </Card>

                {/* AI Mock Tests Card - NEW */}
                <Card className="bg-indigo-50/80 border-indigo-200 shadow-sm hover:shadow-md transition-shadow group">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-1.5 p-4">
                        <CardTitle className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Mock Tests</CardTitle>
                        <div className="bg-indigo-100 p-1.5 rounded-lg text-indigo-600 group-hover:bg-indigo-200 transition-colors">
                            <BrainCircuit className="h-4 w-4" />
                        </div>
                    </CardHeader>
                    <CardContent className="p-4 pt-0">
                        <div className="text-xl font-black text-[#0F172A]">{testStats.totalTestsTaken}</div>
                        <p className="text-[10px] text-muted-foreground font-medium mt-1">Attempts (Avg {testStats.averageScore}%)</p>
                    </CardContent>
                </Card>

                {/* Courses Card */}
                <Card className="bg-purple-50/80 border-purple-200 shadow-sm hover:shadow-md transition-shadow group">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-1.5 p-4">
                        <CardTitle className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Courses</CardTitle>
                        <div className="bg-purple-100 p-1.5 rounded-lg text-purple-600 group-hover:bg-purple-200 transition-colors">
                            <BookOpen className="h-4 w-4" />
                        </div>
                    </CardHeader>
                    <CardContent className="p-4 pt-0">
                        <div className="text-xl font-black text-[#0F172A]">{stats.totalCourses}</div>
                        <p className="text-[10px] text-muted-foreground font-medium mt-1">Total modules</p>
                    </CardContent>
                </Card>

                {/* Featured Courses Card */}
                <Card className="bg-amber-50/80 border-amber-200 shadow-sm hover:shadow-md transition-shadow group">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-1.5 p-4">
                        <CardTitle className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Featured</CardTitle>
                        <div className="bg-amber-100 p-1.5 rounded-lg text-amber-600 group-hover:bg-amber-200 transition-colors">
                            <Sparkles className="h-4 w-4" />
                        </div>
                    </CardHeader>
                    <CardContent className="p-4 pt-0">
                        <div className="text-xl font-black text-[#0F172A]">{stats.featuredCourses}</div>
                        <p className="text-[10px] text-muted-foreground font-medium mt-1">Curation on home</p>
                    </CardContent>
                </Card>

                {/* CMS Pages Card */}
                <Card className="bg-slate-50/80 border-slate-200 shadow-sm hover:shadow-md transition-shadow group">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-1.5 p-4">
                        <CardTitle className="text-xs font-bold uppercase tracking-wider text-muted-foreground">CMS Pages</CardTitle>
                        <div className="bg-slate-100 p-1.5 rounded-lg text-slate-600 group-hover:bg-slate-200 transition-colors">
                            <FileText className="h-4 w-4" />
                        </div>
                    </CardHeader>
                    <CardContent className="p-4 pt-0">
                        <div className="text-xl font-black text-[#0F172A]">{stats.totalCmsPages}</div>
                        <p className="text-[10px] text-muted-foreground font-medium mt-1">Manageable content</p>
                    </CardContent>
                </Card>

                {/* Study Abroad Leads Card */}
                <Card className="bg-rose-50/80 border-rose-200 shadow-sm hover:shadow-md transition-shadow group">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-1.5 p-4">
                        <CardTitle className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Global</CardTitle>
                        <div className="bg-rose-100 p-1.5 rounded-lg text-rose-600 group-hover:bg-rose-200 transition-colors">
                            <Globe className="h-4 w-4" />
                        </div>
                    </CardHeader>
                    <CardContent className="p-4 pt-0">
                        <div className="text-xl font-black text-[#0F172A]">{stats.totalStudyLeads || 0}</div>
                        <p className="text-[10px] text-muted-foreground font-medium mt-1">Study abroad leads</p>
                    </CardContent>
                </Card>

                {/* Engagement Card */}
                <Card className="bg-blue-50/50 border-blue-100 shadow-sm hover:shadow-md transition-shadow group">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-1.5 p-4">
                        <CardTitle className="text-xs font-bold uppercase tracking-wider text-muted-foreground">DAU</CardTitle>
                        <div className="bg-blue-100 p-1.5 rounded-lg text-blue-600 group-hover:bg-blue-200 transition-colors">
                            <Activity className="h-4 w-4" />
                        </div>
                    </CardHeader>
                    <CardContent className="p-4 pt-0">
                        <div className="text-xl font-black text-[#0F172A]">{engagement?.summary?.dau || 0}</div>
                        <p className="text-[10px] text-muted-foreground font-medium mt-1">Active users (24h)</p>
                    </CardContent>
                </Card>
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
                <Card className="col-span-4 shadow-sm border-gray-100 overflow-hidden">
                    <CardHeader className="p-4 flex flex-row items-center justify-between">
                        <div>
                            <CardTitle className="text-base font-bold text-[#0F172A]">Revenue Analytics</CardTitle>
                            <p className="text-[10px] text-muted-foreground font-medium">Visualization of earnings over time</p>
                        </div>
                        <Select value={revenueTimeframe} onValueChange={setRevenueTimeframe}>
                            <SelectTrigger className="h-8 w-[110px] text-xs font-semibold bg-gray-50 border-gray-200">
                                <SelectValue placeholder="Timeframe" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="7">Last 7 Days</SelectItem>
                                <SelectItem value="30">Last 30 Days</SelectItem>
                                <SelectItem value="90">Last 90 Days</SelectItem>
                            </SelectContent>
                        </Select>
                    </CardHeader>
                    <CardContent className="p-4 pt-0">
                        <div className="h-[300px] w-full mt-4 relative">
                            {revenueData.length > 0 ? (
                                <ResponsiveContainer width="100%" height="100%">
                                    <AreaChart data={revenueData}>
                                        <defs>
                                            <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                                                <stop offset="5%" stopColor="#2D2B5A" stopOpacity={0.1} />
                                                <stop offset="95%" stopColor="#2D2B5A" stopOpacity={0} />
                                            </linearGradient>
                                        </defs>
                                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                                        <XAxis
                                            dataKey="displayDate"
                                            tick={{ fontSize: 10, fontWeight: 500, fill: '#64748B' }}
                                            tickLine={false}
                                            axisLine={false}
                                            dy={10}
                                        />
                                        <YAxis
                                            tick={{ fontSize: 10, fontWeight: 500, fill: '#64748B' }}
                                            tickLine={false}
                                            axisLine={false}
                                            tickFormatter={(value) => `₹${value}`}
                                        />
                                        <Tooltip
                                            contentStyle={{
                                                borderRadius: '8px',
                                                border: '1px solid #E2E8F0',
                                                boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
                                                fontSize: '12px'
                                            }}
                                            formatter={(value: any) => [`₹${value.toLocaleString()}`, 'Revenue']}
                                            labelStyle={{ fontWeight: 'bold', marginBottom: '4px' }}
                                        />
                                        <Area
                                            type="monotone"
                                            dataKey="revenue"
                                            stroke="#2D2B5A"
                                            strokeWidth={3}
                                            fillOpacity={1}
                                            fill="url(#colorRevenue)"
                                            animationDuration={1500}
                                        />
                                    </AreaChart>
                                </ResponsiveContainer>
                            ) : (
                                <div className="h-full flex flex-col items-center justify-center text-muted-foreground bg-gray-50/50 rounded-xl border-2 border-dashed border-gray-100">
                                    <Activity className="h-8 w-8 mb-2 opacity-20" />
                                    <p className="text-xs font-semibold">No revenue data available</p>
                                </div>
                            )}
                        </div>
                    </CardContent>
                </Card>

                <Card className="col-span-3 shadow-sm border-gray-100">
                    <CardHeader className="p-4">
                        <CardTitle className="text-base font-bold text-[#0F172A]">Recent Activity</CardTitle>
                        <p className="text-[10px] text-muted-foreground font-medium">Latest registrations and sales</p>
                    </CardHeader>
                    <CardContent className="p-4 pt-0">
                        <div className="space-y-4">
                            {recentActivity.length === 0 ? (
                                <div className="text-center py-12">
                                    <Activity className="h-8 w-8 mx-auto text-gray-200 mb-2" />
                                    <p className="text-xs text-muted-foreground font-medium">No recent activity found</p>
                                </div>
                            ) : (
                                recentActivity.map((activity: any) => (
                                    <div key={activity.id} className="flex items-center justify-between border-b border-gray-50 pb-3 last:border-0 last:pb-0 hover:bg-gray-50/50 p-1 rounded-lg transition-colors group">
                                        <div className="flex items-center gap-3">
                                            <div className={`h-9 w-9 rounded-xl flex items-center justify-center shadow-sm ${activity.type === 'SALE' ? 'bg-green-100 text-green-600' : 'bg-blue-100 text-blue-600'
                                                }`}>
                                                {activity.type === 'SALE' ? <DollarSign className="h-5 w-5" /> : <Users className="h-5 w-5" />}
                                            </div>
                                            <div>
                                                <p className="text-sm font-bold text-gray-900 line-clamp-1">{activity.message}</p>
                                                <p className="text-[10px] text-muted-foreground font-semibold uppercase">{new Date(activity.date).toLocaleDateString()} • {new Date(activity.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                                            </div>
                                        </div>
                                        {activity.amount && (
                                            <span className="text-sm font-black text-emerald-600">+₹{activity.amount.toLocaleString()}</span>
                                        )}
                                    </div>
                                ))
                            )}
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}