"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { BookOpen, TrendingUp, DollarSign, Users } from "lucide-react";
import { useEffect, useState } from "react";
import adminService from "@/services/admin.service";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';

const COLORS = ['#2B59FF', '#00D084', '#FF2E63', '#8B5CF6', '#EC4899', '#F59E0B', '#10B981', '#6366F1'];

interface CourseAnalytics {
    id: string;
    title: string;
    category: string;
    instructor: string;
    price: number;
    published: boolean;
    enrollmentCount: number;
    revenue: number;
    completionRate: number;
    dropoutRate: number;
    averageProgress: number;
    createdAt: string;
}

interface VideoEngagementData {
    topVideos: Array<{
        id: string;
        title: string;
        moduleTitle?: string;
        courseTitle?: string;
        views: number;
        completions: number;
        completionRate: number;
        averageProgress: number;
    }>;
    moduleProgress: Array<{
        id: string;
        title: string;
        courseTitle?: string;
        totalVideos: number;
        totalViews: number;
        averageProgress: number;
        completionCount: number;
    }>;
}

export default function CourseAnalyticsPage() {
    const [courses, setCourses] = useState<CourseAnalytics[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState("");
    const [videoEngagement, setVideoEngagement] = useState<VideoEngagementData | null>(null);

    // Stats
    const [totalCourses, setTotalCourses] = useState(0);
    const [totalEnrollments, setTotalEnrollments] = useState(0);
    const [totalRevenue, setTotalRevenue] = useState(0);
    const [avgRevenuePerCourse, setAvgRevenuePerCourse] = useState(0);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [data, engagement] = await Promise.all([
                    adminService.getCourseAnalytics(),
                    adminService.getCourseVideoEngagement()
                ]);
                setCourses(data);
                setVideoEngagement(engagement);
                calculateStats(data);
            } catch (error) {
                console.error("Failed to fetch course analytics", error);
            } finally {
                setIsLoading(false);
            }
        };
        fetchData();
    }, []);

    const calculateStats = (data: CourseAnalytics[]) => {
        setTotalCourses(data.length);
        const totalEnroll = data.reduce((sum, c) => sum + c.enrollmentCount, 0);
        setTotalEnrollments(totalEnroll);
        
        const totalRev = data.reduce((sum, c) => sum + c.revenue, 0);
        setTotalRevenue(totalRev);
        
        const avgRev = data.length > 0 ? totalRev / data.length : 0;
        setAvgRevenuePerCourse(avgRev);
    };

    const filteredCourses = courses.filter(course =>
        course.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        course.category?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        course.instructor.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const topCoursesByEnrollment = [...courses].sort((a, b) => b.enrollmentCount - a.enrollmentCount).slice(0, 5);
    const topCoursesByRevenue = [...courses].sort((a, b) => b.revenue - a.revenue).slice(0, 5);
    const topCoursesByCompletion = [...courses].sort((a, b) => b.completionRate - a.completionRate).slice(0, 5);
    const categoryDistribution: Record<string, number> = {};

    courses.forEach(course => {
        if (course.category) {
            categoryDistribution[course.category] = (categoryDistribution[course.category] || 0) + 1;
        }
    });

    const categoryData = Object.entries(categoryDistribution).map(([name, value]) => ({ name, value }));

    if (isLoading) {
        return <div className="flex justify-center items-center h-96">Loading course analytics...</div>;
    }

    return (
        <div className="space-y-8">
            <div>
                <h1 className="text-3xl font-bold text-[#0F172A]">Course Analytics & Performance</h1>
                <p className="text-muted-foreground mt-2">Track course performance, enrollments, and revenue metrics.</p>
            </div>

            {/* KPI Cards */}
            <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-4">
                <Card className="shadow-sm border-gray-100">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-1.5 p-4">
                        <CardTitle className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Total Courses</CardTitle>
                        <BookOpen className="h-4 w-4 text-purple-600" />
                    </CardHeader>
                    <CardContent className="p-4 pt-0">
                        <div className="text-xl font-black text-[#0F172A]">{totalCourses}</div>
                        <p className="text-[10px] text-muted-foreground font-medium mt-1">Published & Active</p>
                    </CardContent>
                </Card>
                <Card className="shadow-sm border-gray-100">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-1.5 p-4">
                        <CardTitle className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Total Enrollments</CardTitle>
                        <Users className="h-4 w-4 text-blue-600" />
                    </CardHeader>
                    <CardContent className="p-4 pt-0">
                        <div className="text-xl font-black text-[#0F172A]">{totalEnrollments}</div>
                        <p className="text-[10px] text-muted-foreground font-medium mt-1">Student enrollments</p>
                    </CardContent>
                </Card>
                <Card className="shadow-sm border-gray-100">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-1.5 p-4">
                        <CardTitle className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Total Revenue</CardTitle>
                        <DollarSign className="h-4 w-4 text-green-600" />
                    </CardHeader>
                    <CardContent className="p-4 pt-0">
                        <div className="text-xl font-black text-[#0F172A]">₹{totalRevenue.toLocaleString()}</div>
                        <p className="text-[10px] text-muted-foreground font-medium mt-1">From courses</p>
                    </CardContent>
                </Card>
                <Card className="shadow-sm border-gray-100">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-1.5 p-4">
                        <CardTitle className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Avg. Revenue</CardTitle>
                        <TrendingUp className="h-4 w-4 text-orange-600" />
                    </CardHeader>
                    <CardContent className="p-4 pt-0">
                        <div className="text-xl font-black text-[#0F172A]">₹{avgRevenuePerCourse.toLocaleString()}</div>
                        <p className="text-[10px] text-muted-foreground font-medium mt-1">Per course</p>
                    </CardContent>
                </Card>
            </div>

            {/* Charts */}
            <div className="grid gap-4 md:grid-cols-2">
                {/* Top Courses by Enrollment */}
                <Card className="shadow-sm border-gray-100">
                    <CardHeader className="pb-2">
                        <CardTitle className="text-base font-bold text-[#0F172A]">Top Courses by Enrollments</CardTitle>
                    </CardHeader>
                    <CardContent className="p-4 pt-2">
                        <div className="h-[300px]">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={topCoursesByEnrollment}>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                                    <XAxis dataKey="title" tick={{ fontSize: 10 }} width={80} />
                                    <YAxis tick={{ fontSize: 10 }} />
                                    <Tooltip formatter={(value) => value} />
                                    <Bar dataKey="enrollmentCount" fill="#2B59FF" radius={[4, 4, 0, 0]} />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </CardContent>
                </Card>

                {/* Top Courses by Revenue */}
                <Card className="shadow-sm border-gray-100">
                    <CardHeader className="pb-2">
                        <CardTitle className="text-base font-bold text-[#0F172A]">Top Courses by Revenue</CardTitle>
                    </CardHeader>
                    <CardContent className="p-4 pt-2">
                        <div className="h-[300px]">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={topCoursesByRevenue}>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                                    <XAxis dataKey="title" tick={{ fontSize: 10 }} width={80} />
                                    <YAxis tick={{ fontSize: 10 }} />
                                    <Tooltip formatter={(value) => `₹${value}`} />
                                    <Bar dataKey="revenue" fill="#00D084" radius={[4, 4, 0, 0]} />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Completion & Dropout */}
            <div className="grid gap-4 md:grid-cols-2">
                <Card className="shadow-sm border-gray-100">
                    <CardHeader className="pb-2">
                        <CardTitle className="text-base font-bold text-[#0F172A]">Top Courses by Completion</CardTitle>
                    </CardHeader>
                    <CardContent className="p-4 pt-2">
                        <div className="h-[300px]">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={topCoursesByCompletion}>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                                    <XAxis dataKey="title" tick={{ fontSize: 10 }} width={80} />
                                    <YAxis tick={{ fontSize: 10 }} />
                                    <Tooltip formatter={(value) => `${value}%`} />
                                    <Bar dataKey="completionRate" fill="#8B5CF6" radius={[4, 4, 0, 0]} />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </CardContent>
                </Card>

                <Card className="shadow-sm border-gray-100">
                    <CardHeader className="pb-2">
                        <CardTitle className="text-base font-bold text-[#0F172A]">Dropout Rate by Course</CardTitle>
                    </CardHeader>
                    <CardContent className="p-4 pt-2">
                        <div className="h-[300px]">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={courses.slice(0, 6)}>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                                    <XAxis dataKey="title" tick={{ fontSize: 10 }} width={80} />
                                    <YAxis tick={{ fontSize: 10 }} />
                                    <Tooltip formatter={(value) => `${value}%`} />
                                    <Bar dataKey="dropoutRate" fill="#FF2E63" radius={[4, 4, 0, 0]} />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Category Distribution */}
            {categoryData.length > 0 && (
                <Card className="shadow-sm border-gray-100">
                    <CardHeader className="pb-2">
                        <CardTitle className="text-base font-bold text-[#0F172A]">Course Distribution by Category</CardTitle>
                    </CardHeader>
                    <CardContent className="p-4 pt-2">
                        <div className="h-[300px]">
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={categoryData}
                                        cx="50%"
                                        cy="50%"
                                        labelLine={false}
                                        label={({ name, value }) => `${name}: ${value}`}
                                        outerRadius={100}
                                        fill="#8884d8"
                                        dataKey="value"
                                    >
                                        {categoryData.map((_, index) => (
                                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                        ))}
                                    </Pie>
                                    <Tooltip formatter={(value) => value} />
                                    <Legend />
                                </PieChart>
                            </ResponsiveContainer>
                        </div>
                    </CardContent>
                </Card>
            )}

            {/* Video Engagement */}
            {videoEngagement && (
                <div className="grid gap-4 md:grid-cols-2">
                    <Card className="shadow-sm border-gray-100">
                        <CardHeader className="pb-2">
                            <CardTitle className="text-base font-bold text-[#0F172A]">Most Watched Videos</CardTitle>
                        </CardHeader>
                        <CardContent className="p-4 pt-2">
                            <div className="h-[300px]">
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart data={videoEngagement.topVideos}>
                                        <CartesianGrid strokeDasharray="3 3" vertical={false} />
                                        <XAxis dataKey="title" tick={{ fontSize: 10 }} width={80} />
                                        <YAxis tick={{ fontSize: 10 }} />
                                        <Tooltip formatter={(value) => value} />
                                        <Bar dataKey="views" fill="#00D084" radius={[4, 4, 0, 0]} />
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="shadow-sm border-gray-100">
                        <CardHeader className="pb-2">
                            <CardTitle className="text-base font-bold text-[#0F172A]">Module-wise Progress</CardTitle>
                        </CardHeader>
                        <CardContent className="p-4 pt-2">
                            <div className="h-[300px]">
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart data={videoEngagement.moduleProgress}>
                                        <CartesianGrid strokeDasharray="3 3" vertical={false} />
                                        <XAxis dataKey="title" tick={{ fontSize: 10 }} width={80} />
                                        <YAxis tick={{ fontSize: 10 }} />
                                        <Tooltip formatter={(value) => `${value}%`} />
                                        <Bar dataKey="averageProgress" fill="#2B59FF" radius={[4, 4, 0, 0]} />
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            )}

            {/* Course Details Table */}
            <Card className="shadow-sm border-gray-100">
                <CardHeader className="pb-4">
                    <div className="flex items-center justify-between">
                        <CardTitle className="text-base font-bold text-[#0F172A]">Course Performance Details</CardTitle>
                        <input
                            type="search"
                            placeholder="Search courses..."
                            className="px-3 py-2 border border-gray-200 rounded-lg text-sm w-64"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                    </div>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Course Name</TableHead>
                                <TableHead>Category</TableHead>
                                <TableHead>Instructor</TableHead>
                                <TableHead className="text-center">Enrollments</TableHead>
                                <TableHead className="text-right">Revenue</TableHead>
                                <TableHead className="text-center">Completion</TableHead>
                                <TableHead className="text-center">Dropout</TableHead>
                                <TableHead className="text-right">Avg/Student</TableHead>
                                <TableHead className="text-center">Avg Progress</TableHead>
                                <TableHead>Status</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {filteredCourses.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={10} className="text-center h-24">
                                        No courses found.
                                    </TableCell>
                                </TableRow>
                            ) : (
                                filteredCourses.map((course) => {
                                    const avgPerStudent = course.enrollmentCount > 0 ? course.revenue / course.enrollmentCount : 0;
                                    return (
                                        <TableRow key={course.id}>
                                            <TableCell className="font-medium">{course.title}</TableCell>
                                            <TableCell className="text-sm">{course.category || "-"}</TableCell>
                                            <TableCell className="text-sm">{course.instructor}</TableCell>
                                            <TableCell className="text-center">
                                                <Badge variant="outline">{course.enrollmentCount}</Badge>
                                            </TableCell>
                                            <TableCell className="text-right font-medium">{`\u20B9${course.revenue.toLocaleString()}`}</TableCell>
                                            <TableCell className="text-center">
                                                <Badge variant="outline">{course.completionRate}%</Badge>
                                            </TableCell>
                                            <TableCell className="text-center">
                                                <Badge variant="outline">{course.dropoutRate}%</Badge>
                                            </TableCell>
                                            <TableCell className="text-right text-sm">{`\u20B9${avgPerStudent.toLocaleString()}`}</TableCell>
                                            <TableCell className="text-center">
                                                <Badge variant="secondary">{course.averageProgress}%</Badge>
                                            </TableCell>
                                            <TableCell>
                                                <Badge variant={course.published ? 'default' : 'secondary'}>
                                                    {course.published ? 'Published' : 'Draft'}
                                                </Badge>
                                            </TableCell>
                                        </TableRow>
                                    );
                                })
                            )}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </div>
    );
}
