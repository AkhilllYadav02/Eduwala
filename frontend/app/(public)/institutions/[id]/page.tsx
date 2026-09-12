"use client";

import { useEffect, useState, useMemo } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import {
    MapPin, Award, ArrowLeft,
    AlertCircle, Loader2
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import institutionService from "@/services/institution.service";
import { EnquiryFormDialog } from "@/components/marketing/EnquiryFormDialog";
import { Rankings } from "@/components/institution/Rankings";
import { resolveImageUrl } from "@/utils/image";
import { Fees } from "@/components/institution/Fees";
import { Benefits } from "@/components/institution/Benefits";
import { DegreeCertificate } from "@/components/institution/DegreeCertificate";
import { HiringPartners } from "@/components/institution/HiringPartners";
import { Faq } from "@/components/institution/Faq";
import { StickyNav } from "@/components/institution/StickyNav";
import Courses from "@/components/institution/Courses";


export default function InstitutionDetailPage() {
    const params = useParams();
    const id = params?.id as string;

    const [institution, setInstitution] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(false);
    const [enquiryOpen, setEnquiryOpen] = useState(false);
    const [enquiryType, setEnquiryType] = useState<"apply" | "counselling" | "eligibility">("apply");
    const [currentBannerIndex, setCurrentBannerIndex] = useState(0);

    useEffect(() => {
        if (!id) return;
        institutionService.getPublicInstitutionById(id)
            .then(setInstitution)
            .catch(() => setError(true))
            .finally(() => setLoading(false));
    }, [id]);

    const bannerImages = useMemo(() => {
        const rawBanner = institution?.banner || "";
        if (!rawBanner) return [] as string[];
        if (rawBanner.startsWith('[') && rawBanner.endsWith(']')) {
            try {
                return JSON.parse(rawBanner) as string[];
            } catch {
                return rawBanner.split(',').map((b: string) => b.trim()).filter(Boolean);
            }
        }
        return rawBanner.split(',').map((b: string) => b.trim()).filter(Boolean);
    }, [institution?.banner]);

    useEffect(() => {
        if (bannerImages.length <= 1) return;
        const interval = setInterval(() => {
            setCurrentBannerIndex((prev) => (prev + 1) % bannerImages.length);
        }, 4500);
        return () => clearInterval(interval);
    }, [bannerImages]);

    const memoizedCourses = useMemo(() => {
        const feesList = institution?.fees || [];
        const coursesList = institution?.courses || [];

        if (feesList.length === 0) {
            return coursesList.map((c: any) => ({ id: c.id, title: c.title || c.name || "" }));
        }

        return feesList.map((f: any, idx: number) => {
            const matched = coursesList.find((c: any) =>
                (c.title || "").toLowerCase().includes((f.program || "").toLowerCase()) ||
                (f.program || "").toLowerCase().includes((c.title || "").toLowerCase())
            );
            return {
                id: matched?.id || coursesList[0]?.id || `none-${idx}`,
                title: f.program || "",
                fallbackId: coursesList[0]?.id
            };
        });
    }, [institution]);

    const openEnquiry = (type: "apply" | "counselling" | "eligibility") => {
        setEnquiryType(type);
        setEnquiryOpen(true);
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
        );
    }

    if (error || !institution) {
        return (
            <div className="min-h-screen flex flex-col items-center justify-center text-center p-6 space-y-4">
                <div className="h-20 w-20 bg-red-50 rounded-full flex items-center justify-center">
                    <AlertCircle className="h-10 w-10 text-red-400" />
                </div>
                <h2 className="text-2xl font-black text-primary">Institution Not Found</h2>
                <p className="text-slate-400 max-w-sm">This institution page is unavailable or has been removed.</p>
                <Link href="/institutions">
                    <Button variant="outline" className="gap-2 rounded-xl font-bold">
                        <ArrowLeft size={14} /> Back to Institutions
                    </Button>
                </Link>
            </div>
        );
    }





    // Dynamically construct the visible sections list
    const visibleSections = [];
    if (institution.description) {
        visibleSections.push({ id: "about", label: "About" });
    }
    const displayCourses = institution.courses?.filter((c: any) => c.title !== 'General Inquiry / Institutional Programs' && c.name !== 'General Inquiry / Institutional Programs') || [];
    if (displayCourses.length > 0) {
        visibleSections.push({ id: "courses", label: "Courses Offered" });
    }
    visibleSections.push({ id: "rankings", label: "Rankings & Accreditations" });
    if (Array.isArray(institution.fees) && institution.fees.length > 0) {
        visibleSections.push({ id: "fees", label: "Fees & Scholarships" });
    }
    if (Array.isArray(institution.benefits) && institution.benefits.length > 0) {
        visibleSections.push({ id: "benefits", label: "Why Join" });
    }

    if (institution.degreeCertificate?.imageUrl) {
        visibleSections.push({ id: "degree-certificate", label: "Degree & Placements" });
    }
    if (Array.isArray(institution.hiringPartners) && institution.hiringPartners.length > 0) {
        visibleSections.push({ id: "hiring-partners", label: "Hiring Partners" });
    }
    if (Array.isArray(institution.faq) && institution.faq.length > 0) {
        visibleSections.push({ id: "faq", label: "FAQ" });
    }

    return (
        <div className="min-h-screen bg-background">
            {/* Back */}
            <div className="container px-4 md:px-6 pt-8">
                <Link href="/institutions" className="inline-flex items-center gap-2 text-sm font-bold text-slate-400 hover:text-primary transition-colors">
                    <ArrowLeft size={14} /> Back to Institutions
                </Link>
            </div>

            {/* Banner + Header */}
            <div className="relative mt-4">
                <div className="h-56 md:h-72 relative overflow-hidden bg-gradient-to-br from-primary/20 to-accent/20">
                    {bannerImages.length > 0 ? (
                        bannerImages.map((src: string, index: number) => (
                            <Image
                                key={src + index}
                                src={resolveImageUrl(src)}
                                alt={institution.instituteName}
                                fill
                                className={`object-cover transition-opacity duration-1000 ease-in-out absolute inset-0 ${index === currentBannerIndex ? "opacity-100 z-10" : "opacity-0 z-0"
                                    }`}
                            />
                        ))
                    ) : (
                        <div className="absolute inset-0 bg-gradient-to-br from-primary/30 via-primary/10 to-accent/20" />
                    )}
                    <div className="absolute inset-0 bg-black/30 z-20" />
                </div>

                <div className="container px-4 md:px-6">
                    <div className="relative z-30 flex flex-col md:flex-row items-center md:items-end gap-4 md:gap-6 pb-6 text-center md:text-left">
                        {/* Logo */}
                        <div className="relative z-30 -mt-12 md:-mt-16 h-24 w-24 md:h-32 md:w-32 rounded-2xl md:rounded-3xl bg-white shadow-xl border-4 border-white overflow-hidden flex items-center justify-center flex-shrink-0">
                            {institution.logo ? (
                                <Image src={resolveImageUrl(institution.logo)} alt="logo" fill className="object-contain p-2 md:p-3" />
                            ) : (
                                <span className="text-primary font-black text-3xl md:text-4xl">
                                    {institution.instituteName?.charAt(0) || "E"}
                                </span>
                            )}
                        </div>

                        <div className="flex-1 space-y-3 md:space-y-2 w-full flex flex-col items-center md:items-start pt-2 md:pt-0">
                            <h1 className="bannerTitle text-2xl sm:text-3xl md:text-4xl font-black text-slate-900 leading-tight">
                                {institution.instituteName}
                            </h1>
                            <div className="flex flex-wrap justify-center md:justify-start gap-2 md:gap-3 text-xs md:text-sm text-slate-500 font-medium">
                                {institution.address && (
                                    <span className="flex items-center gap-1.5">
                                        <MapPin size={13} className="text-primary" /> {institution.address}
                                    </span>
                                )}
                                {institution.courses?.length > 0 && (
                                    <Badge className="bg-primary/10 text-primary border-primary/20 font-bold text-xs">
                                        {[...new Set(institution.courses.map((c: any) => c.mode).filter(Boolean))].join(' / ')}
                                    </Badge>
                                )}
                                {institution.accreditation && (
                                    <span className="flex items-center gap-1.5">
                                        <Award size={13} className="text-accent" /> {institution.accreditation}
                                    </span>
                                )}
                            </div>

                            {/* Floated Accreditations/Rankings Badges */}
                            {Array.isArray(institution.rankings) && institution.rankings.filter((r: any) => r?.imageUrl || r?.image || r?.logo || r?.badgeUrl).length > 0 && (
                                <div className="flex flex-wrap justify-center md:justify-start gap-2 pt-1">
                                    {institution.rankings.filter((r: any) => r?.imageUrl || r?.image || r?.logo || r?.badgeUrl).map((ranking: any, index: number) => {
                                        const imageSrc = ranking.imageUrl || ranking.image || ranking.logo || ranking.badgeUrl;
                                        return (
                                            <div key={index} className="inline-flex items-center gap-2 px-3 py-1 rounded-xl border border-slate-100 bg-white/80 backdrop-blur-sm shadow-sm text-xs font-extrabold text-slate-700" title={`${ranking.source}: ${ranking.rank}`}>
                                                <div className="relative h-5 w-5 flex-shrink-0">
                                                    <Image src={resolveImageUrl(imageSrc)} alt={ranking.source} fill className="object-contain" />
                                                </div>
                                                <span className="text-slate-800">{ranking.source} {ranking.rank}</span>
                                            </div>
                                        );
                                    })}
                                </div>
                            )}

                            {/* CTAs — mobile */}
                            <div className="flex flex-col gap-2 w-full sm:w-auto sm:min-w-[300px] md:hidden pt-4">
                                <Button
                                    onClick={() => openEnquiry("apply")}
                                    className="w-full rounded-xl bg-primary text-white font-black py-5 shadow-lg shadow-primary/20 hover:bg-primary/90 text-sm"
                                >
                                    Apply Now
                                </Button>
                                <div className="grid grid-cols-2 gap-2 w-full">
                                    <Button
                                        onClick={() => openEnquiry("counselling")}
                                        variant="outline"
                                        className="w-full rounded-xl font-black border-primary/30 text-primary hover:bg-primary/5 py-4 text-[11px] sm:text-xs"
                                    >
                                        Book Counselling
                                    </Button>
                                    <Button
                                        onClick={() => openEnquiry("eligibility")}
                                        variant="outline"
                                        className="w-full rounded-xl font-black border-slate-200 text-slate-600 hover:border-primary hover:text-primary py-4 text-[11px] sm:text-xs"
                                    >
                                        Check Eligibility
                                    </Button>
                                </div>
                            </div>
                        </div>

                        {/* CTAs — desktop */}
                        <div className="hidden md:flex flex-col lg:flex-row gap-3 flex-shrink-0 mb-1 lg:mb-0">
                            <Button
                                onClick={() => openEnquiry("apply")}
                                className="banner-btn h-12 rounded-2xl bg-primary text-white font-black px-8 shadow-lg shadow-primary/20 hover:bg-primary/90 text-sm"
                            >
                                Apply Now
                            </Button>
                            <div className="flex gap-3">
                                <Button
                                    onClick={() => openEnquiry("counselling")}
                                    variant="outline"
                                    className="h-12 rounded-2xl font-black border-primary/30 text-primary hover:bg-primary/5 px-6"
                                >
                                    Counselling
                                </Button>
                                <Button
                                    onClick={() => openEnquiry("eligibility")}
                                    variant="outline"
                                    className="h-12 rounded-2xl font-black border-slate-200 text-slate-600 hover:border-primary hover:text-primary px-6"
                                >
                                    Eligibility
                                </Button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Main content */}
            <div className="container px-4 md:px-6 py-10">
                <div className="grid gap-10 lg:grid-cols-[280px_1fr]">
                    {/* Left column (Sticky Nav) */}
                    <div className="hidden lg:block sticky top-6 z-10 bg-background/95">
                        <StickyNav sections={visibleSections} />
                    </div>

                    {/* Right column (Content) */}
                    <div className="space-y-12">
                        {institution.description && (
                            <section id="about" className="space-y-4">
                                <h2 className="details-text text-2xl font-black text-slate-900">About the Institute</h2>
                                <p className="text-slate-600 leading-relaxed text-base whitespace-pre-line">
                                    {institution.description}
                                </p>
                            </section>
                        )}

                        <Courses courses={displayCourses} />
                        <Rankings rankings={institution.rankings} accreditation={institution.accreditation} id="rankings" />
                        <Fees fees={institution.fees} id="fees" />
                        <Benefits benefits={institution.benefits} id="benefits" />
                        <DegreeCertificate
                            imageUrl={institution.degreeCertificate?.imageUrl}
                            description={institution.degreeCertificate?.description}
                            id="degree-certificate"
                        />
                        <HiringPartners partners={institution.hiringPartners} id="hiring-partners" />
                        <Faq faqs={institution.faq} id="faq" />
                    </div>
                </div>
            </div>

            <EnquiryFormDialog
                isOpen={enquiryOpen}
                onClose={() => setEnquiryOpen(false)}
                enquiryType={enquiryType}
                institutionId={institution.id}
                institutionName={institution.instituteName}
                courses={memoizedCourses}
            />
        </div>
    );
}
