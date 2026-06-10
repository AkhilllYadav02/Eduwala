"use client";

import CourseForm from "@/components/admin/CourseForm";
import { CourseInquiriesList } from "@/components/admin/CourseInquiriesList";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import adminService from "@/services/admin.service";
import { ArrowLeft, Loader2, Settings, MessageSquare, Layers, Plus, Trash2, Video, Lock, Unlock, Pencil, Check, X, ChevronUp, ChevronDown } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";

interface Module {
    id: string;
    title: string;
    description?: string | null;
    orderNumber: number;
    isLocked: boolean;
    _count: { videos: number };
}

function ModulesTab({ courseId }: { courseId: string }) {
    const [modules, setModules] = useState<Module[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [newTitle, setNewTitle] = useState("");
    const [newDescription, setNewDescription] = useState("");
    const [isAdding, setIsAdding] = useState(false);
    const [deletingId, setDeletingId] = useState<string | null>(null);
    const [togglingId, setTogglingId] = useState<string | null>(null);
    const [editingId, setEditingId] = useState<string | null>(null);
    const [editTitle, setEditTitle] = useState("");
    const [editDescription, setEditDescription] = useState("");
    const [savingEditId, setSavingEditId] = useState<string | null>(null);
    const [isReordering, setIsReordering] = useState(false);

    useEffect(() => { fetchModules(); }, [courseId]);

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
            const created = await adminService.createModule(courseId, {
                title,
                description: newDescription.trim(),
            });
            setModules((prev) => [...prev, created]);
            setNewTitle("");
            setNewDescription("");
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
            toast.error("Failed to update module");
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

    const startEdit = (mod: Module) => {
        setEditingId(mod.id);
        setEditTitle(mod.title);
        setEditDescription(mod.description || "");
    };

    const cancelEdit = () => {
        setEditingId(null);
        setEditTitle("");
        setEditDescription("");
    };

    const saveEdit = async (moduleId: string) => {
        const title = editTitle.trim();
        if (!title) return;
        setSavingEditId(moduleId);
        try {
            const updated = await adminService.updateModule(courseId, moduleId, {
                title,
                description: editDescription.trim(),
            });
            setModules((prev) => prev.map((m) => (m.id === moduleId ? { ...m, title: updated.title, description: updated.description } : m)));
            setEditingId(null);
            toast.success("Module renamed");
        } catch {
            toast.error("Failed to rename module");
        } finally {
            setSavingEditId(null);
        }
    };

    const moveModule = async (idx: number, direction: "up" | "down") => {
        const swapIdx = direction === "up" ? idx - 1 : idx + 1;
        if (swapIdx < 0 || swapIdx >= modules.length) return;

        const reordered = [...modules];
        [reordered[idx], reordered[swapIdx]] = [reordered[swapIdx], reordered[idx]];
        const withOrder = reordered.map((m, i) => ({ ...m, orderNumber: i }));
        setModules(withOrder);

        setIsReordering(true);
        try {
            await adminService.reorderModules(courseId, withOrder.map((m) => ({ id: m.id, orderNumber: m.orderNumber })));
        } catch {
            toast.error("Failed to save order");
            fetchModules(); // revert
        } finally {
            setIsReordering(false);
        }
    };

    return (
        <div className="space-y-6">
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                <h2 className="text-lg font-bold text-[#0F172A] mb-1">Course Modules</h2>
                <p className="text-sm text-muted-foreground mb-6">
                    Modules are chapters of your course. Use ↑↓ to reorder, the pencil to rename, and the lock toggle to control sequential access. Add videos from{" "}
                    <Link href="/admin/videos" className="text-primary underline underline-offset-2">Library Assets</Link>.
                </p>

                {/* Add module form */}
                <form onSubmit={handleAdd} className="grid gap-3 md:grid-cols-[1fr_1fr_auto] mb-6">
                    <Input
                        value={newTitle}
                        onChange={(e) => setNewTitle(e.target.value)}
                        placeholder="e.g. Introduction, Advanced Topics..."
                        disabled={isAdding}
                    />
                    <Input
                        value={newDescription}
                        onChange={(e) => setNewDescription(e.target.value)}
                        placeholder="Short description (optional)"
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
                                className="flex items-center justify-between gap-3 p-4 rounded-xl border border-gray-100 bg-gray-50 group"
                            >
                                {/* Reorder arrows */}
                                <div className="flex flex-col gap-0.5 shrink-0">
                                    <button
                                        type="button"
                                        onClick={() => moveModule(idx, "up")}
                                        disabled={idx === 0 || isReordering}
                                        className="h-5 w-5 rounded flex items-center justify-center text-gray-300 hover:text-primary hover:bg-primary/10 disabled:opacity-20 disabled:cursor-not-allowed transition-colors"
                                    >
                                        <ChevronUp className="h-3.5 w-3.5" />
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => moveModule(idx, "down")}
                                        disabled={idx === modules.length - 1 || isReordering}
                                        className="h-5 w-5 rounded flex items-center justify-center text-gray-300 hover:text-primary hover:bg-primary/10 disabled:opacity-20 disabled:cursor-not-allowed transition-colors"
                                    >
                                        <ChevronDown className="h-3.5 w-3.5" />
                                    </button>
                                </div>

                                {/* Order number badge */}
                                <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary text-xs font-black shrink-0">
                                    {idx + 1}
                                </div>

                                {/* Title / inline edit */}
                                <div className="flex-1 min-w-0">
                                    {editingId === mod.id ? (
                                        <div className="grid gap-2">
                                            <Input
                                                value={editTitle}
                                                onChange={(e) => setEditTitle(e.target.value)}
                                                className="h-8 text-sm"
                                                autoFocus
                                                onKeyDown={(e) => {
                                                    if (e.key === "Enter") saveEdit(mod.id);
                                                    if (e.key === "Escape") cancelEdit();
                                                }}
                                            />
                                            <Input
                                                value={editDescription}
                                                onChange={(e) => setEditDescription(e.target.value)}
                                                className="h-8 text-sm"
                                                placeholder="Short description (optional)"
                                            />
                                            <div className="flex items-center gap-2">
                                                <Button
                                                    type="button"
                                                    size="icon"
                                                    variant="ghost"
                                                    className="h-8 w-8 text-green-600 hover:bg-green-50 shrink-0"
                                                    onClick={() => saveEdit(mod.id)}
                                                    disabled={savingEditId === mod.id}
                                                >
                                                    {savingEditId === mod.id ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Check className="h-3.5 w-3.5" />}
                                                </Button>
                                                <Button
                                                    type="button"
                                                    size="icon"
                                                    variant="ghost"
                                                    className="h-8 w-8 text-gray-400 hover:bg-gray-100 shrink-0"
                                                    onClick={cancelEdit}
                                                >
                                                    <X className="h-3.5 w-3.5" />
                                                </Button>
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="min-w-0">
                                            <span className="font-semibold text-[#0F172A] text-sm truncate block">{mod.title}</span>
                                            {mod.description && (
                                                <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{mod.description}</p>
                                            )}
                                        </div>
                                    )}
                                </div>

                                {/* Actions */}
                                {editingId !== mod.id && (
                                    <div className="flex items-center gap-2 shrink-0">
                                        <Badge variant="secondary" className="gap-1 text-xs">
                                            <Video className="h-3 w-3" />
                                            {mod._count.videos} video{mod._count.videos !== 1 ? "s" : ""}
                                        </Badge>

                                        {/* Edit */}
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            className="h-8 w-8 text-gray-400 hover:text-primary hover:bg-primary/10 opacity-0 group-hover:opacity-100 transition-opacity"
                                            onClick={() => startEdit(mod)}
                                            title="Rename module"
                                        >
                                            <Pencil className="h-3.5 w-3.5" />
                                        </Button>

                                        {/* Lock/Unlock */}
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={() => handleToggleLock(mod)}
                                            disabled={togglingId === mod.id}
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

                                        {/* Delete */}
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            className="h-8 w-8 text-red-400 hover:text-red-600 hover:bg-red-50 opacity-0 group-hover:opacity-100 transition-opacity"
                                            onClick={() => handleDelete(mod.id, mod._count.videos)}
                                            disabled={deletingId === mod.id}
                                        >
                                            {deletingId === mod.id ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
                                        </Button>
                                    </div>
                                )}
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
