"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Search, Plus, Edit, Trash, Video, LayoutList, LayoutGrid } from "lucide-react";
import Link from "next/link";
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
}

export default function CoursesPage() {
    const [courses, setCourses] = useState<Course[]>([]);
    const [filteredCourses, setFilteredCourses] = useState<Course[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState("");
    const [filters, setFilters] = useState<Record<string, any>>({});
    const [viewMode, setViewMode] = useState<'table' | 'card'>('table');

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

    useEffect(() => {
        fetchCourses();
    }, [fetchCourses]);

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

    return (
        <div className="space-y-8">
            <div className="flex items-center justify-between">
                <h1 className="text-3xl font-bold text-[#0F172A]">Course Management</h1>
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
                        <Button className="gap-2 bg-[#2D2B5A] hover:bg-[#1E1B4B]">
                            <Plus className="h-4 w-4" />
                            Create New Course
                        </Button>
                    </Link>
                </div>
            </div>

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
                                        <TableCell>{course._count?.enrollments || 0}</TableCell>
                                        <TableCell>ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€¦Ã‚Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¹{course.price}</TableCell>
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