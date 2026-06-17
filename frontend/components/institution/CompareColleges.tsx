"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Building2, ChevronRight, HelpCircle } from "lucide-react";
import institutionService from "@/services/institution.service";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { resolveImageUrl } from "@/utils/image";

interface CompareCollegesProps {
    currentInstitution: any;
    id?: string;
}

export function CompareColleges({ currentInstitution, id }: CompareCollegesProps) {
    const [compareList, setCompareList] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        institutionService.getPublicInstitutions()
            .then((res: any[]) => {
                if (Array.isArray(res)) {
                    // Filter out current college
                    const others = res.filter((item) => item.id !== currentInstitution.id);
                    // Select up to 2 others (preferably same mode, location or just the first two)
                    const matches = others.slice(0, 2);
                    setCompareList(matches);
                }
            })
            .catch(() => {})
            .finally(() => setLoading(false));
    }, [currentInstitution]);

    if (loading) {
        return (
            <div className="h-40 flex items-center justify-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
        );
    }

    if (compareList.length === 0) return null;

    const allColleges = [currentInstitution, ...compareList];

    return (
        <section id={id} className="space-y-6">
            <div className="space-y-2">
                <h2 className="details-text text-2xl font-black text-slate-900">Compare Institutions</h2>
                <p className="text-slate-500 text-sm">See how this institution compares with other recommended colleges.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {allColleges.map((college, idx) => {
                    const isCurrent = college.id === currentInstitution.id;
                    const courseModes = [...new Set((college.courses || []).map((c: any) => c.mode).filter(Boolean))];
                    
                    const parsedFees = (() => {
                        if (!college.fees) return [];
                        try {
                            return typeof college.fees === 'string' ? JSON.parse(college.fees) : college.fees;
                        } catch (e) {
                            return [];
                        }
                    })();
                    const totalCoursesCount = Math.max(
                        parsedFees.length,
                        college.courses?.length || 0,
                        college.courseCount || 0
                    );

                    return (
                        <Card 
                            key={college.id} 
                            className={`rounded-3xl overflow-hidden border transition-all ${
                                isCurrent 
                                    ? "border-primary ring-2 ring-primary/20 bg-primary/5/10" 
                                    : "border-slate-100 hover:border-slate-200 bg-white"
                             }`}
                        >
                            <div className="relative h-28 bg-gradient-to-r from-slate-100 to-slate-200">
                                {college.banner ? (
                                    <Image src={resolveImageUrl(college.banner)} alt={college.instituteName} fill className="object-cover" />
                                ) : (
                                    <div className="absolute inset-0 bg-gradient-to-br from-primary/10 to-accent/10" />
                                )}
                                <div className="absolute inset-0 bg-black/10" />
                                {isCurrent && (
                                    <Badge className="absolute top-3 right-3 bg-primary text-white border-0 font-bold uppercase tracking-wider text-[9px] px-2.5 py-1">
                                        Current College
                                    </Badge>
                                )}
                                <div className="absolute -bottom-6 left-4 h-14 w-14 rounded-2xl bg-white shadow-md border-2 border-white overflow-hidden flex items-center justify-center">
                                    {college.logo ? (
                                        <Image src={resolveImageUrl(college.logo)} alt="logo" fill className="object-contain p-1" />
                                    ) : (
                                        <span className="text-primary font-black text-lg">
                                            {college.instituteName?.charAt(0) || "E"}
                                        </span>
                                    )}
                                </div>
                            </div>

                            <CardContent className="pt-8 p-5 space-y-4">
                                <div className="space-y-1">
                                    <h3 className="font-bold text-slate-900 line-clamp-1">
                                        {college.instituteName}
                                    </h3>
                                    <p className="text-xs text-slate-400 font-medium">
                                        {college.address || "Location unspecified"}
                                    </p>
                                </div>

                                <div className="divide-y divide-slate-100/80 text-sm">
                                    <div className="py-2.5 flex justify-between items-center">
                                        <span className="text-slate-400 text-xs font-semibold">MODE</span>
                                        <span className="font-bold text-slate-800 text-xs uppercase tracking-wide">
                                            {courseModes.join(" / ") || "Online"}
                                        </span>
                                    </div>
                                    <div className="py-2.5 flex justify-between items-center">
                                        <span className="text-slate-400 text-xs font-semibold">COURSES</span>
                                        <span className="font-bold text-slate-800 text-xs">
                                            {totalCoursesCount} Offered
                                        </span>
                                    </div>
                                    <div className="py-2.5 flex justify-between items-center">
                                        <span className="text-slate-400 text-xs font-semibold">DEADLINE</span>
                                        <span className="font-bold text-slate-800 text-xs">
                                            {college.admissionDeadline || "Apply Soon"}
                                        </span>
                                    </div>
                                    <div className="py-2.5 flex justify-between items-center">
                                        <span className="text-slate-400 text-xs font-semibold">ACCREDITATION</span>
                                        <span className="font-bold text-slate-800 text-xs line-clamp-1 max-w-[150px] text-right">
                                            {college.accreditation || "ISO Certified"}
                                        </span>
                                    </div>
                                </div>

                                {!isCurrent && (
                                    <Link href={`/institutions/${college.id}`}>
                                        <button className="w-full mt-2 bg-slate-50 hover:bg-primary hover:text-white text-slate-700 rounded-xl py-2.5 text-xs font-bold transition-all flex items-center justify-center gap-1.5 border border-slate-100">
                                            View Profile <ChevronRight size={14} />
                                        </button>
                                    </Link>
                                )}
                            </CardContent>
                        </Card>
                    );
                })}
            </div>
        </section>
    );
}
