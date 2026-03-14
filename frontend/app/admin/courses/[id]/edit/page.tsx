"use client";

import CourseForm from "@/components/admin/CourseForm";
import { CourseInquiriesList } from "@/components/admin/CourseInquiriesList";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import adminService from "@/services/admin.service";
import { ArrowLeft, Loader2, Settings, MessageSquare } from "lucide-react";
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
            if (!params?.id) return;
            try {
                const data = await adminService.getCourseById(params?.id as string);
                setCourse(data);
            } catch (error) {
                console.error("Failed to fetch course", error);
                toast.error("Failed to load course details");
            } finally {
                setIsLoading(false);
            }
        };
        fetchCourse();
    }, [params?.id]);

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

            <Tabs defaultValue="settings" className="space-y-6">
                <TabsList className="bg-white border border-gray-100 p-1 h-14 rounded-2xl shadow-sm">
                    <TabsTrigger value="settings" className="rounded-xl px-8 h-full data-[state=active]:bg-primary data-[state=active]:text-white font-black text-xs uppercase tracking-widest transition-all gap-2">
                        <Settings className="h-4 w-4" />
                        Course Settings
                    </TabsTrigger>
                    <TabsTrigger value="inquiries" className="rounded-xl px-8 h-full data-[state=active]:bg-primary data-[state=active]:text-white font-black text-xs uppercase tracking-widest transition-all gap-2 relative">
                        <MessageSquare className="h-4 w-4" />
                        Inquiries
                    </TabsTrigger>
                </TabsList>

                <TabsContent value="settings">
                    <CourseForm initialData={course} isEditing />
                </TabsContent>

                <TabsContent value="inquiries">
                    <CourseInquiriesList courseId={course.id} />
                </TabsContent>
            </Tabs>
        </div>
    );
}
