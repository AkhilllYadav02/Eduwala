"use client";

import CourseForm from "@/components/admin/CourseForm";
import { CourseInquiriesList } from "@/components/admin/CourseInquiriesList";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import adminService from "@/services/admin.service";
import { ArrowLeft, Loader2, Settings, MessageSquare, Layers, Plus, Trash2, Video, Lock, Unlock } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";

interface Module {
    id: string;
    title: string;
    orderNumber: number;
    isLocked: boolean;
    _count: { videos: number };
}

function ModulesTab({ courseId }: { courseId: string }) {
    const [modules, setModules] = useState<Module[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [newTitle, setNewTitle] = useState("");
    const [isAdding, setIsAdding] = useState(false);
    const [deletingId, setDeletingId] = useState<string | null>(null);
    const [togglingId, setTogglingId] = useState<string | null>(null);

    useEffect(() => {
        fetchModules();
    }, [courseId]);

    const fetchModules = async () => {
        setIsLoading(true);
        try {
            const data = await adminService.getModules(courseId);
            setModules(data);
        } catch {
            toast.error("Failed to load modules");
        } finally {
            setIsLoading(false);
        }
    };

    const handleAdd = async (e: React.FormEvent) => {
        e.preventDefault();
        const title = newTitle.trim();
        if (!title) return;
        setIsAdding(true);
        try {
            const created = await adminService.createModule(courseId, title);
            setModules((prev) => [...prev, created]);
            setNewTitle("");
            toast.success("Module created");
        } catch {
            toast.error("Failed to create module");
        } finally {
            setIsAdding(false);
        }
    };

    const handleToggleLock = async (mod: Module) => {
        setTogglingId(mod.id);
        try {
            const updated = await adminService.updateModule(courseId, mod.id, { isLocked: !mod.isLocked });
            setModules((prev) => prev.map((m) => (m.id === mod.id ? { ...m, isLocked: updated.isLocked } : m)));
            toast.success(updated.isLocked ? "Module locked" : "Module unlocked");
        } catch {
            toast.error("Failed to update module lock state");
        } finally {
            setTogglingId(null);
        }
    };

    const handleDelete = async (moduleId: string, videoCount: number) => {
        if (videoCount > 0) {
            toast.error(`Remove all ${videoCount} video(s) from this module before deleting it.`);
            return;
        }
        if (!confirm("Delete this module?")) return;
        setDeletingId(moduleId);
        try {
            await adminService.deleteModule(courseId, moduleId);
            setModules((prev) => prev.filter((m) => m.id !== moduleId));
            toast.success("Module deleted");
        } catch {
            toast.error("Failed to delete module");
        } finally {
            setDeletingId(null);
        }
    };

    return (
        <div className="space-y-6">
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                <h2 className="text-lg font-bold text-[#0F172A] mb-1">Course Modules</h2>
                <p className="text-sm text-muted-foreground mb-6">
                    Modules are chapters of your course. Use the lock toggle to control sequential access — locked modules require students to complete the previous module first. Add videos from{" "}
                    <Link href="/admin/videos" className="text-primary underline underline-offset-2">
                        Library Assets
                    </Link>
                    .
                </p>

                {/* Add module form */}
                <form onSubmit={handleAdd} className="flex gap-2 mb-6">
                    <Input
                        value={newTitle}
                        onChange={(e) => setNewTitle(e.target.value)}
                        placeholder="e.g. Introduction, Advanced Topics..."
                        className="flex-1"
                        disabled={isAdding}
                    />
                    <Button type="submit" disabled={isAdding || !newTitle.trim()} className="gap-2 shrink-0">
                        {isAdding ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
                        Add Module
                    </Button>
                </form>

                {/* Module list */}
                {isLoading ? (
                    <div className="flex items-center gap-2 text-muted-foreground py-8 justify-center">
                        <Loader2 className="h-4 w-4 animate-spin" /> Loading modules...
                    </div>
                ) : modules.length === 0 ? (
                    <div className="text-center py-12 border-2 border-dashed border-gray-200 rounded-xl">
                        <Layers className="h-8 w-8 text-gray-300 mx-auto mb-3" />
                        <p className="text-sm font-medium text-gray-400">No modules yet</p>
                        <p className="text-xs text-gray-300 mt-1">Add your first module above to start organizing videos.</p>
                    </div>
                ) : (
                    <div className="space-y-2">
                        {modules.map((mod, idx) => (
                            <div
                                key={mod.id}
                                className="flex items-center justify-between gap-4 p-4 rounded-xl border border-gray-100 bg-gray-50 group"
                            >
                                <div className="flex items-center gap-3 min-w-0">
                                    <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary text-xs font-black shrink-0">
                                        {idx + 1}
                                    </div>
                                    <div className="min-w-0">
                                        <span className="font-semibold text-[#0F172A] text-sm truncate block">{mod.title}</span>
                                        <span className="text-[10px] text-muted-foreground">Order #{mod.orderNumber ?? idx}</span>
                                    </div>
                                </div>
                                <div className="flex items-center gap-2 shrink-0">
                                    <Badge variant="secondary" className="gap-1 text-xs">
                                        <Video className="h-3 w-3" />
                                        {mod._count.videos} video{mod._count.videos !== 1 ? "s" : ""}
                                    </Badge>
                                    {/* Lock/Unlock toggle */}
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={() => handleToggleLock(mod)}
                                        disabled={togglingId === mod.id}
                                        title={mod.isLocked ? "Click to unlock" : "Click to lock"}
                                        className={`h-8 px-3 gap-1.5 text-xs font-semibold transition-colors ${
                                            mod.isLocked
                                                ? "border-orange-200 text-orange-600 bg-orange-50 hover:bg-orange-100"
                                                : "border-green-200 text-green-600 bg-green-50 hover:bg-green-100"
                                        }`}
                                    >
                                        {togglingId === mod.id ? (
                                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                        ) : mod.isLocked ? (
                                            <><Lock className="h-3.5 w-3.5" />Locked</>
                                        ) : (
                                            <><Unlock className="h-3.5 w-3.5" />Unlocked</>
                                        )}
                                    </Button>
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        className="h-8 w-8 text-red-400 hover:text-red-600 hover:bg-red-50 opacity-0 group-hover:opacity-100 transition-opacity"
                                        onClick={() => handleDelete(mod.id, mod._count.videos)}
                                        disabled={deletingId === mod.id}
                                    >
                                        {deletingId === mod.id
                                            ? <Loader2 className="h-4 w-4 animate-spin" />
                                            : <Trash2 className="h-4 w-4" />}
                                    </Button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}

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
                    <TabsTrigger value="modules" className="rounded-xl px-8 h-full data-[state=active]:bg-primary data-[state=active]:text-white font-black text-xs uppercase tracking-widest transition-all gap-2">
                        <Layers className="h-4 w-4" />
                        Modules
                    </TabsTrigger>
                    <TabsTrigger value="inquiries" className="rounded-xl px-8 h-full data-[state=active]:bg-primary data-[state=active]:text-white font-black text-xs uppercase tracking-widest transition-all gap-2 relative">
                        <MessageSquare className="h-4 w-4" />
                        Inquiries
                    </TabsTrigger>
                </TabsList>

                <TabsContent value="settings">
                    <CourseForm initialData={course} isEditing />
                </TabsContent>

                <TabsContent value="modules">
                    <ModulesTab courseId={course.id} />
                </TabsContent>

                <TabsContent value="inquiries">
                    <CourseInquiriesList courseId={course.id} />
                </TabsContent>
            </Tabs>
        </div>
    );
}
