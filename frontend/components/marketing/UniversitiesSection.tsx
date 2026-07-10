"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import institutionService from "@/services/institution.service";
import { useGsapFadeUp } from "@/hooks/useGsapAnimation";
import { Building2 } from "lucide-react";

export function UniversitiesSection() {
    const [institutions, setInstitutions] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const headerRef = useGsapFadeUp();

    useEffect(() => {
        institutionService.getPublicInstitutions()
            .then(data => {
                // Filter institutions that have an id and logo
                const validInsts = data.filter((inst: any) => inst.id && inst.logo);
                setInstitutions(validInsts);
            })
            .catch(() => setInstitutions([]))
            .finally(() => setLoading(false));
    }, []);

    if (loading || institutions.length === 0) return null;

    // Create a smooth continuous marquee by repeating items if necessary
    const displayInsts = institutions.length > 0 ? [...institutions, ...institutions, ...institutions, ...institutions, ...institutions] : [];

    return (
        <section className="py-12 bg-white border-y border-border overflow-hidden">
            <div ref={headerRef} className="container mb-8">
                <div className="flex flex-col items-center text-center space-y-3">
                    <h2 className="text-2xl md:text-3xl font-black text-slate-900">
                        Explore <span className="text-primary">100+ Universities</span>
                    </h2>
                    <div className="h-1.5 w-12 bg-primary rounded-full" />
                    <p className="text-slate-500 text-sm max-w-xl">
                        Discover top universities, click on their logos to view details, programs, and opportunities.
                    </p>
                </div>
            </div>

            <div className="relative flex overflow-hidden group">
                <div className="absolute inset-y-0 left-0 w-24 md:w-40 z-10 bg-gradient-to-r from-white to-transparent pointer-events-none" />
                <div className="absolute inset-y-0 right-0 w-24 md:w-40 z-10 bg-gradient-to-l from-white to-transparent pointer-events-none" />

                <div className="animate-marquee flex items-center gap-8 md:gap-12 py-4 hover:[animation-play-state:paused]">
                    {displayInsts.map((inst, index) => (
                        <Link 
                            key={`${inst.id}-${index}`} 
                            href={`/institutions/${inst.id}`}
                            className="flex-shrink-0 group/logo block transition-transform duration-300 hover:scale-110"
                            title={inst.instituteName || "Institution"}
                        >
                            <div className="relative h-20 w-32 md:h-24 md:w-40 bg-white border border-slate-100 rounded-xl shadow-sm flex items-center justify-center p-4 group-hover/logo:shadow-md transition-shadow">
                                {inst.logo ? (
                                    <Image
                                        src={inst.logo}
                                        alt={inst.instituteName || "University"}
                                        fill
                                        className="object-contain p-2 filter grayscale group-hover/logo:grayscale-0 transition-all duration-300"
                                    />
                                ) : (
                                    <div className="flex flex-col items-center text-slate-300">
                                        <Building2 size={24} />
                                        <span className="text-[10px] mt-1 font-bold">{inst.instituteName}</span>
                                    </div>
                                )}
                            </div>
                        </Link>
                    ))}
                </div>
            </div>
        </section>
    );
}
