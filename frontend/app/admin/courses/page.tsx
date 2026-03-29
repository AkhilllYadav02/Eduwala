"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Search, Plus, Edit, Trash, Video, LayoutList, LayoutGrid } from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";
import { useEffect, useState, useCallback } from "react";
import adminService from "@/services/admin.service";
import { CourseCardGrid } from "@/components/admin/CourseCardView";
import { AdvancedFilters } from "@/components/admin/FilterBar";
import { ExportButton } from "@/components/admin/ExportData";

interface Course {
    id: string;
    title: string;
    instructor: string;
    price: number;
    published: boolean;
    isFeatured: boolean;
    _count?: {
        enrollments: number;
    };
    category?: string;
    status?: string;
    isApproved?: boolean;
    creditReward?: number;
}

interface PendingInstitutionCourse {
    id: string;
    title: string;
    status: string;
    type?: string;
    price: number;
    createdAt: string;
    creditReward?: number;
    institution: {
        id: string;
        name?: string;
        institutionProfile?: {
            instituteName?: string;
        };
    };
}

export default function CoursesPage() {
    const [courses, setCourses] = useState<Course[]>([]);
    const [filteredCourses, setFilteredCourses] = useState<Course[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState("");
    const [filters, setFilters] = useState<Record<string, any>>({});
    const [viewMode, setViewMode] = useState<'table' | 'card'>('table');
    const [pendingCourses, setPendingCourses] = useState<PendingInstitutionCourse[]>([]);
    const [pendingLoading, setPendingLoading] = useState(true);
    const [pendingCredits, setPendingCredits] = useState<Record<string, number>>({});
    const [approvingCourseId, setApprovingCourseId] = useState<string | null>(null);

    const fetchCourses = useCallback(async () => {
        setIsLoading(true);
        try {
            const data = await adminService.getCourses();
            setCourses(data);
            setFilteredCourses(data);
        } catch (error) {
            console.error("Failed to fetch courses", error);
        } finally {
            setIsLoading(false);
        }
    }, []);

    const fetchPendingCourses = useCallback(async () => {
        setPendingLoading(true);
        try {
            const response = await adminService.getPendingInstitutionCourses();
            setPendingCourses(response.data || []);
            const creditMap: Record<string, number> = {};
            (response.data || []).forEach((course: PendingInstitutionCourse) => {
                creditMap[course.id] = course.creditReward ?? 0;
            });
            setPendingCredits(creditMap);
        } catch (error) {
            console.error("Failed to fetch pending institutional courses", error);
        } finally {
            setPendingLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchCourses();
    }, [fetchCourses]);

    useEffect(() => {
        fetchPendingCourses();
    }, [fetchPendingCourses]);

    useEffect(() => {
        let filtered = courses;

        // Apply search filter
        if (searchQuery) {
            const lowerQuery = searchQuery.toLowerCase();
            filtered = filtered.filter(course =>
                course.title.toLowerCase().includes(lowerQuery) ||
                course.instructor.toLowerCase().includes(lowerQuery)
            );
        }

        // Apply advanced filters
        if (filters.status) {
            const isPublished = filters.status === 'published';
            filtered = filtered.filter(course => course.published === isPublished);
        }

        if (filters.minPrice !== undefined && filters.minPrice !== '') {
            filtered = filtered.filter(course => course.price >= parseFloat(filters.minPrice));
        }

        if (filters.maxPrice !== undefined && filters.maxPrice !== '') {
            filtered = filtered.filter(course => course.price <= parseFloat(filters.maxPrice));
        }

        setFilteredCourses(filtered);
    }, [searchQuery, courses, filters]);

    const handleTogglePublish = async (course: Course) => {
        try {
            const newStatus = !course.published;
            await adminService.updateCourse(course.id, { published: newStatus });
            setCourses(prev => prev.map(c => c.id === course.id ? { ...c, published: newStatus } : c));
        } catch (error) {
            console.error("Failed to update status", error);
        }
    };

    const handleToggleFeatured = async (course: Course) => {
        try {
            const newStatus = !course.isFeatured;
            await adminService.updateCourse(course.id, { isFeatured: newStatus });
            setCourses(prev => prev.map(c => c.id === course.id ? { ...c, isFeatured: newStatus } : c));
        } catch (error) {
            console.error("Failed to update featured status", error);
        }
    };

    const handleDelete = async (id: string) => {
        if (!confirm("Are you sure you want to delete this course?")) return;
        try {
            await adminService.deleteCourse(id);
            setCourses(prev => prev.filter(c => c.id !== id));
        } catch (error) {
            console.error("Failed to delete course", error);
        }
    };

    const handlePendingCreditChange = (courseId: string, value: string) => {
        const numeric = Number(value);
        const sanitized = Number.isNaN(numeric) ? 0 : Math.max(0, numeric);
        setPendingCredits(prev => ({ ...prev, [courseId]: sanitized }));
    };

    const handleApprovePending = async (courseId: string) => {
        setApprovingCourseId(courseId);
        try {
            await adminService.approveInstitutionCourse(courseId, {
                creditReward: pendingCredits[courseId] ?? 0,
            });
            toast.success("Course approved and published");
            setPendingCourses(prev => prev.filter(course => course.id !== courseId));
            setPendingCredits(prev => {
                const next = { ...prev };
                delete next[courseId];
                return next;
            });
        } catch (error) {
            console.error("Failed to approve institutional course", error);
            toast.error("Failed to publish course");
        } finally {
            setApprovingCourseId(null);
        }
    };

    return (
        <div className="space-y-8">
            <div className="flex items-center justify-between">
                <h1 className="text-3xl font-black text-[#0F172A] tracking-tight">Platform Course Directory</h1>
                <div className="flex items-center gap-2">
                    <ExportButton
                        data={filteredCourses}
                        filename="courses"
                        columns={['title', 'instructor', 'category', 'price', 'published']}
                        columnLabels={{
                            'title': 'Title',
                            'instructor': 'Instructor',
                            'category': 'Category',
                            'price': 'Price',
                            'published': 'Published'
                        }}
                    />
                    <Link href="/admin/courses/new">
                        <Button className="gap-2 bg-[#2D2B5A] hover:bg-[#1E1B4B] font-bold uppercase tracking-wider text-[10px] h-10 px-6 rounded-xl shadow-lg shadow-indigo-900/20">
                            <Plus className="h-4 w-4" />
                            Launch Platform Course
                        </Button>
                    </Link>
                </div>
            </div>

            <Card>
                <CardHeader className="flex flex-wrap items-center justify-between gap-4 pb-4">
                    <div className="space-y-1">
                        <h2 className="text-lg font-black text-slate-900">Institutional Courses Awaiting Approval</h2>
                        <p className="text-xs text-muted-foreground uppercase tracking-[0.3em]">Assign credits, approve, and publish them to the landing page.</p>
                    </div>
                    <Badge className="px-3 py-1 rounded-xl text-[10px] font-black uppercase tracking-[0.4em]">
                        {pendingCourses.length} pending
                    </Badge>
                </CardHeader>
                <CardContent className="space-y-4">
                    {pendingLoading ? (
                        <div className="text-center py-6 text-sm text-muted-foreground">Loading pending submissions...</div>
                    ) : pendingCourses.length === 0 ? (
                        <div className="text-center py-6 text-sm text-muted-foreground">No institutional submissions awaiting approval.</div>
                    ) : (
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Title</TableHead>
                                    <TableHead>Institution</TableHead>
                                    <TableHead>Price</TableHead>
                                        <TableHead>Credits to Award</TableHead>
                                    <TableHead>Status</TableHead>
                                    <TableHead>Submitted</TableHead>
                                    <TableHead className="text-right">Action</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {pendingCourses.map((course) => (
                                    <TableRow key={course.id}>
                                        <TableCell className="space-y-1 text-sm">
                                            <div className="font-semibold">{course.title}</div>
                                            <Badge variant="outline" className="text-[9px] uppercase tracking-[0.3em]">
                                                {(course.type || "PROGRAM").toUpperCase()}
                                            </Badge>
                                        </TableCell>
                                        <TableCell className="text-sm">
                                            {course.institution.institutionProfile?.instituteName ||
                                                course.institution.name ||
                                                "Institution"}
                                        </TableCell>
                                        <TableCell className="text-sm">₹{course.price.toLocaleString("en-IN")}</TableCell>
                                        <TableCell className="space-y-1">
                                            <Input
                                                size="sm"
                                                type="number"
                                                min={0}
                                                value={pendingCredits[course.id] ?? 0}
                                                onChange={(e) => handlePendingCreditChange(course.id, e.target.value)}
                                            />
                                            <p className="text-[10px] text-muted-foreground">
                                                Applied to user mock-test wallet when they enroll.
                                            </p>
                                        </TableCell>
                                        <TableCell>
                                            <Badge variant={course.status === "ACTIVE" ? "default" : "outline"} className="text-[10px] uppercase">
                                                {course.status || "INACTIVE"}
                                            </Badge>
                                        </TableCell>
                                        <TableCell className="text-sm">
                                            {new Date(course.createdAt).toLocaleDateString("en-IN")}
                                        </TableCell>
                                        <TableCell className="text-right">
                                            <Button
                                                size="sm"
                                                className="text-[10px] font-black uppercase tracking-[0.3em]"
                                                disabled={approvingCourseId === course.id}
                                                onClick={() => handleApprovePending(course.id)}
                                            >
                                                {approvingCourseId === course.id ? "Approving..." : "Publish"}
                                            </Button>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    )}
                </CardContent>
            </Card>

            <Card>
                <CardHeader className="pb-4">
                    <div className="flex items-center justify-between gap-4">
                        <div className="relative flex-1 max-w-sm">
                            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                            <Input
                                type="search"
                                placeholder="Search courses..."
                                className="pl-8"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                            />
                        </div>
                        <div className="flex gap-2">
                            <Button
                                variant={viewMode === 'table' ? 'default' : 'outline'}
                                size="sm"
                                onClick={() => setViewMode('table')}
                                className="flex items-center gap-2"
                            >
                                <LayoutList className="h-4 w-4" />
                                Table
                            </Button>
                            <Button
                                variant={viewMode === 'card' ? 'default' : 'outline'}
                                size="sm"
                                onClick={() => setViewMode('card')}
                                className="flex items-center gap-2"
                            >
                                <LayoutGrid className="h-4 w-4" />
                                Cards
                            </Button>
                        </div>
                    </div>
                </CardHeader>
                <div className="px-6 pb-4">
                    <AdvancedFilters
                        filters={filters}
                        onFiltersChange={setFilters}
                        status={[
                            { label: 'Published', value: 'published' },
                            { label: 'Draft', value: 'draft' }
                        ]}
                    />
                </div>
                <CardContent>
                    {isLoading ? (
                        <div className="text-center h-24 flex items-center justify-center">
                            Loading courses...
                        </div>
                    ) : filteredCourses.length === 0 ? (
                        <div className="text-center h-24 flex items-center justify-center">
                            No courses found.
                        </div>
                    ) : viewMode === 'table' ? (
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Title</TableHead>
                                    <TableHead>Instructor</TableHead>
                                    <TableHead>Type</TableHead>
                                    <TableHead>Students</TableHead>
                                    <TableHead>Price</TableHead>
                                    <TableHead>Featured</TableHead>
                                    <TableHead>Status</TableHead>
                                    <TableHead className="text-right">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {filteredCourses.map((course) => (
                                    <TableRow key={course.id}>
                                        <TableCell className="font-medium">
                                            <div className="flex items-center gap-2">
                                                <div className="h-8 w-8 rounded bg-gray-100 flex items-center justify-center">
                                                    <Video className="h-4 w-4 text-gray-500" />
                                                </div>
                                                {course.title}
                                            </div>
                                        </TableCell>
                                        <TableCell>{course.instructor}</TableCell>
                                        <TableCell>
                                            <Badge variant="outline" className="text-[9px] font-black uppercase tracking-widest bg-slate-50 border-slate-200">
                                                {(course as any).type || 'COURSE'}
                                            </Badge>
                                        </TableCell>
                                        <TableCell>{course._count?.enrollments || 0}</TableCell>
                                        <TableCell>₹{course.price}</TableCell>
                                        <TableCell>
                                            <Badge
                                                variant={course.isFeatured ? 'default' : 'outline'}
                                                className={`cursor-pointer ${course.isFeatured ? 'bg-amber-500 hover:bg-amber-600' : 'text-gray-400'}`}
                                                onClick={() => handleToggleFeatured(course)}
                                            >
                                                {course.isFeatured ? 'Featured' : 'Regular'}
                                            </Badge>
                                        </TableCell>
                                        <TableCell>
                                            <Badge
                                                variant={course.published ? 'default' : 'secondary'}
                                                className={`cursor-pointer ${course.published ? 'bg-green-600' : 'bg-gray-400'}`}
                                                onClick={() => handleTogglePublish(course)}
                                            >
                                                {course.published ? 'Published' : 'Draft'}
                                            </Badge>
                                        </TableCell>
                                        <TableCell className="text-right">
                                            <div className="flex items-center justify-end gap-2">
                                                <Link href={`/admin/courses/${course.id}/edit`}>
                                                    <Button variant="ghost" size="icon" className="h-8 w-8 text-blue-500 hover:text-blue-700 hover:bg-blue-50">
                                                        <Edit className="h-4 w-4" />
                                                    </Button>
                                                </Link>
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    className="h-8 w-8 text-red-500 hover:text-red-700 hover:bg-red-50"
                                                    onClick={() => handleDelete(course.id)}
                                                >
                                                    <Trash className="h-4 w-4" />
                                                </Button>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    ) : (
                        <CourseCardGrid courses={filteredCourses} onDelete={handleDelete} />
                    )}
                </CardContent>
            </Card>
        </div>
    );
}
