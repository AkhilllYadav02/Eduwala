"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Search, Upload, Play, Trash, Cloud, Loader2, Plus } from "lucide-react";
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

interface Video {
    id: string;
    title: string;
    url: string;
    moduleId: string;
    size?: number;
    duration?: number;
    platform?: string; // Optional if backend returns it or we derive it
}

export default function VideoLibraryPage() {
    const [videos, setVideos] = useState<Video[]>([]);
    const [filteredVideos, setFilteredVideos] = useState<Video[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState("");

    // Add Video State
    const [isAddVideoOpen, setIsAddVideoOpen] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        fetchVideos();
    }, []);

    useEffect(() => {
        if (searchQuery) {
            const lowerQuery = searchQuery.toLowerCase();
            const filtered = videos.filter(video =>
                video.title.toLowerCase().includes(lowerQuery) ||
                video.moduleId.toLowerCase().includes(lowerQuery)
            );
            setFilteredVideos(filtered);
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
        } catch (error) {
            console.error("Failed to fetch videos", error);
            toast.error("Failed to load video library.");
        } finally {
            setIsLoading(false);
        }
    };

    const handleAddVideo = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setIsSubmitting(true);
        const formData = new FormData(e.currentTarget);

        const videoData = {
            title: formData.get("title") as string,
            url: formData.get("url") as string,
            moduleId: formData.get("moduleId") as string,
            size: formData.get("size") ? parseInt(formData.get("size") as string) : undefined,
            duration: formData.get("duration") ? parseInt(formData.get("duration") as string) : undefined,
        };

        try {
            await adminService.addVideo(videoData);
            toast.success("Video added successfully");
            setIsAddVideoOpen(false);
            fetchVideos();
        } catch (error: any) {
            console.error("Failed to add video", error);
            toast.error(error.response?.data?.message || "Failed to add video");
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleDelete = async (id: string) => {
        if (!confirm("Are you sure you want to delete this video?")) return;
        try {
            await adminService.deleteVideo(id);
            setVideos(prev => prev.filter(v => v.id !== id));
            toast.success("Video deleted");
        } catch (error) {
            console.error("Failed to delete video", error);
            toast.error("Failed to delete video");
        }
    };

    return (
        <div className="space-y-8">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-[#0F172A]">Video Library</h1>
                    <p className="text-muted-foreground mt-2">Manage course video assets centrally.</p>
                </div>
                <Dialog open={isAddVideoOpen} onOpenChange={setIsAddVideoOpen}>
                    <DialogTrigger asChild>
                        <Button className="gap-2">
                            <Upload className="h-4 w-4" />
                            Add Video
                        </Button>
                    </DialogTrigger>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>Add New Video</DialogTitle>
                            <DialogDescription>
                                Add a video reference to the library.
                            </DialogDescription>
                        </DialogHeader>
                        <form onSubmit={handleAddVideo}>
                            <div className="grid gap-4 py-4">
                                <div className="grid gap-2">
                                    <Label htmlFor="title">Title</Label>
                                    <Input id="title" name="title" required placeholder="Video Title" />
                                </div>
                                <div className="grid gap-2">
                                    <Label htmlFor="url">Video URL</Label>
                                    <Input id="url" name="url" required placeholder="https://..." />
                                </div>
                                <div className="grid gap-2">
                                    <Label htmlFor="moduleId">Module ID</Label>
                                    <Input id="moduleId" name="moduleId" required placeholder="Associated Module ID" />
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="grid gap-2">
                                        <Label htmlFor="size">Size (MB)</Label>
                                        <Input id="size" name="size" type="number" placeholder="Optional" />
                                    </div>
                                    <div className="grid gap-2">
                                        <Label htmlFor="duration">Duration (sec)</Label>
                                        <Input id="duration" name="duration" type="number" placeholder="Optional" />
                                    </div>
                                </div>
                            </div>
                            <DialogFooter>
                                <Button type="submit" disabled={isSubmitting}>
                                    {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : "Add Video"}
                                </Button>
                            </DialogFooter>
                        </form>
                    </DialogContent>
                </Dialog>
            </div>

            <Card>
                <CardHeader className="pb-4">
                    <div className="flex items-center gap-4">
                        <div className="relative flex-1 max-w-sm">
                            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                            <Input
                                type="search"
                                placeholder="Search videos by title or module..."
                                className="pl-8"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                            />
                        </div>
                    </div>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Title</TableHead>
                                <TableHead>Module ID</TableHead>
                                <TableHead>Size</TableHead>
                                <TableHead>Preview</TableHead>
                                <TableHead className="text-right">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {isLoading ? (
                                <TableRow>
                                    <TableCell colSpan={5} className="text-center h-24">
                                        <div className="flex items-center justify-center gap-2 text-muted-foreground">
                                            <Loader2 className="h-4 w-4 animate-spin" /> Loading videos...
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
                                                <div className="h-8 w-8 rounded bg-blue-100 flex items-center justify-center">
                                                    <Play className="h-4 w-4 text-blue-600" />
                                                </div>
                                                {video.title}
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <Badge variant="outline" className="font-mono text-xs">
                                                {video.moduleId}
                                            </Badge>
                                        </TableCell>
                                        <TableCell>{video.size ? `${video.size} MB` : '-'}</TableCell>
                                        <TableCell>
                                            <a href={video.url} target="_blank" rel="noopener noreferrer" className="text-blue-500 hover:underline text-sm flex items-center gap-1">
                                                View <Cloud className="h-3 w-3" />
                                            </a>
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
