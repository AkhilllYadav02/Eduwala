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
import { Info, Loader2, Save, Plus, Trash2, UserCircle2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { VideoUpload } from "./VideoUpload";
import adminService from "@/services/admin.service";
import { ImageUpload } from "@/components/admin/ImageUpload";
import { CoursePageConfigForm } from "./CoursePageConfigForm";

interface CourseFormProps {
    initialData?: any;
    isEditing?: boolean;
}

export default function CourseForm({ initialData, isEditing = false }: CourseFormProps) {
    const router = useRouter();
    const [isLoading, setIsLoading] = useState(false);
    const [categories, setCategories] = useState<{ id: string; name: string }[]>([]);
    const [formData, setFormData] = useState({
        title: "",
        description: "",
        price: 0,
        category: "",
        instructor: "",
        thumbnail: "",
        duration: "",
        videoUrl: "",
        published: false,
        type: "COURSE",
        level: "Beginner",
        highlights: [""],
        mentorName: "",
        mentorBio: "",
        mentorImage: "",
        pageConfig: {} as any,
    });

    useEffect(() => {
        adminService.getCategories()
            .then((data) => setCategories(Array.isArray(data) ? data : []))
            .catch(() => { });
    }, []);

    useEffect(() => {
        if (initialData) {
            setFormData({
                title: initialData.title || "",
                description: initialData.description || "",
                price: initialData.price || 0,
                category: initialData.category || "",
                instructor: initialData.instructor || "",
                thumbnail: initialData.thumbnail || "",
                duration: initialData.duration || "",
                videoUrl: initialData.videoUrl || "",
                published: initialData.published || false,
                type: initialData.type || "COURSE",
                level: initialData.level || "Beginner",
                highlights: initialData.highlights?.length ? initialData.highlights : [""],
                mentorName: initialData.mentorName || "",
                mentorBio: initialData.mentorBio || "",
                mentorImage: initialData.mentorImage || "",
                pageConfig: initialData.pageConfig || {},
            });
        }
    }, [initialData]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value, type } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: type === 'number' ? (parseFloat(value) || 0) : value
        }));
    };

    const addHighlight = () => {
        setFormData(prev => ({ ...prev, highlights: [...prev.highlights, ""] }));
    };

    const removeHighlight = (index: number) => {
        setFormData(prev => ({
            ...prev,
            highlights: prev.highlights.filter((_, i) => i !== index)
        }));
    };

    const updateHighlight = (index: number, value: string) => {
        const newHighlights = [...formData.highlights];
        newHighlights[index] = value;
        setFormData(prev => ({ ...prev, highlights: newHighlights }));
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

            <div className="grid gap-6">
                <div className="grid gap-2">
                    <Label htmlFor="title" className="text-sm font-bold uppercase tracking-wider text-slate-500">Course Title</Label>
                    <Input
                        id="title"
                        name="title"
                        placeholder="e.g. Advanced React Patterns"
                        value={formData.title}
                        onChange={handleChange}
                        required
                        className="h-11"
                    />
                </div>

                <div className="grid gap-2">
                    <Label htmlFor="description" className="text-sm font-bold uppercase tracking-wider text-slate-500">Description</Label>
                    <Textarea
                        id="description"
                        name="description"
                        placeholder="Course detailed description..."
                        value={formData.description}
                        onChange={handleChange}
                        required
                        className="min-h-[120px]"
                    />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="grid gap-2">
                        <Label htmlFor="type" className="text-sm font-bold uppercase tracking-wider text-slate-500">Course Type</Label>
                        <Select
                            value={formData.type}
                            onValueChange={(val) => setFormData(p => ({ ...p, type: val }))}
                        >
                            <SelectTrigger className="h-11">
                                <SelectValue placeholder="Select Type" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="COURSE">Self-Paced Course</SelectItem>
                                <SelectItem value="TEST_PREP">Test Preparation</SelectItem>
                                <SelectItem value="CERTIFICATION">Certification Program</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="grid gap-2">
                        <Label htmlFor="level" className="text-sm font-bold uppercase tracking-wider text-slate-500">Difficulty Level</Label>
                        <Select
                            value={formData.level}
                            onValueChange={(val) => setFormData(p => ({ ...p, level: val }))}
                        >
                            <SelectTrigger className="h-11">
                                <SelectValue placeholder="Select Level" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="Beginner">Beginner</SelectItem>
                                <SelectItem value="Intermediate">Intermediate</SelectItem>
                                <SelectItem value="Advanced">Advanced</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="grid gap-2">
                        <Label htmlFor="price" className="text-sm font-bold uppercase tracking-wider text-slate-500">Price (₹)</Label>
                        <Input
                            id="price"
                            name="price"
                            type="number"
                            min="0"
                            value={formData.price}
                            onChange={handleChange}
                            required
                            className="h-11 font-bold text-primary"
                        />
                    </div>
                    <div className="grid gap-2">
                        <Label htmlFor="category" className="text-sm font-bold uppercase tracking-wider text-slate-500">Category</Label>
                        <Select
                            value={formData.category}
                            onValueChange={(val) => setFormData(p => ({ ...p, category: val }))}
                        >
                            <SelectTrigger className="h-11">
                                {formData.category
                                    ? <span className="text-sm">{formData.category}</span>
                                    : <SelectValue placeholder="Select Category" />
                                }
                            </SelectTrigger>
                            <SelectContent>
                                {categories.length === 0 ? (
                                    <SelectItem value="_loading" disabled>Loading categories...</SelectItem>
                                ) : (
                                    categories.map((cat) => (
                                        <SelectItem key={cat.id} value={cat.name}>{cat.name}</SelectItem>
                                    ))
                                )}
                            </SelectContent>
                        </Select>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="grid gap-2">
                        <Label htmlFor="instructor" className="text-sm font-bold uppercase tracking-wider text-slate-500">Instructor Name</Label>
                        <Input
                            id="instructor"
                            name="instructor"
                            placeholder="e.g. John Doe"
                            value={formData.instructor}
                            onChange={handleChange}
                            required
                            className="h-11"
                        />
                    </div>
                    <div className="grid gap-2">
                        <Label htmlFor="duration" className="text-sm font-bold uppercase tracking-wider text-slate-500">Course Duration</Label>
                        <Input
                            id="duration"
                            name="duration"
                            placeholder="e.g. 10h 30m"
                            value={formData.duration}
                            onChange={handleChange}
                            className="h-11"
                        />
                    </div>
                </div>

                <div className="grid gap-4 bg-slate-50/50 p-4 rounded-xl border border-slate-100">
                    <Label className="text-sm font-bold uppercase tracking-wider text-slate-500">Course Highlights</Label>
                    <div className="space-y-3">
                        {formData.highlights.map((highlight, index) => (
                            <div key={index} className="flex gap-2">
                                <Input
                                    placeholder="e.g. 24/7 Support, Lifetime Access..."
                                    value={highlight}
                                    onChange={(e) => updateHighlight(index, e.target.value)}
                                    className="flex-1 h-10 bg-white"
                                />
                                {formData.highlights.length > 1 && (
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="icon"
                                        onClick={() => removeHighlight(index)}
                                        className="h-10 w-10 text-destructive hover:bg-destructive/10 hover:text-destructive rounded-lg"
                                    >
                                        <Trash2 className="h-4 w-4" />
                                    </Button>
                                )}
                            </div>
                        ))}
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={addHighlight}
                            className="w-full h-10 border-dashed border-2 gap-2 text-muted-foreground hover:text-primary hover:border-primary/50 bg-white"
                        >
                            <Plus className="h-4 w-4" /> Add Highlight
                        </Button>
                    </div>
                </div>

                {/* Mentor Details */}
                <div className="grid gap-4 bg-slate-50/50 p-4 rounded-xl border border-slate-100">
                    <div className="flex items-center gap-2">
                        <UserCircle2 className="h-4 w-4 text-slate-400" />
                        <Label className="text-sm font-bold uppercase tracking-wider text-slate-500">Mentor Details</Label>
                    </div>
                    <div className="grid gap-3">
                        <div className="grid gap-2">
                            <Label htmlFor="mentorName" className="text-xs font-bold text-slate-400">Mentor Name</Label>
                            <Input
                                id="mentorName"
                                name="mentorName"
                                placeholder="e.g. Priyanshu Singh"
                                value={formData.mentorName}
                                onChange={handleChange}
                                className="h-10 bg-white"
                            />
                        </div>
                        <div className="grid gap-2">
                            <Label htmlFor="mentorBio" className="text-xs font-bold text-slate-400">Mentor Bio</Label>
                            <Textarea
                                id="mentorBio"
                                name="mentorBio"
                                placeholder="Brief description of the mentor's background and expertise..."
                                value={formData.mentorBio}
                                onChange={handleChange}
                                className="min-h-[80px] bg-white"
                            />
                        </div>
                        <div className="grid gap-2">
                            <Label htmlFor="mentorImage" className="text-xs font-bold text-slate-400">Mentor Photo URL</Label>
                            <Input
                                id="mentorImage"
                                name="mentorImage"
                                placeholder="https://drive.google.com/file/d/... or Cloudinary URL"
                                value={formData.mentorImage}
                                onChange={handleChange}
                                className="h-10 bg-white"
                            />
                            <p className="text-[11px] text-slate-400">Google Drive: share the file publicly, then paste the link. Drive links are auto-converted to direct image URLs.</p>
                        </div>
                    </div>
                </div>

                <div className="grid gap-4">
                    <ImageUpload
                        label="Course Thumbnail"
                        hint="Recommended: 1280x720 (16:9)"
                        value={formData.thumbnail}
                        onChange={(val) => setFormData(prev => ({ ...prev, thumbnail: val }))}
                        placeholder="Upload or enter thumbnail URL"
                    />
                </div>

                <div className="grid gap-4">
                    <VideoUpload
                        label="Course Preview Video"
                        value={formData.videoUrl || ""}
                        onChange={(val) => setFormData(prev => ({ ...prev, videoUrl: val }))}
                        placeholder="Upload or enter video URL"
                    />
                </div>

                <CoursePageConfigForm 
                    value={formData.pageConfig} 
                    onChange={(val) => setFormData(prev => ({ ...prev, pageConfig: val }))} 
                />

                <div className="flex items-center justify-between rounded-xl border bg-slate-50/30 p-4">
                    <div className="space-y-0.5">
                        <Label className="text-base font-bold text-slate-700">Publish Course</Label>
                        <p className="text-sm text-muted-foreground font-medium">
                            Make this course visible to students immediately.
                        </p>
                    </div>
                    <Switch
                        checked={formData.published}
                        onCheckedChange={(checked) => setFormData(prev => ({ ...prev, published: checked }))}
                    />
                </div>
            </div>

            <div className="flex justify-end gap-4 pt-6 border-t">
                <Button variant="outline" type="button" onClick={() => router.back()} className="h-11 px-8 rounded-xl font-bold uppercase tracking-wider text-xs">
                    Cancel
                </Button>
                <Button type="submit" disabled={isLoading} className="h-11 px-10 rounded-xl font-bold uppercase tracking-wider text-xs gap-2 shadow-lg shadow-primary/20">
                    {isLoading ? (
                        <>
                            <Loader2 className="h-4 w-4 animate-spin" /> {isEditing ? "Updating..." : "Creating..."}
                        </>
                    ) : (
                        <>
                            <Save className="h-4 w-4" /> {isEditing ? "Update Platform Course" : "Launch Platform Course"}
                        </>
                    )}
                </Button>
            </div>
        </form>
    );
}
