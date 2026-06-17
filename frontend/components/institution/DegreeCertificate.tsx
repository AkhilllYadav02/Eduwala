"use client";

import Image from "next/image";
import { GraduationCap } from "lucide-react";
import { resolveImageUrl } from "@/utils/image";

interface CertificateProps {
    imageUrl: string;
    description: string;
    id: string;
}

export function DegreeCertificate({ imageUrl, description, id }: CertificateProps) {
    if (!imageUrl) {
        return null;
    }

    return (
        <section id={id} className="space-y-4">
            <h2 className="details-text text-2xl font-black text-slate-900">Degree & Certificate</h2>
            <div className="p-4 rounded-2xl border border-slate-100 bg-white">
                <div className="relative h-80 w-full mb-4">
                    <Image src={resolveImageUrl(imageUrl)} alt="Degree Certificate" fill className="object-contain rounded-lg" />
                </div>
                <p className="text-center text-slate-500 text-sm">{description}</p>
            </div>
        </section>
    );
}