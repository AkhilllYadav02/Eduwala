"use client";

import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Video, X, Loader2, Upload, PlayCircle } from "lucide-react";
import { toast } from "sonner";
import adminService from "@/services/admin.service";

interface VideoUploadProps {
    value: string;
    onChange: (val: string) => void;
    label: string;
    placeholder?: string;
    className?: string;
}

export function VideoUpload({
    value,
    onChange,
    label,
    placeholder = "Upload video...",
    className = ""
}: VideoUploadProps) {
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [isUploading, setIsUploading] = useState(false);
    const [uploadProgress, setUploadProgress] = useState(0);

    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        // Validation
        if (!file.type.startsWith('video/')) {
            toast.error("Please upload a video file");
            return;
        }

        // Limit size to 600MB
        if (file.size > 600 * 1024 * 1024) {
            toast.error("Video file is too large (max 600MB)");
            return;
        }

        setIsUploading(true);
        setUploadProgress(0);

        try {
            // Note: adminService.uploadVideo currently doesn't support progress tracking 
            // but we can simulate or just show a loader
            const result = await adminService.uploadVideo(file);
            const baseUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";
            const fullUrl = `${baseUrl}${result.url}`;
            onChange(fullUrl);
            toast.success("Video uploaded successfully");
        } catch (error) {
            console.error("Upload failed", error);
            toast.error("Failed to upload video");
        } finally {
            setIsUploading(false);
            if (fileInputRef.current) fileInputRef.current.value = "";
        }
    };

    const getFullVideoUrl = (path: string) => {
        if (!path) return "";
        return path; // Now always a full URL
    };

    return (
        <div className={`space-y-2 ${className}`}>
            <Label className="text-xs font-bold uppercase tracking-wider text-gray-400">{label}</Label>
            <div className="flex gap-3">
                <div className="relative flex-1">
                    <Input
                        placeholder={placeholder}
                        value={value}
                        onChange={(e) => onChange(e.target.value)}
                        className="pr-10 font-medium h-10 rounded-lg border-gray-200"
                    />
                    {value && (
                        <button
                            type="button"
                            onClick={() => onChange("")}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-destructive"
                        >
                            <X className="w-4 h-4" />
                        </button>
                    )}
                </div>
                <input
                    type="file"
                    ref={fileInputRef}
                    className="hidden"
                    accept="video/*"
                    onChange={handleFileChange}
                />
                <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    disabled={isUploading}
                    onClick={() => fileInputRef.current?.click()}
                    className="shrink-0 h-10 w-10 border-dashed border-2 hover:border-primary hover:text-primary transition-all rounded-lg"
                >
                    {isUploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
                </Button>
            </div>

            {value && (
                <div className="mt-2 p-4 rounded-lg bg-slate-50 border border-dashed border-slate-200 flex items-center gap-4">
                    <div className="w-12 h-12 rounded-lg bg-indigo-100 flex items-center justify-center text-indigo-600 shrink-0">
                        <PlayCircle className="w-6 h-6" />
                    </div>
                    <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-slate-900 truncate">{value.split('/').pop()}</p>
                        <p className="text-xs text-slate-500 truncate">{getFullVideoUrl(value)}</p>
                    </div>
                    <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="text-indigo-600 hover:text-indigo-700 hover:bg-indigo-50"
                        onClick={() => window.open(getFullVideoUrl(value), '_blank')}
                    >
                        Preview
                    </Button>
                </div>
            )}

            {isUploading && (
                <div className="text-xs text-indigo-600 animate-pulse font-medium">
                    Uploading video... this may take a moment.
                </div>
            )}
        </div>
    );
}
