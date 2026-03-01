"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, Target, Briefcase, Globe, DollarSign, Book, MapPin } from "lucide-react";
import { useEffect, useState } from "react";
import adminService from "@/services/admin.service";
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';

const COLORS = ['#2B59FF', '#00D084', '#FF2E63', '#8B5CF6', '#EC4899', '#F59E0B', '#10B981', '#6366F1'];

interface DemographicsData {
    totalUsers?: number;
    careerGoals: Array<{ name: string; value: number }>;
    targetExams: Array<{ name: string; value: number }>;
    classes: Array<{ name: string; value: number }>;
    mediums: Array<{ name: string; value: number }>;
    locations: Array<{ name: string; value: number }>;
    budgetRanges: Array<{ name: string; value: number }>;
    leadDestinations: Array<{ name: string; value: number }>;
}

export default function UserDemographicsPage() {
    const [data, setData] = useState<DemographicsData | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const demographics = await adminService.getUserDemographics();
                console.log("Demographics Data:", demographics);
                setData(demographics);
            } catch (error) {
                console.error("Failed to fetch demographics", error);
            } finally {
                setIsLoading(false);
            }
        };
        fetchData();
    }, []);

    if (isLoading) {
        return (
            <div className="flex flex-col justify-center items-center h-96 gap-4">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
                <p className="text-muted-foreground font-medium">Synthesizing global demographics...</p>
            </div>
        );
    }

    if (!data) {
        return <div className="flex justify-center items-center h-96">No data available</div>;
    }

    const ChartCard = ({ title, icon: Icon, children, fullWidth = false, color = "blue" }: any) => {
        const colorClasses: Record<string, string> = {
            blue: "text-blue-600 bg-blue-50",
            green: "text-emerald-600 bg-emerald-50",
            pink: "text-rose-600 bg-rose-50",
            purple: "text-purple-600 bg-purple-50",
            orange: "text-orange-600 bg-orange-50"
        };

        return (
            <Card className={`shadow-sm border-gray-100 overflow-hidden ${fullWidth ? 'col-span-full' : ''}`}>
                <CardHeader className="pb-2 border-b border-gray-50 bg-gray-50/30">
                    <div className="flex items-center gap-2">
                        <div className={`p-2 rounded-lg ${colorClasses[color] || colorClasses.blue}`}>
                            <Icon className="h-4 w-4" />
                        </div>
                        <CardTitle className="text-base font-black text-[#0F172A] tracking-tight">{title}</CardTitle>
                    </div>
                </CardHeader>
                <CardContent className="p-4 pt-4">
                    {children}
                </CardContent>
            </Card>
        );
    };

    return (
        <div className="space-y-8 p-1">
            <div className="flex flex-col gap-1">
                <div className="flex items-center gap-2 mb-1">
                    <div className="h-1 bg-accent w-8 rounded-full" />
                    <span className="text-[10px] font-bold text-primary uppercase tracking-widest text-muted-foreground">Demographic Engine</span>
                </div>
                <h1 className="text-3xl font-black text-[#0F172A] tracking-tight">User <span className="text-accent">Insights.</span></h1>
                <p className="text-muted-foreground text-sm font-medium">Multi-dimensional analysis of user base distribution and preferences.</p>
            </div>

            {/* Summary Stats */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
                <Card className="shadow-sm border-none bg-blue-50/50">
                    <CardHeader className="pb-2 p-4">
                        <div className="flex items-center justify-between">
                            <CardTitle className="text-[10px] font-bold uppercase tracking-widest text-blue-600/80">Total Users</CardTitle>
                            <Users className="h-4 w-4 text-blue-600" />
                        </div>
                    </CardHeader>
                    <CardContent className="p-4 pt-0">
                        <div className="text-2xl font-black text-[#0F172A]">{data?.totalUsers || 0}</div>
                        <p className="text-[10px] text-muted-foreground font-medium mt-1">Active students</p>
                    </CardContent>
                </Card>
                <Card className="shadow-sm border-none bg-blue-50/50">
                    <CardHeader className="pb-2 p-4">
                        <div className="flex items-center justify-between">
                            <CardTitle className="text-[10px] font-bold uppercase tracking-widest text-blue-600/80">Career Paths</CardTitle>
                            <Briefcase className="h-4 w-4 text-blue-600" />
                        </div>
                    </CardHeader>
                    <CardContent className="p-4 pt-0">
                        <div className="text-2xl font-black text-[#0F172A]">{(data?.careerGoals || []).length}</div>
                        <p className="text-[10px] text-muted-foreground font-medium mt-1">Unique objectives</p>
                    </CardContent>
                </Card>
                <Card className="shadow-sm border-none bg-emerald-50/50">
                    <CardHeader className="pb-2 p-4">
                        <div className="flex items-center justify-between">
                            <CardTitle className="text-[10px] font-bold uppercase tracking-widest text-emerald-600/80">Target Exams</CardTitle>
                            <Target className="h-4 w-4 text-emerald-600" />
                        </div>
                    </CardHeader>
                    <CardContent className="p-4 pt-0">
                        <div className="text-2xl font-black text-[#0F172A]">{(data?.targetExams || []).length}</div>
                        <p className="text-[10px] text-muted-foreground font-medium mt-1">Academic tracks</p>
                    </CardContent>
                </Card>
                <Card className="shadow-sm border-none bg-purple-50/50">
                    <CardHeader className="pb-2 p-4">
                        <div className="flex items-center justify-between">
                            <CardTitle className="text-[10px] font-bold uppercase tracking-widest text-purple-600/80">Active Leads</CardTitle>
                            <Globe className="h-4 w-4 text-purple-600" />
                        </div>
                    </CardHeader>
                    <CardContent className="p-4 pt-0">
                        <div className="text-2xl font-black text-[#0F172A]">{(data?.leadDestinations || []).length}</div>
                        <p className="text-[10px] text-muted-foreground font-medium mt-1">Global interests</p>
                    </CardContent>
                </Card>
                <Card className="shadow-sm border-none bg-orange-50/50">
                    <CardHeader className="pb-2 p-4">
                        <div className="flex items-center justify-between">
                            <CardTitle className="text-[10px] font-bold uppercase tracking-widest text-orange-600/80">Budget Power</CardTitle>
                            <DollarSign className="h-4 w-4 text-orange-600" />
                        </div>
                    </CardHeader>
                    <CardContent className="p-4 pt-0">
                        <div className="text-2xl font-black text-[#0F172A]">{(data?.budgetRanges || []).length}</div>
                        <p className="text-[10px] text-muted-foreground font-medium mt-1">Pricing tiers</p>
                    </CardContent>
                </Card>
            </div>

            {/* Charts Grid */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {/* Career Goals */}
                <ChartCard title="Career Goals" icon={Briefcase} color="blue">
                    <div className="h-[250px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={(data?.careerGoals || []).slice(0, 8)}
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={60}
                                    outerRadius={80}
                                    paddingAngle={5}
                                    dataKey="value"
                                >
                                    {(data?.careerGoals || []).map((_, index) => (
                                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                    ))}
                                </Pie>
                                <Tooltip />
                                <Legend verticalAlign="bottom" height={36} wrapperStyle={{ fontSize: '10px', fontWeight: 'bold' }} />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                </ChartCard>

                {/* Target Exams */}
                <ChartCard title="Target Exams" icon={Target} color="green">
                    <div className="h-[250px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={(data?.targetExams || []).slice(0, 8)}
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={60}
                                    outerRadius={80}
                                    paddingAngle={5}
                                    dataKey="value"
                                >
                                    {(data?.targetExams || []).map((_, index) => (
                                        <Cell key={`cell-${index}`} fill={COLORS[(index + 2) % COLORS.length]} />
                                    ))}
                                </Pie>
                                <Tooltip />
                                <Legend verticalAlign="bottom" height={36} wrapperStyle={{ fontSize: '10px', fontWeight: 'bold' }} />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                </ChartCard>

                {/* Medium Distribution */}
                <ChartCard title="Learning Medium" icon={Book} color="orange">
                    <div className="h-[250px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={data?.mediums || []}
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={60}
                                    outerRadius={80}
                                    paddingAngle={5}
                                    dataKey="value"
                                >
                                    {(data?.mediums || []).map((_, index) => (
                                        <Cell key={`cell-${index}`} fill={COLORS[(index + 4) % COLORS.length]} />
                                    ))}
                                </Pie>
                                <Tooltip />
                                <Legend verticalAlign="bottom" height={36} wrapperStyle={{ fontSize: '10px', fontWeight: 'bold' }} />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                </ChartCard>
            </div>

            {/* Full Width Charts */}
            <div className="grid gap-4 lg:grid-cols-2">
                {/* Location Distribution */}
                <ChartCard title="User Source Locations (Self-Reported)" icon={MapPin} color="blue">
                    <div className="h-[300px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={(data?.locations || []).slice(0, 10)}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                                <XAxis dataKey="name" tick={{ fontSize: 10, fontWeight: 'bold' }} />
                                <YAxis tick={{ fontSize: 10, fontWeight: 'bold' }} />
                                <Tooltip
                                    cursor={{ fill: '#F1F5F9' }}
                                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                                />
                                <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                                    {(data?.locations || []).slice(0, 10).map((_, index) => (
                                        <Cell key={`cell-${index}`} fill={index === 0 ? '#2B59FF' : COLORS[index % COLORS.length]} />
                                    ))}
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </ChartCard>

                {/* Global Intent Distribution */}
                <ChartCard title="Study Abroad: Destination Interests" icon={Globe} color="purple">
                    <div className="h-[300px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={(data?.leadDestinations || []).slice(0, 10)}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                                <XAxis dataKey="name" tick={{ fontSize: 10, fontWeight: 'bold' }} />
                                <YAxis tick={{ fontSize: 10, fontWeight: 'bold' }} />
                                <Tooltip
                                    cursor={{ fill: '#F8FAFC' }}
                                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                                />
                                <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                                    {(data?.leadDestinations || []).slice(0, 10).map((_, index) => (
                                        <Cell key={`cell-${index}`} fill={COLORS[(index + 3) % COLORS.length]} />
                                    ))}
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </ChartCard>
            </div>

            {/* Budget Distribution */}
            <ChartCard title="User Budget Capacity" icon={DollarSign} color="pink" fullWidth>
                <div className="h-[250px]">
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={data?.budgetRanges || []}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                            <XAxis dataKey="name" tick={{ fontSize: 10, fontWeight: 'bold' }} />
                            <YAxis tick={{ fontSize: 10, fontWeight: 'bold' }} />
                            <Tooltip cursor={{ fill: '#FFF1F2' }} />
                            <Bar dataKey="value" fill="#FF2E63" radius={[6, 6, 0, 0]} barSize={60} />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </ChartCard>
            {/* Detailed Lists */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {/* Career Goals List */}
                <Card className="shadow-sm border-gray-100 bg-white">
                    <CardHeader className="pb-2 border-b border-gray-50">
                        <CardTitle className="text-sm font-black text-[#0F172A] tracking-tight">Top Career Paths</CardTitle>
                    </CardHeader>
                    <CardContent className="p-4 space-y-3">
                        {(data?.careerGoals || []).slice(0, 5).map((item, idx) => (
                            <div key={item.name} className="flex justify-between items-center group">
                                <div className="flex items-center gap-2">
                                    <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: COLORS[idx % COLORS.length] }} />
                                    <span className="text-xs font-semibold text-gray-600 group-hover:text-primary transition-colors">{item.name}</span>
                                </div>
                                <span className="text-xs font-black text-primary">{item.value}</span>
                            </div>
                        ))}
                    </CardContent>
                </Card>

                {/* Target Exams List */}
                <Card className="shadow-sm border-gray-100 bg-white">
                    <CardHeader className="pb-2 border-b border-gray-50">
                        <CardTitle className="text-sm font-black text-[#0F172A] tracking-tight">Popular Exams</CardTitle>
                    </CardHeader>
                    <CardContent className="p-4 space-y-3">
                        {(data?.targetExams || []).slice(0, 5).map((item, idx) => (
                            <div key={item.name} className="flex justify-between items-center group">
                                <div className="flex items-center gap-2">
                                    <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: COLORS[(idx + 2) % COLORS.length] }} />
                                    <span className="text-xs font-semibold text-gray-600 group-hover:text-primary transition-colors">{item.name}</span>
                                </div>
                                <span className="text-xs font-black text-emerald-600">{item.value}</span>
                            </div>
                        ))}
                    </CardContent>
                </Card>

                {/* Lead Destinations List */}
                <Card className="shadow-sm border-gray-100 bg-white">
                    <CardHeader className="pb-2 border-b border-gray-50">
                        <CardTitle className="text-sm font-black text-[#0F172A] tracking-tight">Top Destinations</CardTitle>
                    </CardHeader>
                    <CardContent className="p-4 space-y-3">
                        {(data?.leadDestinations || []).slice(0, 5).map((item, idx) => (
                            <div key={item.name} className="flex justify-between items-center group">
                                <div className="flex items-center gap-2">
                                    <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: COLORS[(idx + 3) % COLORS.length] }} />
                                    <span className="text-xs font-semibold text-gray-600 group-hover:text-primary transition-colors">{item.name}</span>
                                </div>
                                <span className="text-xs font-black text-purple-600">{item.value}</span>
                            </div>
                        ))}
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
