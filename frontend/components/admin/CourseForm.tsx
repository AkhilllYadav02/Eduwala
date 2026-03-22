"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Info, Loader2, Save } from "lucide-react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { VideoUpload } from "./VideoUpload";
import adminService from "@/services/admin.service";
import { ImageUpload } from "@/components/admin/ImageUpload";

interface CourseFormProps {
    initialData?: any;
    isEditing?: boolean;
}

export default function CourseForm({ initialData, isEditing = false }: CourseFormProps) {
    const router = useRouter();
    const [isLoading, setIsLoading] = useState(false);
    const [formData, setFormData] = useState({
        title: "",
        description: "",
        price: 0,
        category: "",
        instructor: "",
        thumbnail: "",
        duration: "",
        videoUrl: "",
        published: false
    });

    useEffect(() => {
        if (initialData) {
            setFormData({
                title: initialData.title || "",
                description: initialData.description || "",
                price: initialData.price || 0,
                category: initialData.category || "Development",
                instructor: initialData.instructor || "",
                thumbnail: initialData.thumbnail || "",
                duration: initialData.duration || "",
                videoUrl: initialData.videoUrl || "",
                published: initialData.published || false
            });
        }
    }, [initialData]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value, type } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: type === 'number' ? parseFloat(value) : value
        }));
    };

    const handleSelectChange = (value: string) => {
        setFormData(prev => ({ ...prev, category: value }));
    };

    const handleSwitchChange = (checked: boolean) => {
        setFormData(prev => ({ ...prev, published: checked }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);

        try {
            if (isEditing && initialData?.id) {
                await adminService.updateCourse(initialData.id, formData);
                toast.success("Course updated successfully");
            } else {
                await adminService.createCourse(formData);
                toast.success("Course created successfully");
            }
            router.push("/admin/courses");
            router.refresh();
        } catch (error: any) {
            console.error("Failed to save course", error);
            toast.error(error.response?.data?.message || "Failed to save course");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-6 max-w-2xl bg-white p-6 rounded-xl shadow-sm border">
            {!isEditing && (
                <div className="bg-blue-50 border-l-4 border-blue-400 p-4 mb-6">
                    <div className="flex">
                        <div className="flex-shrink-0">
                            <Info className="h-5 w-5 text-blue-400" />
                        </div>
                        <div className="ml-3">
                            <p className="text-sm text-blue-700">
                                <strong>Tip:</strong> Create the course first with basic details and a thumbnail. You&apos;ll be able to upload videos and build the curriculum (sections & lessons) on the next step!
                            </p>
                        </div>
                    </div>
                </div>
            )}
            <div className="grid gap-4">
                <div className="grid gap-2">
                    <Label htmlFor="title">Course Title</Label>
                    <Input
                        id="title"
                        name="title"
                        placeholder="e.g. Advanced React Patterns"
                        value={formData.title}
                        onChange={handleChange}
                        required
                    />
                </div>

                <div className="grid gap-2">
                    <Label htmlFor="description">Description</Label>
                    <Textarea
                        id="description"
                        name="description"
                        placeholder="Course detailed description..."
                        value={formData.description}
                        onChange={handleChange}
                        required
                        className="min-h-[100px]"
                    />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="grid gap-2">
                        <Label htmlFor="price">Price (₹)</Label>
                        <Input
                            id="price"
                            name="price"
                            type="number"
                            min="0"
                            value={formData.price}
                            onChange={handleChange}
                            required
                        />
                    </div>
                    <div className="grid gap-2">
                        <Label htmlFor="category">Category</Label>
                        <Select
                            value={formData.category}
                            onValueChange={handleSelectChange}
                        >
                            <SelectTrigger>
                                <SelectValue placeholder="Select Category" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="Development">Development</SelectItem>
                                <SelectItem value="Design">Design</SelectItem>
                                <SelectItem value="Marketing">Marketing</SelectItem>
                                <SelectItem value="Business">Business</SelectItem>
                                <SelectItem value="IT & Software">IT & Software</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                </div>

                <div className="grid gap-2">
                    <Label htmlFor="instructor">Instructor Name</Label>
                    <Input
                        id="instructor"
                        name="instructor"
                        placeholder="e.g. John Doe"
                        value={formData.instructor}
                        onChange={handleChange}
                        required
                    />
                </div>

                <div className="grid gap-2">
                    <Label htmlFor="duration">Course Duration</Label>
                    <Input
                        id="duration"
                        name="duration"
                        placeholder="e.g. 10h 30m"
                        value={formData.duration}
                        onChange={handleChange}
                    />
                </div>



                <div className="grid gap-2">
                    <ImageUpload
                        label="Course Thumbnail"
                        hint="Recommended: 1280x720 (16:9)"
                        value={formData.thumbnail}
                        onChange={(val) => setFormData(prev => ({ ...prev, thumbnail: val }))}
                        placeholder="Upload or enter thumbnail URL"
                    />
                </div>

                <div className="grid gap-2">
                    <VideoUpload
                        label="Course Video"
                        value={formData.videoUrl || ""}
                        onChange={(val) => setFormData(prev => ({ ...prev, videoUrl: val }))}
                        placeholder="Upload or enter video URL"
                    />
                </div>

                <div className="flex items-center justify-between rounded-lg border p-4">
                    <div className="space-y-0.5">
                        <Label className="text-base">Publish Course</Label>
                        <p className="text-sm text-muted-foreground">
                            Make this course visible to students immediately.
                        </p>
                    </div>
                    <Switch
                        checked={formData.published}
                        onCheckedChange={handleSwitchChange}
                    />
                </div>
            </div>

            <div className="flex justify-end gap-4 pt-4">
                <Button variant="outline" type="button" onClick={() => router.back()}>
                    Cancel
                </Button>
                <Button type="submit" disabled={isLoading} className="gap-2">
                    {isLoading ? (
                        <>
                            <Loader2 className="h-4 w-4 animate-spin" /> {isEditing ? "Updating..." : "Creating..."}
                        </>
                    ) : (
                        <>
                            <Save className="h-4 w-4" /> {isEditing ? "Update Course" : "Create Course"}
                        </>
                    )}
                </Button>
            </div>
        </form>
    );
}
