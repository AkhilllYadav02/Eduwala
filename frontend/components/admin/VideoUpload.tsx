"use client";

import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { X, Loader2, Upload, Link2, ExternalLink } from "lucide-react";
import { toast } from "sonner";
import adminService from "@/services/admin.service";

interface VideoUploadProps {
    value: string;
    onChange: (val: string) => void;
    label: string;
    placeholder?: string;
    className?: string;
}

function detectSource(url: string): "gdrive" | "youtube" | "cloudinary" | "bunny" | "other" {
    if (!url) return "other";
    if (url.includes("drive.google.com")) return "gdrive";
    if (url.includes("youtube.com") || url.includes("youtu.be")) return "youtube";
    if (url.includes("cloudinary.com")) return "cloudinary";
    if (url.startsWith("/courses/") || url.includes("b-cdn.net") || url.includes("mediadelivery.net") || url.includes("bunnycdn.com")) return "bunny";
    return "other";
}

function getEmbedUrl(url: string): string | null {
    const driveMatch = url.match(/drive\.google\.com\/file\/d\/([^/]+)/);
    if (driveMatch) return `https://drive.google.com/file/d/${driveMatch[1]}/preview`;
    const ytMatch = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([^&?/]+)/);
    if (ytMatch) return `https://www.youtube.com/embed/${ytMatch[1]}`;
    if (url.includes("mediadelivery.net") || url.includes("bunnycdn.com")) return url;
    return null;
}

const SOURCE_LABELS: Record<string, { label: string; color: string }> = {
    gdrive:     { label: "Google Drive", color: "text-blue-600 bg-blue-50 border-blue-200" },
    youtube:    { label: "YouTube",      color: "text-red-600 bg-red-50 border-red-200" },
    cloudinary: { label: "Cloudinary",   color: "text-indigo-600 bg-indigo-50 border-indigo-200" },
    bunny:      { label: "Bunny CDN",    color: "text-orange-600 bg-orange-50 border-orange-200" },
    other:      { label: "Direct URL",   color: "text-slate-600 bg-slate-50 border-slate-200" },
};

export function VideoUpload({
    value,
    onChange,
    label,
    placeholder = "Paste Google Drive, YouTube, or Cloudinary URL...",
    className = ""
}: VideoUploadProps) {
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [isUploading, setIsUploading] = useState(false);
    const [tab, setTab] = useState<"link" | "upload">("link");
    const [localPreviewUrl, setLocalPreviewUrl] = useState<string | null>(null);

    const displayUrl = localPreviewUrl || value;
    const source = detectSource(displayUrl);
    const embedUrl = displayUrl ? getEmbedUrl(displayUrl) : null;
    const sourceInfo = SOURCE_LABELS[source];

    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        if (!file.type.startsWith("video/")) {
            toast.error("Please upload a video file");
            return;
        }
        if (file.size > 2000 * 1024 * 1024) {
            toast.error("Video file is too large (max 2GB)");
            return;
        }
        setIsUploading(true);
        try {
            const result = await adminService.uploadToBunny(file, (pct) => {
                // future: expose progress
            });
            onChange(result.url);
            if (result.previewUrl) {
                setLocalPreviewUrl(result.previewUrl);
            }
            toast.success("Video uploaded to Bunny CDN — access-controlled");
            setTab("link");
        } catch {
            toast.error("Upload failed. Try pasting a link instead.");
        } finally {
            setIsUploading(false);
            if (fileInputRef.current) fileInputRef.current.value = "";
        }
    };

    return (
        <div className={`space-y-3 ${className}`}>
            <Label className="text-xs font-bold uppercase tracking-wider text-gray-400">{label}</Label>

            {/* Tab switcher */}
            <div className="flex gap-1 p-1 bg-slate-100 rounded-lg w-fit">
                <button
                    type="button"
                    onClick={() => setTab("link")}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-bold transition-all ${
                        tab === "link" ? "bg-white shadow-sm text-primary" : "text-slate-500 hover:text-slate-700"
                    }`}
                >
                    <Link2 className="w-3.5 h-3.5" /> Paste Link
                </button>
                <button
                    type="button"
                    onClick={() => setTab("upload")}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-bold transition-all ${
                        tab === "upload" ? "bg-white shadow-sm text-primary" : "text-slate-500 hover:text-slate-700"
                    }`}
                >
                    <Upload className="w-3.5 h-3.5" /> Upload File
                </button>
            </div>

            {tab === "link" ? (
                <div className="space-y-2">
                    <div className="relative">
                        {value?.startsWith('/courses/') ? (
                            <div className="flex items-center gap-2 h-10 px-3 rounded-lg border border-orange-200 bg-orange-50 text-orange-700 font-medium text-sm">
                                <span>Bunny CDN Video Attached</span>
                                <span className="text-xs opacity-70 truncate flex-1">({value})</span>
                            </div>
                        ) : (
                            <Input
                                placeholder={placeholder}
                                value={value}
                                onChange={(e) => onChange(e.target.value)}
                                className="pr-10 font-medium h-10 rounded-lg border-gray-200"
                            />
                        )}
                        {value && (
                            <button
                                type="button"
                                onClick={() => {
                                    onChange("");
                                    setLocalPreviewUrl(null);
                                }}
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-destructive bg-white/80 p-0.5 rounded-full"
                            >
                                <X className="w-4 h-4" />
                            </button>
                        )}
                    </div>
                    <p className="text-[11px] text-slate-400 font-medium">
                        Supports: Google Drive share links, YouTube links, or any direct video URL
                    </p>
                </div>
            ) : (
                <div>
                    <input
                        type="file"
                        ref={fileInputRef}
                        className="hidden"
                        accept="video/*"
                        onChange={handleFileChange}
                    />
                    <button
                        type="button"
                        disabled={isUploading}
                        onClick={() => fileInputRef.current?.click()}
                        className="w-full h-24 rounded-xl border-2 border-dashed border-slate-200 hover:border-primary/50 hover:bg-primary/5 transition-all flex flex-col items-center justify-center gap-2 text-slate-400 hover:text-primary disabled:opacity-50"
                    >
                        {isUploading ? (
                            <>
                                <Loader2 className="w-5 h-5 animate-spin" />
                                <span className="text-xs font-bold">Uploading to Bunny CDN...</span>
                            </>
                        ) : (
                            <>
                                <Upload className="w-5 h-5" />
                                <span className="text-xs font-bold">Click to upload video</span>
                                <span className="text-[10px]">Stored securely on Bunny CDN — max 2GB</span>
                            </>
                        )}
                    </button>
                </div>
            )}

            {/* Preview */}
            {value && (
                <div className="rounded-xl border border-slate-100 overflow-hidden bg-slate-50">
                    <div className="flex items-center justify-between px-4 py-2.5 border-b border-slate-100">
                        <span className={`text-[10px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full border ${sourceInfo.color}`}>
                            {sourceInfo.label}
                        </span>
                        <button
                            type="button"
                            onClick={() => window.open(displayUrl, "_blank")}
                            className="text-slate-400 hover:text-primary transition-colors"
                            title="Open in new tab"
                        >
                            <ExternalLink className="w-4 h-4" />
                        </button>
                    </div>
                    {embedUrl ? (
                        <iframe
                            src={embedUrl}
                            className="w-full aspect-video"
                            allow="autoplay; fullscreen"
                            allowFullScreen
                            title="Video preview"
                        />
                    ) : (
                        <video
                            src={displayUrl}
                            controls
                            className="w-full aspect-video bg-black"
                            preload="metadata"
                        />
                    )}
                </div>
            )}
        </div>
    );
}