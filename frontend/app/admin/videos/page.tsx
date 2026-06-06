"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Search, Upload, Play, Trash, Cloud, Loader2, FileVideo, X, CheckCircle2, Link2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import adminService from "@/services/admin.service";
import { toast } from "sonner";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";

interface Module {
    id: string;
    title: string;
    courseId: string;
}

interface Course {
    id: string;
    title: string;
    modules: Module[];
}

interface Video {
    id: string;
    title: string;
    url: string;
    moduleId: string;
    isPreview: boolean;
    module?: {
        id: string;
        title: string;
        course?: { id: string; title: string };
    };
}

// Upload states
type UploadState = "idle" | "uploading" | "done" | "error";

export default function VideoLibraryPage() {
    const [videos, setVideos] = useState<Video[]>([]);
    const [filteredVideos, setFilteredVideos] = useState<Video[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState("");

    // Add Video dialog
    const [isAddVideoOpen, setIsAddVideoOpen] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [videoTitle, setVideoTitle] = useState("");

    // Input mode: paste link or upload file
    const [inputMode, setInputMode] = useState<"link" | "upload">("link");
    const [pastedUrl, setPastedUrl] = useState("");

    // File upload state
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [uploadState, setUploadState] = useState<UploadState>("idle");
    const [uploadProgress, setUploadProgress] = useState(0);
    const [uploadedUrl, setUploadedUrl] = useState("");

    const [togglingPreviewId, setTogglingPreviewId] = useState<string | null>(null);

    // Course / Module cascade
    const [courses, setCourses] = useState<Course[]>([]);
    const [selectedCourseId, setSelectedCourseId] = useState("");
    const [selectedModuleId, setSelectedModuleId] = useState("");
    const [isLoadingCourses, setIsLoadingCourses] = useState(false);

    const availableModules: Module[] =
        courses.find((c) => c.id === selectedCourseId)?.modules ?? [];

    useEffect(() => {
        fetchVideos();
    }, []);

    useEffect(() => {
        if (searchQuery) {
            const q = searchQuery.toLowerCase();
            setFilteredVideos(
                videos.filter(
                    (v) =>
                        v.title.toLowerCase().includes(q) ||
                        v.module?.title.toLowerCase().includes(q) ||
                        v.module?.course?.title.toLowerCase().includes(q)
                )
            );
        } else {
            setFilteredVideos(videos);
        }
    }, [searchQuery, videos]);

    const fetchVideos = async () => {
        setIsLoading(true);
        try {
            const data = await adminService.getVideos();
            setVideos(data);
            setFilteredVideos(data);
        } catch {
            toast.error("Failed to load video library.");
        } finally {
            setIsLoading(false);
        }
    };

    const fetchCourses = async () => {
        setIsLoadingCourses(true);
        try {
            const data: Course[] = await adminService.getCoursesWithModules();
            setCourses(data);
        } catch {
            toast.error("Failed to load courses.");
        } finally {
            setIsLoadingCourses(false);
        }
    };

    const resetDialog = () => {
        setVideoTitle("");
        setInputMode("link");
        setPastedUrl("");
        setSelectedFile(null);
        setUploadState("idle");
        setUploadProgress(0);
        setUploadedUrl("");
        setSelectedCourseId("");
        setSelectedModuleId("");
    };

    const handleOpenDialog = (open: boolean) => {
        setIsAddVideoOpen(open);
        if (open) {
            resetDialog();
            fetchCourses();
        }
    };

    const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        if (!file.type.startsWith("video/")) {
            toast.error("Please select a video file.");
            return;
        }

        if (file.size > 600 * 1024 * 1024) {
            toast.error("File exceeds the 600 MB limit.");
            return;
        }

        setSelectedFile(file);
        setUploadState("uploading");
        setUploadProgress(0);
        setUploadedUrl("");

        // Auto-fill title from filename if empty
        if (!videoTitle) {
            setVideoTitle(file.name.replace(/\.[^.]+$/, ""));
        }

        try {
            const result = await adminService.uploadToBunny(file, (pct) => {
                setUploadProgress(pct);
            });
            setUploadedUrl(result.url);
            setUploadState("done");
            toast.success("Video uploaded to Bunny CDN — access-controlled");
        } catch {
            setUploadState("error");
            toast.error("Upload failed. Please try again.");
        } finally {
            if (fileInputRef.current) fileInputRef.current.value = "";
        }
    };

    const clearUpload = () => {
        setSelectedFile(null);
        setUploadState("idle");
        setUploadProgress(0);
        setUploadedUrl("");
        if (fileInputRef.current) fileInputRef.current.value = "";
    };

    const handleAddVideo = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        const finalUrl = inputMode === "link" ? pastedUrl.trim() : uploadedUrl;
        if (!finalUrl) {
            toast.error(inputMode === "link" ? "Please paste a video link." : "Please upload a video first.");
            return;
        }
        if (!selectedModuleId) {
            toast.error("Please select a module.");
            return;
        }
        if (!videoTitle.trim()) {
            toast.error("Please enter a video title.");
            return;
        }

        setIsSubmitting(true);
        try {
            await adminService.addVideo({
                title: videoTitle.trim(),
                url: finalUrl,
                moduleId: selectedModuleId,
            });
            toast.success("Video added to library");
            setIsAddVideoOpen(false);
            fetchVideos();
        } catch (error: any) {
            toast.error(error.response?.data?.message || "Failed to add video");
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleTogglePreview = async (video: Video) => {
        setTogglingPreviewId(video.id);
        try {
            await adminService.toggleVideoPreview(video.id, !video.isPreview);
            setVideos((prev) => prev.map((v) => v.id === video.id ? { ...v, isPreview: !video.isPreview } : v));
            toast.success(video.isPreview ? "Removed from free preview" : "Marked as free preview");
        } catch {
            toast.error("Failed to update preview status");
        } finally {
            setTogglingPreviewId(null);
        }
    };

    const handleDelete = async (id: string) => {
        if (!confirm("Are you sure you want to delete this video?")) return;
        try {
            await adminService.deleteVideo(id);
            setVideos((prev) => prev.filter((v) => v.id !== id));
            toast.success("Video deleted");
        } catch {
            toast.error("Failed to delete video");
        }
    };

    const formatBytes = (bytes: number) => {
        if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
        return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
    };

    return (
        <div className="space-y-8">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-[#0F172A]">Video Library</h1>
                    <p className="text-muted-foreground mt-2">Upload and manage course videos.</p>
                </div>

                <Dialog open={isAddVideoOpen} onOpenChange={handleOpenDialog}>
                    <DialogTrigger asChild>
                        <Button className="gap-2">
                            <Upload className="h-4 w-4" />
                            Upload Video
                        </Button>
                    </DialogTrigger>
                    <DialogContent className="sm:max-w-[500px]">
                        <DialogHeader>
                            <DialogTitle>Upload New Video</DialogTitle>
                            <DialogDescription>
                                Upload a video to Bunny CDN (access-controlled) or paste an existing link.
                            </DialogDescription>
                        </DialogHeader>

                        <form onSubmit={handleAddVideo}>
                            <div className="grid gap-5 py-4">

                                {/* Video source: Paste Link or Upload File */}
                                <div className="grid gap-3">
                                    <div className="flex items-center justify-between">
                                        <Label>Video Source</Label>
                                        <div className="flex gap-1 p-1 bg-slate-100 rounded-lg">
                                            <button type="button" onClick={() => setInputMode("link")}
                                                className={`flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-bold transition-all ${inputMode === "link" ? "bg-white shadow-sm text-primary" : "text-slate-500"}`}>
                                                <Link2 className="w-3 h-3" /> Paste Link
                                            </button>
                                            <button type="button" onClick={() => setInputMode("upload")}
                                                className={`flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-bold transition-all ${inputMode === "upload" ? "bg-white shadow-sm text-primary" : "text-slate-500"}`}>
                                                <Upload className="w-3 h-3" /> Upload
                                            </button>
                                        </div>
                                    </div>

                                    {inputMode === "link" && (
                                        <div className="space-y-1.5">
                                            <Input
                                                placeholder="Paste Google Drive, YouTube, or direct video URL..."
                                                value={pastedUrl}
                                                onChange={(e) => {
                                                    setPastedUrl(e.target.value);
                                                    if (!videoTitle && e.target.value) setVideoTitle("Video");
                                                }}
                                                className="h-10"
                                            />
                                            <p className="text-[11px] text-slate-400">Supports: Google Drive share links, YouTube, or any direct video URL</p>
                                        </div>
                                    )}

                                    {inputMode === "upload" && (
                                        <>
                                    <input
                                        ref={fileInputRef}
                                        type="file"
                                        accept="video/*"
                                        className="hidden"
                                        onChange={handleFileSelect}
                                    />

                                    {uploadState === "idle" && (
                                        <button
                                            type="button"
                                            onClick={() => fileInputRef.current?.click()}
                                            className="flex flex-col items-center justify-center gap-3 w-full h-32 rounded-xl border-2 border-dashed border-gray-200 bg-gray-50 hover:border-primary hover:bg-primary/5 transition-all cursor-pointer group"
                                        >
                                            <div className="h-12 w-12 rounded-xl bg-white shadow-sm border border-gray-100 flex items-center justify-center group-hover:border-primary/20 transition-all">
                                                <FileVideo className="h-6 w-6 text-gray-400 group-hover:text-primary transition-colors" />
                                            </div>
                                            <div className="text-center">
                                                <p className="text-sm font-semibold text-gray-600 group-hover:text-primary transition-colors">Click to choose a video</p>
                                                <p className="text-xs text-gray-400 mt-0.5">MP4, MOV, AVI, MKV — max 600MB · Stored on Bunny CDN</p>
                                            </div>
                                        </button>
                                    )}

                                    {uploadState === "uploading" && (
                                        <div className="w-full rounded-xl border border-gray-200 bg-gray-50 p-4 space-y-3">
                                            <div className="flex items-center gap-3">
                                                <div className="h-9 w-9 rounded-lg bg-blue-100 flex items-center justify-center shrink-0">
                                                    <Loader2 className="h-4 w-4 text-blue-600 animate-spin" />
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                    <p className="text-sm font-semibold text-gray-700 truncate">{selectedFile?.name}</p>
                                                    <p className="text-xs text-gray-400">{formatBytes(selectedFile?.size ?? 0)}</p>
                                                </div>
                                                <span className="text-sm font-bold text-primary shrink-0">{uploadProgress}%</span>
                                            </div>
                                            <div className="h-2 w-full rounded-full bg-gray-200 overflow-hidden">
                                                <div
                                                    className="h-full bg-primary rounded-full transition-all duration-300"
                                                    style={{ width: `${uploadProgress}%` }}
                                                />
                                            </div>
                                            <p className="text-xs text-gray-400">Uploading to Bunny CDN…</p>
                                        </div>
                                    )}

                                    {uploadState === "done" && (
                                        <div className="w-full rounded-xl border border-green-200 bg-green-50 p-4">
                                            <div className="flex items-center gap-3">
                                                <div className="h-9 w-9 rounded-lg bg-green-100 flex items-center justify-center shrink-0">
                                                    <CheckCircle2 className="h-5 w-5 text-green-600" />
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                    <p className="text-sm font-semibold text-green-800 truncate">{selectedFile?.name}</p>
                                                    <p className="text-xs text-green-600">Uploaded successfully · {formatBytes(selectedFile?.size ?? 0)}</p>
                                                </div>
                                                <button type="button" onClick={clearUpload} className="text-gray-400 hover:text-gray-600 shrink-0">
                                                    <X className="h-4 w-4" />
                                                </button>
                                            </div>
                                        </div>
                                    )}

                                    {uploadState === "error" && (
                                        <div className="w-full rounded-xl border border-red-200 bg-red-50 p-4">
                                            <div className="flex items-center gap-3">
                                                <div className="h-9 w-9 rounded-lg bg-red-100 flex items-center justify-center shrink-0">
                                                    <X className="h-5 w-5 text-red-600" />
                                                </div>
                                                <div className="flex-1">
                                                    <p className="text-sm font-semibold text-red-800">Upload failed</p>
                                                    <p className="text-xs text-red-600">{selectedFile?.name}</p>
                                                </div>
                                                <Button type="button" variant="outline" size="sm" onClick={clearUpload} className="shrink-0 text-xs h-8">
                                                    Try again
                                                </Button>
                                            </div>
                                        </div>
                                    )}
                                        </>
                                    )}
                                </div>

                                {/* Title — auto-filled from filename */}
                                <div className="grid gap-2">
                                    <Label htmlFor="title">Video Title</Label>
                                    <Input
                                        id="title"
                                        value={videoTitle}
                                        onChange={(e) => setVideoTitle(e.target.value)}
                                        required
                                        placeholder="e.g. Introduction to Python"
                                    />
                                </div>

                                {/* Course */}
                                <div className="grid gap-2">
                                    <Label>Course</Label>
                                    {isLoadingCourses ? (
                                        <div className="flex items-center gap-2 text-sm text-muted-foreground h-10 px-3 border rounded-md">
                                            <Loader2 className="h-4 w-4 animate-spin" /> Loading courses…
                                        </div>
                                    ) : (
                                        <Select
                                            value={selectedCourseId}
                                            onValueChange={(val) => {
                                                setSelectedCourseId(val);
                                                setSelectedModuleId("");
                                            }}
                                        >
                                            <SelectTrigger>
                                                <SelectValue placeholder="Select a course" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {courses.length === 0 ? (
                                                    <SelectItem value="__none__" disabled>
                                                        No courses with modules — add one first
                                                    </SelectItem>
                                                ) : (
                                                    courses.map((c) => (
                                                        <SelectItem key={c.id} value={c.id}>
                                                            {c.title}
                                                        </SelectItem>
                                                    ))
                                                )}
                                            </SelectContent>
                                        </Select>
                                    )}
                                </div>

                                {/* Module */}
                                <div className="grid gap-2">
                                    <Label>Module</Label>
                                    <Select
                                        value={selectedModuleId}
                                        onValueChange={setSelectedModuleId}
                                        disabled={!selectedCourseId || availableModules.length === 0}
                                    >
                                        <SelectTrigger>
                                            <SelectValue
                                                placeholder={
                                                    !selectedCourseId
                                                        ? "Select a course first"
                                                        : availableModules.length === 0
                                                        ? "No modules in this course"
                                                        : "Select a module"
                                                }
                                            />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {availableModules.map((m) => (
                                                <SelectItem key={m.id} value={m.id}>
                                                    {m.title}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>
                            </div>

                            <DialogFooter>
                                <Button
                                    type="submit"
                                    disabled={
                                        isSubmitting ||
                                        !selectedModuleId ||
                                        (inputMode === "link" ? !pastedUrl.trim() : uploadState !== "done")
                                    }
                                >
                                    {isSubmitting
                                        ? <><Loader2 className="h-4 w-4 animate-spin mr-2" /> Saving…</>
                                        : "Add to Library"
                                    }
                                </Button>
                            </DialogFooter>
                        </form>
                    </DialogContent>
                </Dialog>
            </div>

            {/* Video table */}
            <Card>
                <CardHeader className="pb-4">
                    <div className="relative max-w-sm">
                        <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                        <Input
                            type="search"
                            placeholder="Search by title, module or course…"
                            className="pl-8"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                    </div>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Title</TableHead>
                                <TableHead>Course</TableHead>
                                <TableHead>Module</TableHead>
                                <TableHead>Preview</TableHead>
                                <TableHead className="text-right">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {isLoading ? (
                                <TableRow>
                                    <TableCell colSpan={5} className="text-center h-24">
                                        <div className="flex items-center justify-center gap-2 text-muted-foreground">
                                            <Loader2 className="h-4 w-4 animate-spin" /> Loading videos…
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ) : filteredVideos.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={5} className="text-center h-24 text-muted-foreground">
                                        No videos found.
                                    </TableCell>
                                </TableRow>
                            ) : (
                                filteredVideos.map((video) => (
                                    <TableRow key={video.id}>
                                        <TableCell className="font-medium">
                                            <div className="flex items-center gap-2">
                                                <div className="h-8 w-8 rounded bg-blue-100 flex items-center justify-center shrink-0">
                                                    <Play className="h-4 w-4 text-blue-600" />
                                                </div>
                                                {video.title}
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            {video.module?.course?.title ? (
                                                <Badge variant="secondary" className="text-xs">
                                                    {video.module.course.title}
                                                </Badge>
                                            ) : (
                                                <span className="text-muted-foreground text-xs">—</span>
                                            )}
                                        </TableCell>
                                        <TableCell>
                                            {video.module?.title ? (
                                                <Badge variant="outline" className="text-xs">
                                                    {video.module.title}
                                                </Badge>
                                            ) : (
                                                <span className="text-muted-foreground text-xs">—</span>
                                            )}
                                        </TableCell>
                                        <TableCell>
                                            <button
                                                onClick={() => handleTogglePreview(video)}
                                                disabled={togglingPreviewId === video.id}
                                                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-black uppercase tracking-wider transition-all ${
                                                    video.isPreview
                                                        ? "bg-green-100 text-green-700 hover:bg-red-50 hover:text-red-600 border border-green-200 hover:border-red-200"
                                                        : "bg-slate-100 text-slate-500 hover:bg-green-50 hover:text-green-700 border border-slate-200 hover:border-green-200"
                                                }`}
                                            >
                                                {togglingPreviewId === video.id ? (
                                                    <Loader2 className="h-3 w-3 animate-spin" />
                                                ) : video.isPreview ? (
                                                    <><Play className="h-3 w-3" /> Free Preview</>
                                                ) : (
                                                    <><Play className="h-3 w-3" /> Set Preview</>
                                                )}
                                            </button>
                                        </TableCell>
                                        <TableCell className="text-right">
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                className="h-8 w-8 text-red-500 hover:text-red-700 hover:bg-red-50"
                                                onClick={() => handleDelete(video.id)}
                                            >
                                                <Trash className="h-4 w-4" />
                                            </Button>
                                        </TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </div>
    );
}
