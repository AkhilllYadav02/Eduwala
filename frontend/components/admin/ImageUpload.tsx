"use client";

import { useState, useRef } from "react";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Upload, X, Loader2 } from "lucide-react";
import { toast } from "sonner";
import adminService from "@/services/admin.service";

import { resolveImageUrl } from "@/utils/image";

interface ImageUploadProps {
    value: string;
    onChange: (val: string) => void;
    label: string;
    hint?: string;
    placeholder?: string;
    className?: string;
}

export function ImageUpload({
    value,
    onChange,
    label,
    hint,
    placeholder = "Upload image...",
    className = ""
}: ImageUploadProps) {
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [isUploading, setIsUploading] = useState(false);

    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        // Validation
        if (!file.type.startsWith('image/')) {
            toast.error("Please upload an image file");
            return;
        }

        setIsUploading(true);
        try {
            const result = await adminService.uploadImage(file);
            // Save ONLY the relative path (e.g., /uploads/image.png)
            onChange(result.url); 
            toast.success("Image uploaded successfully");
        } catch (error) {
            console.error("Upload failed", error);
            toast.error("Failed to upload image");
        } finally {
            setIsUploading(false);
            if (fileInputRef.current) fileInputRef.current.value = "";
        }
    };

    return (
        <div className={`space-y-2 ${className}`}>
            <div className="flex items-center justify-between">
                <Label className="text-xs font-bold uppercase tracking-wider text-gray-400">{label}</Label>
                {hint && <span className="text-[10px] font-medium text-gray-400 italic">{hint}</span>}
            </div>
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
                    accept="image/*"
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
                <div className="mt-2 p-3 rounded-lg bg-gray-50 border border-dashed border-gray-200 flex flex-col items-center gap-2">
                    <Image
                        src={resolveImageUrl(value)}
                        alt="Preview"
                        width={200}
                        height={96}
                        className="max-h-24 max-w-full object-contain rounded-md"
                        onError={(e) => {
                            (e.target as HTMLImageElement).src = "/assets/placeholder-blog.jpg";
                        }}
                    />
                </div>
            )}
        </div>
    );
}