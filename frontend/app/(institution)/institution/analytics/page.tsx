"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { 
    BarChart, 
    Bar, 
    XAxis, 
    YAxis, 
    CartesianGrid, 
    Tooltip, 
    ResponsiveContainer, 
    AreaChart, 
    Area,
    PieChart,
    Pie,
    Cell
} from "recharts";
import { 
    TrendingUp, 
    Users, 
    BookOpen, 
    CreditCard, 
    ArrowUpRight, 
    ArrowDownRight,
    Calendar,
    Filter,
    Download
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { motion } from "framer-motion";
import { fadeInUp, scaleIn, staggerContainer } from "@/lib/animations";
import institutionService from "@/services/institution.service";
import { toast } from "sonner";

// Removal of global empty arrays as we'll use local state from fetched stats


const COLORS = ["#4f46e5", "#8b5cf6", "#ec4899", "#f43f5e"];

export default function InstitutionAnalytics() {
    const { data: session } = useSession();
    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState<any>({
        totalCourses: 0,
        totalLeads: 0,
        newLeadsToday: 0,
        totalRevenue: 0,
        enrollmentTrend: [],
        categoryDistribution: []
    });

    useEffect(() => {
        const fetchStats = async () => {
            const accessToken = (session as any)?.user?.accessToken || (session as any)?.accessToken;
            if (!accessToken) {
                setLoading(false);
                return;
            }
            
            try {
                const data = await institutionService.getStats(accessToken);
                setStats(data);
            } catch (error) {
                console.error("Failed to fetch analytics stats", error);
                toast.error("Failed to load real-time statistics");
            } finally {
                setLoading(false);
            }
        };

        if (session) {
            fetchStats();
        } else {
            setLoading(false);
        }
    }, [session]);

    if (loading) {
        return (
            <div className="space-y-8 animate-pulse p-4 md:p-0">
                <div className="h-10 w-64 bg-slate-200 rounded-lg"></div>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                    {[1, 2, 3, 4].map(i => (
                        <div key={i} className="h-32 bg-white border border-slate-100 rounded-[2rem]"></div>
                    ))}
                </div>
                <div className="h-[400px] bg-white border border-slate-100 rounded-[2rem]"></div>
            </div>
        );
    }

    return (
        <div className="space-y-8 font-sans selection:bg-primary/10">
            {/* Header */}
            <motion.div 
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex flex-col md:flex-row md:items-center justify-between gap-6"
            >
                <div>
                    <h1 className="text-xl font-heading font-black text-slate-900 tracking-tight leading-none">Growth Analytics</h1>
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1.5">Comprehensive performance reporting for your institution.</p>
                </div>
                <div className="flex items-center gap-2">
                    <Button variant="outline" className="rounded-xl border-slate-200 text-slate-500 gap-2 h-9 px-3 text-[10px] font-black uppercase tracking-widest bg-white/50">
                        <Calendar size={14} /> Last 30 Days
                    </Button>
                    <Button className="bg-primary hover:bg-primary-hover text-white rounded-xl gap-2 h-9 px-4 shadow-lg shadow-primary/10 text-[10px] font-black uppercase tracking-widest">
                        <Download size={14} /> Export Report
                    </Button>
                </div>
            </motion.div>

            {/* Top Metrics */}
            <motion.div 
                variants={staggerContainer}
                initial="initial"
                animate="animate"
                className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
            >
                {[
                    { label: "Total Revenue", value: `₹${stats.totalRevenue?.toLocaleString('en-IN')}`, icon: CreditCard, color: "text-primary", bg: "bg-primary/5", trend: "Live", isUp: true },
                    { label: "Total Enquiries", value: stats.totalLeads, icon: Users, color: "text-accent", bg: "bg-accent/5", trend: "Active", isUp: true },
                    { label: "New Today", value: stats.newLeadsToday, icon: TrendingUp, color: "text-blue-500", bg: "bg-blue-500/5", trend: "Today", isUp: true },
                    { label: "Total Courses", value: stats.totalCourses, icon: BookOpen, color: "text-amber-500", bg: "bg-amber-500/5", trend: "Live", isUp: true }
                ].map((stat, i) => (
                    <motion.div key={i} variants={fadeInUp}>
                        <Card className="border border-slate-200/60 shadow-[0_8px_16px_-6px_rgba(0,0,0,0.05)] bg-white/80 backdrop-blur-xl rounded-[2rem] overflow-hidden group">
                            <CardContent className="p-6">
                                <div className="flex items-center justify-between mb-3">
                                    <div className={`p-2.5 rounded-xl ${stat.bg} ${stat.color}`}>
                                        <stat.icon size={18} />
                                    </div>
                                    <div className={`flex items-center gap-1 text-[10px] font-black uppercase ${stat.isUp ? "text-accent" : "text-red-400"}`}>
                                        {stat.isUp ? <ArrowUpRight size={12} /> : <ArrowDownRight size={12} />}
                                        {stat.trend}
                                    </div>
                                </div>
                                <div className="space-y-0.5">
                                    <h3 className="text-[9px] font-black text-slate-400 uppercase tracking-[0.2em]">{stat.label}</h3>
                                    <div className="text-2xl font-heading font-black text-slate-900">{stat.value}</div>
                                </div>
                            </CardContent>
                        </Card>
                    </motion.div>
                ))}
            </motion.div>

            {/* Charts Section */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Revenue & Enrollment Trend */}
                <Card className="lg:col-span-2 border border-slate-200/60 shadow-[0_20px_40px_-12px_rgba(0,0,0,0.05)] bg-white/80 backdrop-blur-xl rounded-[2.5rem] overflow-hidden">
                    <CardHeader className="px-8 pt-8 pb-4">
                        <CardTitle className="text-lg font-heading font-black text-slate-900 tracking-tight">Financial Performance</CardTitle>
                        <CardDescription className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Revenue and enrollment trends over the last 6 months.</CardDescription>
                    </CardHeader>
                    <CardContent className="px-8 pb-8">
                        <div className="h-[300px] w-full mt-4">
                            <ResponsiveContainer width="100%" height="100%">
                                <AreaChart data={stats.enrollmentTrend}>
                                    <defs>
                                        <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.3}/>
                                            <stop offset="95%" stopColor="#4f46e5" stopOpacity={0}/>
                                        </linearGradient>
                                    </defs>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                                    <XAxis 
                                        dataKey="name" 
                                        axisLine={false} 
                                        tickLine={false} 
                                        tick={{fill: '#94a3b8', fontSize: 10, fontWeight: 700}}
                                        dy={10}
                                    />
                                    <YAxis 
                                        axisLine={false} 
                                        tickLine={false} 
                                        tick={{fill: '#94a3b8', fontSize: 10, fontWeight: 700}}
                                        tickFormatter={(value) => `₹${value/1000}k`}
                                    />
                                    <Tooltip 
                                        contentStyle={{ backgroundColor: 'white', borderRadius: '16px', border: 'none', boxShadow: '0 20px 40px -12px rgba(0,0,0,0.1)' }}
                                        itemStyle={{ fontSize: '12px', fontWeight: 'bold' }}
                                    />
                                    <Area type="monotone" dataKey="revenue" stroke="#4f46e5" strokeWidth={3} fillOpacity={1} fill="url(#colorRevenue)" />
                                </AreaChart>
                            </ResponsiveContainer>
                        </div>
                    </CardContent>
                </Card>

                {/* Distribution Chart */}
                <Card className="border border-slate-200/60 shadow-[0_20px_40px_-12px_rgba(0,0,0,0.05)] bg-white/80 backdrop-blur-xl rounded-[2.5rem] overflow-hidden font-sans">
                    <CardHeader className="px-8 pt-8 pb-4">
                        <CardTitle className="text-lg font-heading font-black text-slate-900 tracking-tight">Category Distribution</CardTitle>
                        <CardDescription className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Enrollment distribution by category.</CardDescription>
                    </CardHeader>
                    <CardContent className="px-8 pb-8 flex flex-col items-center">
                        <div className="h-[250px] w-full mt-4">
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={stats.categoryDistribution}
                                        cx="50%"
                                        cy="50%"
                                        innerRadius={60}
                                        outerRadius={80}
                                        paddingAngle={8}
                                        dataKey="value"
                                    >
                                        {stats.categoryDistribution?.map((entry: any, index: number) => (
                                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                        ))}
                                    </Pie>
                                    <Tooltip />
                                </PieChart>
                            </ResponsiveContainer>
                        </div>
                        <div className="grid grid-cols-2 gap-4 w-full mt-6">
                            {stats.categoryDistribution?.map((data: any, i: number) => (
                                <div key={i} className="flex items-center gap-2">
                                    <div className="h-2 w-2 rounded-full" style={{ backgroundColor: COLORS[i] }} />
                                    <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest">{data.name}</span>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Detailed Table Placeholder / Bottom Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <Card className="border border-slate-200/60 shadow-[0_8px_16px_-6px_rgba(0,0,0,0.05)] bg-white/80 backdrop-blur-xl rounded-[2rem] overflow-hidden">
                    <CardHeader className="px-8 pt-8 pb-0">
                        <div className="flex items-center justify-between">
                            <CardTitle className="text-base font-black text-slate-900 uppercase tracking-widest">Top Performing Courses</CardTitle>
                            <Badge variant="outline" className="border-primary/20 text-primary text-[8px] font-black uppercase tracking-widest">Live Views</Badge>
                        </div>
                    </CardHeader>
                    <CardContent className="p-8">
                        <div className="space-y-4">
                            {stats.totalCourses === 0 ? (
                                <div className="text-center py-8">
                                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-relaxed">No course performance data available yet.</p>
                                </div>
                            ) : (
                                <div className="text-center py-8">
                                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-relaxed text-accent">Performance metrics are being aggregated.</p>
                                </div>
                            )}
                        </div>
                    </CardContent>
                </Card>

                <Card className="border border-slate-200/60 shadow-[0_8px_16px_-6px_rgba(0,0,0,0.05)] bg-white/80 backdrop-blur-xl rounded-[2rem] overflow-hidden">
                    <CardHeader className="px-8 pt-8 pb-0">
                        <CardTitle className="text-base font-black text-slate-900 uppercase tracking-widest">Enrollment Heatmap</CardTitle>
                    </CardHeader>
                    <CardContent className="p-8 flex items-center justify-center h-full min-h-[250px]">
                        <div className="text-center space-y-4">
                            <div className="h-16 w-16 bg-primary/5 rounded-3xl mx-auto flex items-center justify-center text-primary/40">
                                <TrendingUp size={32} />
                            </div>
                            <p className="text-slate-400 text-xs font-bold leading-relaxed max-w-[200px] uppercase tracking-widest">User distribution data being synchronized...</p>
                            <Button variant="outline" size="sm" className="rounded-xl border-slate-200 text-slate-400 text-[9px] font-black uppercase tracking-[0.2em] h-8">Refresh Data</Button>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
