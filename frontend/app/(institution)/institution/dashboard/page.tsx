"use client";

import { useSession } from "next-auth/react";
import { useEffect, useState } from "react";
import { 
    LayoutDashboard, 
    BookOpen, 
    Users, 
    TrendingUp,
    Clock,
    ArrowUpRight,
    PlusCircle,
    ArrowRight,
    Search,
    Filter,
    MoreHorizontal,
    Sparkles
} from "lucide-react";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { motion } from "framer-motion";
import { fadeInUp, scaleIn } from "@/lib/animations";

export default function InstitutionDashboard() {
    const { data: session } = useSession();
    const [stats, setStats] = useState<any>({
        totalCourses: 0,
        totalLeads: 0,
        newLeadsToday: 0,
        recentLeads: []
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchStats = async () => {
            const accessToken = (session as any)?.user?.accessToken || (session as any)?.accessToken;
            if (!accessToken) {
                setLoading(false);
                return;
            }
            
            try {
                const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/institution/stats`, {
                    headers: {
                        Authorization: `Bearer ${accessToken}`
                    }
                });
                if (res.ok) {
                    const data = await res.json();
                    setStats(data);
                }
            } catch (error) {
                console.error("Failed to fetch stats", error);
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
            <div className="space-y-8 animate-pulse">
                <div className="h-10 w-64 bg-slate-200 rounded-lg"></div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-slate-900 leading-normal">
                    {[1, 2, 3].map(i => (
                        <div key={i} className="h-40 bg-white border border-slate-100 rounded-[2rem]"></div>
                    ))}
                </div>
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    <div className="lg:col-span-2 h-80 bg-white border border-slate-100 rounded-[2rem]"></div>
                    <div className="h-80 bg-white border border-slate-100 rounded-[2rem]"></div>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-8 font-sans selection:bg-primary/10">
            {/* Header Section */}
            <motion.div 
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex flex-col md:flex-row md:items-center justify-between gap-4"
            >
                <div>
                    <h1 className="text-xl font-heading font-black text-slate-900 tracking-tight leading-none">Institution Dashboard</h1>
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1.5">Welcome, Administrator {session?.user?.name || "Institution Head"}</p>
                </div>
                <div className="flex items-center gap-2">
                    <Button variant="outline" className="rounded-xl border-slate-200 text-slate-500 gap-2 h-9 px-3 text-[10px] font-black uppercase tracking-widest bg-white/50">
                        <Filter size={14} /> Filter
                    </Button>
                    <Button className="bg-primary hover:bg-primary-hover text-white rounded-xl gap-2 h-9 px-4 shadow-lg shadow-primary/10 text-[10px] font-black uppercase tracking-widest">
                        <PlusCircle size={14} /> Add New
                    </Button>
                </div>
            </motion.div>

            {/* Stats Overview */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {[
                    { label: "Total Courses", value: stats.totalCourses, icon: BookOpen, color: "text-primary", bg: "bg-primary/5", trend: "Active Programs", trendColor: "text-primary" },
                    { label: "Total Enquiries", value: stats.totalLeads, icon: Users, color: "text-accent", bg: "bg-accent/5", trend: "+12% this month", trendColor: "text-accent" },
                    { label: "New Enquiries Today", value: stats.newLeadsToday, icon: TrendingUp, color: "text-blue-500", bg: "bg-blue-500/5", trend: "High intent leads", trendColor: "text-blue-500" }
                ].map((stat, i) => (
                    <motion.div 
                        key={i}
                        variants={fadeInUp}
                        initial="initial"
                        animate="animate"
                        transition={{ delay: i * 0.1 }}
                    >
                        <Card className="border border-slate-200/60 shadow-[0_8px_16px_-6px_rgba(0,0,0,0.05)] bg-white/80 backdrop-blur-xl rounded-[2rem] overflow-hidden group hover:border-primary/20 transition-all duration-300">
                            <CardContent className="p-6">
                                <div className="flex items-center justify-between mb-3">
                                    <div className={`p-2.5 rounded-xl ${stat.bg} ${stat.color} group-hover:scale-110 transition-transform duration-500`}>
                                        <stat.icon size={18} />
                                    </div>
                                    <Badge variant="secondary" className="bg-slate-50 text-slate-400 text-[8px] font-black uppercase tracking-widest border-none px-2 py-0.5">Live</Badge>
                                </div>
                                <div className="space-y-0.5">
                                    <h3 className="text-[9px] font-black text-slate-400 uppercase tracking-[0.2em]">{stat.label}</h3>
                                    <div className="text-2xl font-heading font-black text-slate-900">{stat.value}</div>
                                </div>
                                <div className={`mt-3 pt-3 border-t border-slate-50 flex items-center gap-1 text-[9px] font-black ${stat.trendColor} uppercase tracking-wider`}>
                                    <ArrowUpRight size={10} />
                                    {stat.trend}
                                </div>
                            </CardContent>
                        </Card>
                    </motion.div>
                ))}
            </div>

            {/* Main Content Area */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Recent Leads / Activity */}
                <Card className="lg:col-span-2 border border-slate-200/60 shadow-[0_20px_40px_-12px_rgba(0,0,0,0.05)] bg-white/80 backdrop-blur-xl rounded-[2.5rem] overflow-hidden">
                    <CardHeader className="flex flex-row items-center justify-between px-8 pt-8 pb-4">
                        <div>
                            <CardTitle className="text-lg font-heading font-black text-slate-900 tracking-tight">Recent Enquiries</CardTitle>
                            <CardDescription className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Live monitoring of student interactions and registrations.</CardDescription>
                        </div>
                        <Button variant="ghost" size="icon" className="rounded-full hover:bg-slate-50 h-8 w-8">
                            <MoreHorizontal size={18} className="text-slate-300" />
                        </Button>
                    </CardHeader>
                    <CardContent className="px-8 pb-8">
                        <div className="space-y-3 mt-2">
                            {stats.recentLeads?.length > 0 ? (
                                stats.recentLeads.map((lead: any, i: number) => (
                                    <div key={lead.id} className="flex items-center justify-between p-3.5 rounded-2xl bg-slate-50/50 border border-slate-100/50 hover:border-primary/20 hover:bg-white transition-all group cursor-default">
                                        <div className="flex items-center gap-4">
                                            <div className="h-9 w-9 rounded-xl bg-primary/5 flex items-center justify-center text-primary font-black text-xs border border-primary/5">
                                                {lead.name?.charAt(0) || 'S'}
                                            </div>
                                            <div className="space-y-0.5">
                                                <div className="font-bold text-slate-900 text-sm group-hover:text-primary transition-colors">{lead.name}</div>
                                                <div className="text-[10px] text-slate-400 font-black uppercase tracking-widest">{lead.course?.title} • {new Date(lead.createdAt).toLocaleDateString()}</div>
                                            </div>
                                        </div>
                                        <Link href="/institution/leads">
                                            <Button variant="ghost" size="sm" className="text-[10px] font-black uppercase tracking-widest text-primary group-hover:bg-primary/5 rounded-lg gap-2 h-8">
                                                View Details <ArrowRight size={12} />
                                            </Button>
                                        </Link>
                                    </div>
                                ))
                            ) : (
                                <div className="py-12 text-center">
                                    <p className="text-[10px] font-black text-slate-300 uppercase tracking-widest">No recent enquiries found</p>
                                </div>
                            )}
                        </div>
                        <Button variant="outline" className="w-full mt-6 rounded-xl border-slate-200 text-slate-400 font-black text-[10px] uppercase tracking-[0.2em] h-10 hover:bg-slate-50 hover:text-slate-600 transition-all">
                            Refresh Stats
                        </Button>
                    </CardContent>
                </Card>

                {/* Growth Tips / Promotion */}
                <div className="space-y-6">
                    <Card className="border border-slate-200/60 shadow-[0_20px_40px_-12px_rgba(70,53,177,0.15)] bg-primary text-white rounded-[2.5rem] overflow-hidden relative group">
                        <div className="absolute top-0 right-0 p-8 opacity-10 transform translate-x-4 -translate-y-4 group-hover:rotate-12 transition-transform duration-1000">
                            <TrendingUp size={120} />
                        </div>
                        <CardContent className="p-8 relative z-10 space-y-6">
                            <div className="h-10 w-10 bg-white/20 rounded-xl flex items-center justify-center backdrop-blur-md border border-white/10 shadow-inner">
                                <Sparkles size={20} className="text-accent" />
                            </div>
                            <div className="space-y-1.5">
                                <h3 className="text-lg font-heading font-black tracking-tight leading-snug">Grow Your Reach</h3>
                                <p className="text-white/70 text-[11px] font-bold leading-relaxed uppercase tracking-widest">
                                    Amplify your institutional presence and course visibility across the platform.
                                </p>
                            </div>
                            <Button className="w-full bg-white text-primary hover:bg-slate-50 rounded-xl font-black text-[10px] uppercase tracking-[0.2em] h-10 transition-all active:scale-95 shadow-lg shadow-black/5">
                                Promote Courses
                            </Button>
                        </CardContent>
                    </Card>

                    <Card className="border border-slate-200/60 shadow-[0_8px_16px_-6px_rgba(0,0,0,0.05)] bg-white/80 backdrop-blur-xl rounded-[2.5rem]">
                        <CardContent className="p-8 text-center space-y-3">
                            <div className="text-[9px] font-black text-slate-300 uppercase tracking-[0.3em]">Institutional Support</div>
                            <div className="text-slate-900 font-black text-sm tracking-tight">In need of Expert Guidance?</div>
                            <Button variant="secondary" className="w-full rounded-xl bg-slate-50 text-slate-400 font-black text-[9px] uppercase tracking-widest h-9 hover:bg-slate-100 hover:text-slate-600 transition-all">
                                Contact Support
                            </Button>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
}
