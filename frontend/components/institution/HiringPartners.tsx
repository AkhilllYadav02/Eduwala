"use client";

import Image from "next/image";
import { resolveImageUrl } from "@/utils/image";

interface Partner {
    name: string;
    logo: string;
}

interface HiringPartnersProps {
    partners: Partner[];
    id: string;
}

export function HiringPartners({ partners, id }: HiringPartnersProps) {
    if (!partners || partners.length === 0) {
        return null;
    }

    return (
        <section id={id} className="space-y-4">
            <h2 className="details-text text-2xl font-black text-slate-900">Our Hiring Partners</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                {partners.map((partner, index) => (
                    <div key={index} className="flex flex-col items-center justify-center p-4 rounded-2xl border border-slate-100 bg-white">
                        <div className="relative h-16 w-full">
                            <Image src={resolveImageUrl(partner.logo)} alt={partner.name} fill className="object-contain" />
                        </div>
                        <p className="text-sm font-bold text-slate-600 mt-2 text-center">{partner.name}</p>
                    </div>
                ))}
            </div>
        </section>
    );
}