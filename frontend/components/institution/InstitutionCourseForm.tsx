"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Loader2, Save, X, Upload, Plus, Trash2, GraduationCap, Laptop, BookOpen } from "lucide-react";
import { toast } from "sonner";
import institutionService from "@/services/institution.service";
import { useSession } from "next-auth/react";
import Image from "next/image";

interface InstitutionCourseFormProps {
    initialData?: any;
    onSuccess: () => void;
    onCancel: () => void;
}

export default function InstitutionCourseForm({ initialData, onSuccess, onCancel }: InstitutionCourseFormProps) {
    const { data: session } = useSession();
    const [isLoading, setIsLoading] = useState(false);
    const [isUploading, setIsUploading] = useState(false);
    const [formData, setFormData] = useState({
        title: "",
        shortDesc: "",
        fullDesc: "",
        price: 0,
        duration: "",
        studentsCount: 0,
        rating: 4.5,
        mode: "Online",
        location: "",
        thumbnail: "",
        category: "Other",
        type: "PROGRAM",
        level: "Beginner",
        highlights: [""]
    });

    useEffect(() => {
        if (initialData) {
            setFormData({
                title: initialData.title || "",
                shortDesc: initialData.shortDesc || "",
                fullDesc: initialData.fullDesc || initialData.description || "",
                price: initialData.price || 0,
                duration: initialData.duration || "",
                studentsCount: initialData.studentsCount || 0,
                rating: initialData.rating || 4.5,
                mode: initialData.mode || "Online",
                location: initialData.location || "",
                thumbnail: initialData.thumbnail || "",
                category: initialData.category || "Other",
                type: initialData.type || "PROGRAM",
                level: initialData.level || "Beginner",
                highlights: initialData.highlights || [""]
            });
        }
    }, [initialData]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value, type } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: type === 'number' ? (value === "" ? 0 : parseFloat(value) || 0) : value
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

    const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setIsUploading(true);
        try {
            const accessToken = (session as any)?.user?.accessToken || (session as any)?.accessToken;
            const result = await institutionService.uploadImage(accessToken as string, file);
            setFormData(prev => ({ ...prev, thumbnail: result.url }));
            toast.success("Banner uploaded");
        } catch (error) {
            toast.error("Upload failed");
        } finally {
            setIsUploading(false);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        const accessToken = (session as any)?.user?.accessToken || (session as any)?.accessToken;
        
        if (!accessToken) {
            toast.error("Authentication Error: Please re-login");
            return;
        }
        
        setIsLoading(true);

        try {
            const payload = {
                ...formData,
                price: Number(formData.price),
                studentsCount: Number(formData.studentsCount || 0),
                rating: Number(formData.rating || 4.5),
                description: formData.fullDesc || formData.shortDesc || "No description provided.",
                instructor: session?.user?.name || "Institutional Partner"
            };

            if (initialData?.id) {
                await institutionService.updateCourse(accessToken as string, initialData.id, payload);
                toast.success("Course updated successfully");
            } else {
                await institutionService.createCourse(accessToken as string, payload);
                toast.success("Course submitted for approval");
            }
            onSuccess();
        } catch (error: any) {
            console.error("❌ [CourseForm] Save Failed:", error);
            toast.error(error.response?.data?.message || "Failed to save course");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-10">
            <div className="space-y-8">
                {/* 1. Program/Course Type Selection */}
                <section className="space-y-5 bg-slate-50/50 p-6 rounded-[2rem] border border-slate-100">
                    <div className="flex items-center gap-2 pb-2 border-b border-slate-200">
                        <div className="h-6 w-1 rounded-full bg-indigo-500" />
                        <h3 className="text-sm font-black text-slate-900 uppercase tracking-wider">Classification</h3>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div 
                            className={`p-4 rounded-2xl border-2 transition-all cursor-pointer flex items-center gap-4 ${formData.type === 'PROGRAM' ? 'border-primary bg-primary/5' : 'border-slate-100 bg-white hover:border-slate-200'}`}
                            onClick={() => setFormData(p => ({ ...p, type: 'PROGRAM' }))}
                        >
                            <div className={`p-3 rounded-xl ${formData.type === 'PROGRAM' ? 'bg-primary text-white' : 'bg-slate-100 text-slate-400'}`}>
                                <GraduationCap size={20} />
                            </div>
                            <div>
                                <p className="font-black text-xs uppercase tracking-tight">Academic Program</p>
                                <p className="text-[10px] text-slate-500 font-medium leading-none mt-1">Degrees, Diplomas, Campus-based</p>
                            </div>
                        </div>

                        <div 
                            className={`p-4 rounded-2xl border-2 transition-all cursor-pointer flex items-center gap-4 ${formData.type === 'COURSE' ? 'border-accent bg-accent/5' : 'border-slate-100 bg-white hover:border-slate-200'}`}
                            onClick={() => setFormData(p => ({ ...p, type: 'COURSE' }))}
                        >
                            <div className={`p-3 rounded-xl ${formData.type === 'COURSE' ? 'bg-accent text-white' : 'bg-slate-100 text-slate-400'}`}>
                                <Laptop size={20} />
                            </div>
                            <div>
                                <p className="font-black text-xs uppercase tracking-tight">Skill Course</p>
                                <p className="text-[10px] text-slate-500 font-medium leading-none mt-1">Upskilling, Self-paced, Certificate</p>
                            </div>
                        </div>
                    </div>
                </section>

                {/* 2. Basic Information */}
                <section className="space-y-5">
                    <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
                        <div className="h-6 w-1 rounded-full bg-primary" />
                        <h3 className="text-sm font-black text-slate-900 uppercase tracking-wider">
                            {formData.type === 'PROGRAM' ? 'Program Identity' : 'Course Identity'}
                        </h3>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-2 md:col-span-2">
                            <Label htmlFor="title" className="text-[11px] font-black text-slate-500 uppercase tracking-widest ml-1">
                                {formData.type === 'PROGRAM' ? 'Academic Program Name' : 'Course Title'}
                            </Label>
                            <Input 
                                id="title" 
                                name="title" 
                                value={formData.title} 
                                onChange={handleChange} 
                                placeholder={formData.type === 'PROGRAM' ? "e.g. Master of Business Administration" : "e.g. Advanced Data Science Bootcamp"}
                                className="h-11 bg-slate-50/50 border-slate-200 focus:bg-white rounded-xl font-medium transition-all" 
                                required 
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="category" className="text-[11px] font-black text-slate-500 uppercase tracking-widest ml-1">Disciplinary Domain</Label>
                            <Select value={formData.category} onValueChange={(val) => setFormData(p => ({ ...p, category: val }))}>
                                <SelectTrigger className="h-11 bg-slate-50/50 border-slate-200 focus:bg-white rounded-xl font-medium">
                                    <SelectValue placeholder="Select Category" />
                                </SelectTrigger>
                                <SelectContent className="bg-white border-slate-200 rounded-xl shadow-2xl">
                                    <SelectItem value="Technology" className="rounded-lg">Technology & IT</SelectItem>
                                    <SelectItem value="Management" className="rounded-lg">Business & Management</SelectItem>
                                    <SelectItem value="Marketing" className="rounded-lg">Digital Marketing</SelectItem>
                                    <SelectItem value="Design" className="rounded-lg">Creative Arts & Design</SelectItem>
                                    <SelectItem value="Other" className="rounded-lg">Other Specializations</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="level" className="text-[11px] font-black text-slate-500 uppercase tracking-widest ml-1">Complexity Level</Label>
                            <Select value={formData.level} onValueChange={(val) => setFormData(p => ({ ...p, level: val }))}>
                                <SelectTrigger className="h-11 bg-slate-50/50 border-slate-200 focus:bg-white rounded-xl font-medium">
                                    <SelectValue placeholder="Select Level" />
                                </SelectTrigger>
                                <SelectContent className="bg-white border-slate-200 rounded-xl shadow-2xl">
                                    <SelectItem value="Beginner" className="rounded-lg">Beginner</SelectItem>
                                    <SelectItem value="Intermediate" className="rounded-lg">Intermediate</SelectItem>
                                    <SelectItem value="Advanced" className="rounded-lg">Advanced</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>
                </section>

                {/* 3. Visual Content */}
                <section className="space-y-5">
                    <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
                        <div className="h-6 w-1 rounded-full bg-accent" />
                        <h3 className="text-sm font-black text-slate-900 uppercase tracking-wider">Visual Assets</h3>
                    </div>

                    <div className="space-y-3">
                        <Label className="text-[11px] font-black text-slate-500 uppercase tracking-widest ml-1">Hero Image (16:9)</Label>
                        <div className="relative group aspect-video rounded-[2rem] overflow-hidden bg-slate-50 border-2 border-dashed border-slate-200 hover:border-accent hover:bg-accent/[0.02] flex flex-col items-center justify-center">
                            {formData.thumbnail ? (
                                <>
                                    <Image 
                                        src={formData.thumbnail.startsWith('http') ? formData.thumbnail : `${process.env.NEXT_PUBLIC_API_URL}${formData.thumbnail}`} 
                                        alt="Banner" 
                                        fill 
                                        className="object-cover group-hover:scale-105 transition-transform duration-1000"
                                        unoptimized
                                    />
                                    <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center backdrop-blur-[2px]">
                                        <button 
                                            type="button" 
                                            onClick={() => setFormData(prev => ({ ...prev, thumbnail: "" }))}
                                            className="bg-white text-destructive p-3 rounded-2xl shadow-2xl hover:scale-110 active:scale-95"
                                        >
                                            <X size={20} />
                                        </button>
                                    </div>
                                </>
                            ) : (
                                <div className="text-center p-8 space-y-4">
                                    {isUploading ? (
                                        <Loader2 className="h-10 w-10 animate-spin text-accent mx-auto" />
                                    ) : (
                                        <>
                                            <div className="h-12 w-12 bg-white rounded-2xl shadow-sm border border-slate-100 flex items-center justify-center text-slate-400 group-hover:text-accent mx-auto">
                                                <Upload size={20} />
                                            </div>
                                            <p className="text-[10px] font-black uppercase tracking-widest">Upload Cover</p>
                                        </>
                                    )}
                                    <input type="file" className="absolute inset-0 opacity-0 cursor-pointer" onChange={handleFileUpload} accept="image/*" />
                                </div>
                            )}
                        </div>
                    </div>
                </section>

                {/* 4. Highlights */}
                <section className="space-y-5">
                    <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
                        <div className="h-6 w-1 rounded-full bg-emerald-500" />
                        <h3 className="text-sm font-black text-slate-900 uppercase tracking-wider">Key Highlights</h3>
                    </div>
                    
                    <div className="space-y-3 p-4 bg-slate-50/50 rounded-2xl border border-slate-100">
                        {formData.highlights.map((h, i) => (
                            <div key={i} className="flex gap-2">
                                <Input 
                                    value={h} 
                                    onChange={(e) => updateHighlight(i, e.target.value)} 
                                    placeholder="e.g. Mandatory Industry Internship" 
                                    className="h-10 bg-white" 
                                />
                                {formData.highlights.length > 1 && (
                                    <Button type="button" variant="ghost" size="icon" onClick={() => removeHighlight(i)} className="text-destructive h-10 w-10">
                                        <Trash2 size={16} />
                                    </Button>
                                )}
                            </div>
                        ))}
                        <Button type="button" variant="outline" size="sm" onClick={addHighlight} className="w-full h-10 border-dashed border-2 bg-white gap-2">
                            <Plus size={14} /> Add Highlight
                        </Button>
                    </div>
                </section>

                {/* 5. Descriptions */}
                <section className="space-y-5">
                    <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
                        <div className="h-6 w-1 rounded-full bg-blue-500" />
                        <h3 className="text-sm font-black text-slate-900 uppercase tracking-wider">Description</h3>
                    </div>

                    <div className="space-y-6">
                        <div className="space-y-2">
                            <Label htmlFor="shortDesc" className="text-[11px] font-black text-slate-500 uppercase tracking-widest ml-1">Value Proposition</Label>
                            <Input id="shortDesc" name="shortDesc" value={formData.shortDesc} onChange={handleChange} className="h-11 bg-slate-50/50 rounded-xl" placeholder="Quick summary..." />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="fullDesc" className="text-[11px] font-black text-slate-500 uppercase tracking-widest ml-1">Content</Label>
                            <Textarea id="fullDesc" name="fullDesc" value={formData.fullDesc} onChange={handleChange} className="bg-slate-50/50 rounded-xl min-h-[160px]" placeholder="Detailed description..." required />
                        </div>
                    </div>
                </section>

                {/* 6. Logistics & Pricing */}
                <section className="space-y-5">
                    <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
                        <div className="h-6 w-1 rounded-full bg-amber-500" />
                        <h3 className="text-sm font-black text-slate-900 uppercase tracking-wider">Logistics & Investment</h3>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-2">
                            <Label htmlFor="price" className="text-[11px] font-black text-slate-500 uppercase tracking-widest ml-1">Fee (₹)</Label>
                            <Input id="price" name="price" type="number" value={formData.price} onChange={handleChange} className="h-11 bg-slate-50/50 rounded-xl font-bold text-primary" />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="duration" className="text-[11px] font-black text-slate-500 uppercase tracking-widest ml-1">Duration</Label>
                            <Input id="duration" name="duration" value={formData.duration} onChange={handleChange} className="h-11 bg-slate-50/50 rounded-xl" placeholder="e.g. 6 Months" />
                        </div>

                        {formData.type === 'PROGRAM' && (
                            <>
                                <div className="space-y-2">
                                    <Label htmlFor="mode" className="text-[11px] font-black text-slate-500 uppercase tracking-widest ml-1">Delivery Mode</Label>
                                    <Select value={formData.mode} onValueChange={(val) => setFormData(p => ({ ...p, mode: val }))}>
                                        <SelectTrigger className="h-11 bg-slate-50/50 rounded-xl">
                                            <SelectValue placeholder="Mode" />
                                        </SelectTrigger>
                                        <SelectContent className="bg-white rounded-xl shadow-2xl">
                                            <SelectItem value="Online">Online</SelectItem>
                                            <SelectItem value="Offline">Offline</SelectItem>
                                            <SelectItem value="Hybrid">Hybrid</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>

                                {formData.mode !== "Online" && (
                                    <div className="space-y-2">
                                        <Label htmlFor="location" className="text-[11px] font-black text-slate-500 uppercase tracking-widest ml-1">Campus Location</Label>
                                        <Input id="location" name="location" value={formData.location} onChange={handleChange} className="h-11 bg-slate-50/50 rounded-xl" placeholder="City, State" />
                                    </div>
                                )}
                            </>
                        )}
                    </div>
                </section>
            </div>

            <div className="flex items-center justify-between gap-4 pt-10 border-t border-slate-100">
                <Button variant="ghost" type="button" onClick={onCancel} disabled={isLoading} className="text-[10px] font-black uppercase h-12 px-8 rounded-2xl tracking-widest">Discard</Button>
                <Button className="bg-primary hover:bg-primary-hover text-white font-black text-[10px] uppercase h-12 px-10 rounded-2xl shadow-xl gap-3 transition-all active:scale-95" type="submit" disabled={isLoading || isUploading}>
                    {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save size={16} />}
                    {initialData ? "Apply Changes" : (formData.type === 'PROGRAM' ? "Initialize Program" : "Register Course")}
                </Button>
            </div>
        </form>
    );
}
