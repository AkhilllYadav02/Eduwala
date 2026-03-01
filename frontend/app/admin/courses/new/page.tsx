"use client";

import CourseForm from "@/components/admin/CourseForm";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";

export default function NewCoursePage() {
    return (
        <div className="space-y-6">
            <div className="flex items-center gap-4">
                <Link href="/admin/courses" className="text-muted-foreground hover:text-foreground transition-colors">
                    <ArrowLeft className="h-5 w-5" />
                </Link>
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Create New Course</h1>
                    <p className="text-muted-foreground">Add a new course to the catalog.</p>
                </div>
            </div>

            <CourseForm />
        </div>
    );
}
