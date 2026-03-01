"use client";

import CourseForm from "@/components/admin/CourseForm";
import CourseSectionBuilder from "@/components/admin/CourseSectionBuilder";
import adminService from "@/services/admin.service";
import { ArrowLeft, Loader2 } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";

export default function EditCoursePage() {
    const params = useParams();
    const [course, setCourse] = useState<any>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchCourse = async () => {
            if (!params.id) return;
            try {
                const data = await adminService.getCourseById(params.id as string);
                setCourse(data);
            } catch (error) {
                console.error("Failed to fetch course", error);
                toast.error("Failed to load course details");
            } finally {
                setIsLoading(false);
            }
        };
        fetchCourse();
    }, [params.id]);

    if (isLoading) {
        return (
            <div className="flex h-[50vh] items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
        );
    }

    if (!course) {
        return (
            <div className="flex h-[50vh] flex-col items-center justify-center gap-4">
                <h2 className="text-xl font-semibold">Course not found</h2>
                <Link href="/admin/courses" className="text-primary hover:underline">
                    Return to Course List
                </Link>
            </div>
        );
    }

    return (
        <div className="space-y-8">
            <div className="flex items-center gap-4">
                <Link href="/admin/courses" className="text-muted-foreground hover:text-foreground transition-colors">
                    <ArrowLeft className="h-5 w-5" />
                </Link>
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Edit Course</h1>
                    <p className="text-muted-foreground">Update course details and settings.</p>
                </div>
            </div>

            <CourseForm initialData={course} isEditing />

            {/* Section Builder – appears below the main course form */}
            <div className="bg-white rounded-xl border p-6">
                <CourseSectionBuilder courseId={params.id as string} />
            </div>
        </div>
    );
}
