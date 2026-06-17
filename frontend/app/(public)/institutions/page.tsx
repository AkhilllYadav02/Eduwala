"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Search, MapPin, BookOpen, Globe, Building2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import institutionService from "@/services/institution.service";

export default function InstitutionsPage() {
    const [institutions, setInstitutions] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [modeFilter, setModeFilter] = useState("All");

    useEffect(() => {
        institutionService.getPublicInstitutions()
            .then(setInstitutions)
            .catch(() => setInstitutions([]))
            .finally(() => setLoading(false));
    }, []);

    const modes = ["All", "Online", "Offline", "Hybrid"];

    const filtered = institutions.filter((inst) => {
        const matchSearch =
            inst.instituteName?.toLowerCase().includes(search.toLowerCase()) ||
            inst.address?.toLowerCase().includes(search.toLowerCase());
        const courseModes = (inst.courses || []).map((c: any) => c.mode).filter(Boolean);
        const matchMode = modeFilter === "All" || courseModes.includes(modeFilter);
        return matchSearch && matchMode;
    });

    const getFirstBanner = (bannerField: string) => {
        if (!bannerField) return "";
        if (bannerField.startsWith('[') && bannerField.endsWith(']')) {
            try {
                const parsed = JSON.parse(bannerField);
                if (Array.isArray(parsed) && parsed.length > 0) {
                    return parsed[0];
                }
            } catch (e) {
                // fallback
            }
        }
        const split = bannerField.split(',').map((b: string) => b.trim()).filter(Boolean);
        return split[0] || "";
    };

    return (
        <div className="min-h-screen bg-background">
            {/* Hero */}
            <div className="bg-background border-b border-gray-100 py-20 relative overflow-hidden">
                <div className="absolute inset-0 mesh-bg opacity-20 -z-10" />
                <div className="container px-4 md:px-6 text-center space-y-6">
                    <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-[10px] font-black uppercase tracking-widest">
                        <Building2 size={12} /> Institution Directory
                    </div>
                    <h1 className="text-4xl md:text-6xl font-black text-primary tracking-tight leading-[1.1]">
                        Find Your Perfect <span className="text-accent">Institution</span>
                    </h1>
                    <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                        Discover top institutions, compare programs, fees, and career outcomes — all in one place.
                    </p>

                    {/* Search */}
                    <div className="max-w-xl mx-auto relative">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 h-5 w-5" />
                        <Input
                            placeholder="Search by institution name or location..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="h-14 pl-12 rounded-2xl border-slate-200 bg-white shadow-sm text-base font-medium"
                        />
                    </div>

                    {/* Mode Filter */}
                    <div className="flex flex-wrap gap-2 justify-center">
                        {modes.map((m) => (
                            <button
                                key={m}
                                onClick={() => setModeFilter(m)}
                                className={`px-4 py-2 rounded-full text-xs font-black uppercase tracking-wider transition-all border ${modeFilter === m
                                        ? "bg-primary text-white border-primary shadow-md"
                                        : "bg-white text-slate-500 border-slate-200 hover:border-primary hover:text-primary"
                                    }`}
                            >
                                {m}
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            {/* Grid */}
            <div className="container px-4 md:px-6 py-16">
                {loading ? (
                    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                        {[1, 2, 3, 4, 5, 6].map((i) => (
                            <div key={i} className="h-72 bg-slate-100 animate-pulse rounded-3xl" />
                        ))}
                    </div>
                ) : filtered.length === 0 ? (
                    <div className="text-center py-24 space-y-4">
                        <div className="h-20 w-20 bg-slate-100 rounded-2xl mx-auto flex items-center justify-center">
                            <Building2 size={32} className="text-slate-300" />
                        </div>
                        <h3 className="text-xl font-black text-slate-900">No institutions found</h3>
                        <p className="text-slate-400">Try adjusting your search or filters.</p>
                    </div>
                ) : (
                    <>
                        <p className="text-sm text-slate-400 font-medium mb-6">
                            Showing <span className="text-slate-900 font-bold">{filtered.length}</span> institution{filtered.length !== 1 ? "s" : ""}
                        </p>
                        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                            {filtered.map((inst) => {
                                const bannerUrl = getFirstBanner(inst.banner);
                                const parsedFees = (() => {
                                    if (!inst.fees) return [];
                                    try {
                                        return typeof inst.fees === 'string' ? JSON.parse(inst.fees) : inst.fees;
                                    } catch (e) {
                                        return [];
                                    }
                                })();
                                const totalCoursesCount = Math.max(
                                    parsedFees.length,
                                    inst.courses?.length || 0,
                                    inst.courseCount || 0
                                );

                                return (
                                    <Link key={inst.id} href={`/institutions/${inst.id}`} className="group block">
                                        <Card className="overflow-hidden border border-slate-100 rounded-3xl shadow-sm hover:shadow-xl transition-all duration-300 hover:-translate-y-1 bg-white h-full">
                                            {/* Banner */}
                                            <div className="relative h-40 bg-gradient-to-br from-primary/20 to-accent/20 overflow-hidden">
                                                {bannerUrl ? (
                                                    <Image
                                                        src={bannerUrl}
                                                        alt={inst.instituteName}
                                                        fill
                                                        className="object-cover group-hover:scale-105 transition-transform duration-500"
                                                    />
                                                ) : (
                                                    <div className="absolute inset-0 bg-gradient-to-br from-primary/30 to-accent/20" />
                                                )}
                                                <div className="absolute inset-0 bg-black/10" />
                                                {/* Logo */}
                                                <div className="absolute bottom-4 left-4 h-14 w-14 rounded-2xl bg-white shadow-lg border border-white overflow-hidden flex items-center justify-center">
                                                    {inst.logo ? (
                                                        <Image src={inst.logo} alt="logo" fill className="object-contain p-1" />
                                                    ) : (
                                                        <span className="text-primary font-black text-lg">
                                                            {inst.instituteName?.charAt(0) || "E"}
                                                        </span>
                                                    )}
                                                </div>
                                                {inst.courses?.length > 0 && (
                                                    <div className="absolute top-3 right-3">
                                                        <Badge className="bg-white/90 text-primary text-[10px] font-black uppercase tracking-wider border-0 shadow-sm">
                                                            {[...new Set(inst.courses.map((c: any) => c.mode).filter(Boolean))].join(' / ')}
                                                        </Badge>
                                                    </div>
                                                )}
                                            </div>

                                            <CardContent className="p-5 space-y-3">
                                                <div>
                                                    <h3 className="font-black text-slate-900 text-lg leading-tight group-hover:text-primary transition-colors">
                                                        {inst.instituteName}
                                                    </h3>
                                                    {inst.address && (
                                                        <div className="flex items-center gap-1.5 text-slate-400 text-xs font-medium mt-1">
                                                            <MapPin size={11} />
                                                            <span>{inst.address}</span>
                                                        </div>
                                                    )}
                                                </div>

                                                {inst.description && (
                                                    <p className="text-slate-500 text-sm leading-relaxed line-clamp-2">
                                                        {inst.description}
                                                    </p>
                                                )}

                                                <div className="flex items-center justify-between pt-2 border-t border-slate-50">
                                                    <div className="flex items-center gap-1.5 text-xs font-bold text-slate-500">
                                                        <BookOpen size={12} className="text-primary" />
                                                        <span>{totalCoursesCount} Course{totalCoursesCount !== 1 ? "s" : ""}</span>
                                                    </div>
                                                    <span className="text-[10px] font-black text-primary uppercase tracking-wider group-hover:underline">
                                                        View Details →
                                                    </span>
                                                </div>
                                            </CardContent>
                                        </Card>
                                    </Link>
                                );
                            })}
                        </div>
                    </>
                )}
            </div>
        </div>
    );
}