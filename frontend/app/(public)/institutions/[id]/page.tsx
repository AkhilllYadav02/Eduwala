"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import {
    MapPin, Phone, Mail, Globe, BookOpen, Award, Briefcase,
    GraduationCap, Clock, CheckCircle2, Building2, ArrowLeft,
    CalendarDays, FileText, AlertCircle, Loader2, ChevronRight,
    PlayCircle
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { toast } from "sonner";
import institutionService from "@/services/institution.service";
import { EnquiryFormDialog } from "@/components/marketing/EnquiryFormDialog";

export default function InstitutionDetailPage() {
    const params = useParams();
    const router = useRouter();
    const id = params?.id as string;

    const [institution, setInstitution] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(false);
    const [enquiryOpen, setEnquiryOpen] = useState(false);
    const [enquiryType, setEnquiryType] = useState<"apply" | "counselling" | "eligibility">("apply");

    useEffect(() => {
        if (!id) return;
        institutionService.getPublicInstitutionById(id)
            .then(setInstitution)
            .catch(() => setError(true))
            .finally(() => setLoading(false));
    }, [id]);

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

    const whatYouLearnItems = institution.whatYouLearn
        ? institution.whatYouLearn.split("\n").filter(Boolean)
        : [];
    const careerItems = institution.careerOpportunities
        ? institution.careerOpportunities.split("\n").filter(Boolean)
        : [];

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
                    {institution.banner ? (
                        <Image src={institution.banner} alt={institution.instituteName} fill className="object-cover" />
                    ) : (
                        <div className="absolute inset-0 bg-gradient-to-br from-primary/30 via-primary/10 to-accent/20" />
                    )}
                    <div className="absolute inset-0 bg-black/30" />
                </div>

                <div className="container px-4 md:px-6">
                    <div className="relative -mt-16 flex flex-col md:flex-row md:items-end gap-6 pb-6">
                        {/* Logo */}
                        <div className="h-28 w-28 rounded-3xl bg-white shadow-2xl border-4 border-white overflow-hidden flex items-center justify-center flex-shrink-0">
                            {institution.logo ? (
                                <Image src={institution.logo} alt="logo" fill className="object-contain p-2" />
                            ) : (
                                <span className="text-primary font-black text-3xl">
                                    {institution.instituteName?.charAt(0) || "E"}
                                </span>
                            )}
                        </div>

                        <div className="flex-1 space-y-2">
                            <h1 className="bannerTitle text-3xl md:text-4xl font-black text-slate-900 leading-tight">
                                {institution.instituteName}
                            </h1>
                            <div className="flex flex-wrap gap-3 text-sm text-slate-500 font-medium">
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
                        </div>

                        {/* CTAs — desktop */}
                        <div className="hidden md:flex gap-3 flex-shrink-0">
                            <Button
                                onClick={() => openEnquiry("apply")}
                                className="banner-btn rounded-2xl bg-primary text-white font-black px-6 shadow-lg shadow-primary/20 hover:bg-primary/90"
                            >
                                Apply Now
                            </Button>
                            <Button
                                onClick={() => openEnquiry("counselling")}
                                variant="outline"
                                className="rounded-2xl font-black border-primary/30 text-primary hover:bg-primary/5"
                            >
                                Book Counselling
                            </Button>
                            <Button
                                onClick={() => openEnquiry("eligibility")}
                                variant="outline"
                                className="rounded-2xl font-black border-slate-200 text-slate-600 hover:border-primary hover:text-primary"
                            >
                                Check Eligibility
                            </Button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Main content */}
            <div className="container px-4 md:px-6 py-10">
                <div className="grid gap-10 lg:grid-cols-[1fr_360px]">
                    {/* Left column */}
                    <div className="space-y-12">
                        {/* About */}
                        {institution.description && (
                            <section className="space-y-4">
                                <h2 className="details-text text-2xl font-black text-slate-900">About the Institute</h2>
                                <p className="text-slate-600 leading-relaxed text-base whitespace-pre-line">
                                    {institution.description}
                                </p>
                            </section>
                        )}

                        {/* What you will learn */}
                        {whatYouLearnItems.length > 0 && (
                            <section className="space-y-4">
                                <h2 className="details-text text-2xl font-black text-slate-900">What You Will Learn</h2>
                                <div className="grid sm:grid-cols-2 gap-3">
                                    {whatYouLearnItems.map((item: string, i: number) => (
                                        <div key={i} className="flex gap-3 p-4 rounded-2xl border border-slate-100 bg-white">
                                            <CheckCircle2 size={18} className="text-accent mt-0.5 flex-shrink-0" />
                                            <span className="text-slate-600 text-sm font-medium">{item}</span>
                                        </div>
                                    ))}
                                </div>
                            </section>
                        )}

                        {/* Courses offered */}
                        {institution.courses?.length > 0 && (
                            <section className="space-y-4">
                                <h2 className="details-text text-2xl font-black text-slate-900">Courses Offered</h2>
                                <div className="space-y-3">
                                    {institution.courses.map((course: any) => (
                                        <Link key={course.id} href={`/courses/${course.id}`} className="group block">
                                            <div className="flex items-center justify-between p-5 rounded-2xl border border-slate-100 bg-white hover:border-primary/30 hover:shadow-md transition-all">
                                                <div className="flex items-center gap-4">
                                                    <div className="h-12 w-12 rounded-2xl bg-primary/10 flex items-center justify-center">
                                                        <PlayCircle size={20} className="text-primary" />
                                                    </div>
                                                    <div>
                                                        <p className="font-bold text-slate-900 group-hover:text-primary transition-colors">
                                                            {course.title}
                                                        </p>
                                                        <div className="flex items-center gap-3 mt-1 text-xs text-slate-400 font-medium">
                                                            {course.duration && <span className="flex items-center gap-1"><Clock size={10} />{course.duration}</span>}
                                                            {course.mode && <Badge variant="outline" className="text-[10px] font-bold py-0 h-4">{course.mode}</Badge>}
                                                            {course.level && <span>{course.level}</span>}
                                                        </div>
                                                    </div>
                                                </div>
                                                <div className="text-right flex-shrink-0">
                                                    <p className="font-black text-primary text-lg">₹{course.price?.toLocaleString()}</p>
                                                    <ChevronRight size={16} className="text-slate-300 ml-auto mt-1 group-hover:text-primary transition-colors" />
                                                </div>
                                            </div>
                                        </Link>
                                    ))}
                                </div>
                            </section>
                        )}

                        {/* Placement details */}
                        {institution.placementDetails && (
                            <section className="space-y-4">
                                <h2 className="details-text text-2xl font-black text-slate-900">Placement & Support</h2>
                                <p className="text-slate-600 leading-relaxed whitespace-pre-line">{institution.placementDetails}</p>
                            </section>
                        )}

                        {/* Career opportunities */}
                        {careerItems.length > 0 && (
                            <section className="space-y-4">
                                <h2 className="details-text text-2xl font-black text-slate-900">Career Opportunities</h2>
                                <div className="flex flex-wrap gap-2">
                                    {careerItems.map((item: string, i: number) => (
                                        <span key={i} className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-accent/10 text-accent font-bold text-sm border border-accent/20">
                                            <Briefcase size={12} /> {item}
                                        </span>
                                    ))}
                                </div>
                            </section>
                        )}

                        {/* Certifications */}
                        {institution.certifications && (
                            <section className="space-y-4">
                                <h2 className="details-text text-2xl font-black text-slate-900">Certifications</h2>
                                <p className="text-slate-600 leading-relaxed whitespace-pre-line">{institution.certifications}</p>
                            </section>
                        )}
                    </div>

                    {/* Right sidebar */}
                    <div className="space-y-6">
                        {/* CTA Card */}
                        <Card className="border border-slate-100 rounded-3xl shadow-xl shadow-primary/5 bg-white sticky top-6">
                            <CardContent className="p-6 space-y-4">
                                <h3 className="font-black text-slate-900 text-lg">Get Started Today</h3>

                                <Button
                                    onClick={() => openEnquiry("apply")}
                                    className="banner-btn w-full h-12 rounded-2xl bg-primary text-white font-black text-sm shadow-lg shadow-primary/20 hover:bg-primary/90"
                                >
                                    Apply Now
                                </Button>
                                <Button
                                    onClick={() => openEnquiry("counselling")}
                                    variant="outline"
                                    className="w-full h-12 rounded-2xl font-black border-primary/30 text-primary hover:bg-primary/5 text-sm"
                                >
                                    Book Counselling
                                </Button>
                                <Button
                                    onClick={() => openEnquiry("eligibility")}
                                    variant="outline"
                                    className="w-full h-12 rounded-2xl font-black border-slate-200 text-slate-600 hover:border-primary hover:text-primary text-sm"
                                >
                                    Check Eligibility
                                </Button>

                                <div className="border-t border-slate-100" />

                                {/* Quick info */}
                                <div className="space-y-3 text-sm">
                                    {institution.admissionDeadline && (
                                        <div className="flex items-start gap-3 text-slate-600">
                                            <CalendarDays size={15} className="text-primary mt-0.5 flex-shrink-0" />
                                            <div>
                                                <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Admission Deadline</p>
                                                <p className="font-bold">{institution.admissionDeadline}</p>
                                            </div>
                                        </div>
                                    )}
                                    {institution.mode && (
                                        <div className="flex items-start gap-3 text-slate-600">
                                            <Globe size={15} className="text-primary mt-0.5 flex-shrink-0" />
                                            <div>
                                                <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Mode</p>
                                                <p className="font-bold">{institution.mode}</p>
                                            </div>
                                        </div>
                                    )}
                                    {institution.contactNumber && (
                                        <div className="flex items-start gap-3 text-slate-600">
                                            <Phone size={15} className="text-primary mt-0.5 flex-shrink-0" />
                                            <div>
                                                <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Phone</p>
                                                <p className="font-bold">{institution.contactNumber}</p>
                                            </div>
                                        </div>
                                    )}
                                    {institution.email && (
                                        <div className="flex items-start gap-3 text-slate-600">
                                            <Mail size={15} className="text-primary mt-0.5 flex-shrink-0" />
                                            <div>
                                                <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Email</p>
                                                <p className="font-bold break-all">{institution.email}</p>
                                            </div>
                                        </div>
                                    )}
                                    {institution.website && (
                                        <div className="flex items-start gap-3 text-slate-600">
                                            <Globe size={15} className="text-primary mt-0.5 flex-shrink-0" />
                                            <div>
                                                <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Website</p>
                                                <a href={institution.website} target="_blank" rel="noopener noreferrer" className="font-bold text-primary hover:underline break-all">
                                                    {institution.website}
                                                </a>
                                            </div>
                                        </div>
                                    )}
                                    {institution.brochureUrl && (
                                        <a
                                            href={institution.brochureUrl}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="flex items-center gap-2 mt-2 text-sm font-bold text-accent hover:underline"
                                        >
                                            <FileText size={14} /> Download Brochure
                                        </a>
                                    )}
                                </div>
                            </CardContent>
                        </Card>

                        {/* Accreditation & Certifications */}
                        {(institution.accreditation || institution.certifications) && (
                            <Card className="border border-slate-100 rounded-3xl bg-white">
                                <CardContent className="p-6 space-y-3">
                                    <h3 className="font-black text-slate-900 flex items-center gap-2">
                                        <Award size={16} className="text-accent" /> Credentials
                                    </h3>
                                    {institution.accreditation && (
                                        <div>
                                            <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Accreditation</p>
                                            <p className="text-sm font-medium text-slate-600 mt-1">{institution.accreditation}</p>
                                        </div>
                                    )}
                                    {institution.certifications && (
                                        <div>
                                            <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Certifications</p>
                                            <p className="text-sm font-medium text-slate-600 mt-1">{institution.certifications}</p>
                                        </div>
                                    )}
                                </CardContent>
                            </Card>
                        )}
                    </div>
                </div>
            </div>

            {/* Mobile CTA bar */}
            <div className="lg:hidden fixed bottom-0 left-0 right-0 bg-white/95 backdrop-blur-2xl border-t border-gray-100 px-4 py-4 z-50 flex gap-2">
                <Button onClick={() => openEnquiry("apply")} className="banner-btn flex-1 h-12 rounded-2xl bg-primary text-white font-black text-sm">
                    Apply Now
                </Button>
                <Button onClick={() => openEnquiry("counselling")} variant="outline" className="flex-1 h-12 rounded-2xl font-black border-primary/30 text-primary text-sm">
                    Book Counselling
                </Button>
                <Button onClick={() => openEnquiry("eligibility")} variant="outline" className="h-12 px-3 rounded-2xl font-black border-slate-200 text-slate-600 text-xs">
                    Eligibility
                </Button>
            </div>
            <div className="lg:hidden h-24" />

            <EnquiryFormDialog
                isOpen={enquiryOpen}
                onClose={() => setEnquiryOpen(false)}
                institutionName={institution.instituteName}
                courses={institution.courses || []}
                enquiryType={enquiryType}
                institutionId={institution.id}
            />
        </div>
    );
}
