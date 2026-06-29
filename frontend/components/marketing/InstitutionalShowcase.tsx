"use client";

import { useEffect, useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
    GraduationCap,
    ArrowRight,
    Building2,
    ChevronRight,
    Star,
    Clock,
    MapPin,
    ExternalLink,
    ChevronLeft,
    Loader2
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import publicService from "@/services/public.service";
import { Skeleton } from "@/components/ui/skeleton";
import { fadeInUp, staggerContainer } from "@/lib/animations";
import Link from "next/link";
import Image from "next/image";

interface Institution {
    id: string;
    name: string;
    logo?: string;
    address?: string;
    description?: string;
    programs: any[];
}

const currencyFormatter = new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
});

const formatCurrency = (value: number) => currencyFormatter.format(value);

export function InstitutionalShowcase({ initialPrograms }: { initialPrograms?: any[] }) {
    const [institutions, setInstitutions] = useState<Institution[]>([]);
    const [loading, setLoading] = useState(!initialPrograms);
    const [activeIdx, setActiveIdx] = useState(0);

    useEffect(() => {
        if (initialPrograms && Array.isArray(initialPrograms)) {
             const approvedPrograms = initialPrograms.filter((course) => course.published && course.isApproved && course.title !== 'General Inquiry / Institutional Programs');
             const groupedMap = new Map();
             approvedPrograms.forEach(course => {
                 const inst = course.institution;
                 if (!inst) return;
                 const instId = inst.id || inst.name;
                 if (!groupedMap.has(instId)) {
                     groupedMap.set(instId, {
                         id: instId,
                         name: inst.institutionProfile?.instituteName || inst.name,
                         logo: inst.institutionProfile?.logo || inst.image,
                         address: inst.institutionProfile?.address,
                         description: inst.institutionProfile?.description,
                         programs: []
                     });
                 }
                 groupedMap.get(instId).programs.push(course);
             });
             setInstitutions(Array.from(groupedMap.values()));
             setLoading(false);
             return;
        }

        const fetchData = async () => {
            try {
                const data = await publicService.getInstitutionalPrograms();
                if (Array.isArray(data)) {
                    const approvedPrograms = data.filter((course) => course.published && course.isApproved && course.title !== 'General Inquiry / Institutional Programs');
                    // Group by institution
                    const groupedMap = new Map();
                    approvedPrograms.forEach(course => {
                        const inst = course.institution;
                        if (!inst) return;

                        const instId = inst.id || inst.name;
                        if (!groupedMap.has(instId)) {
                            groupedMap.set(instId, {
                                id: instId,
                                name: inst.institutionProfile?.instituteName || inst.name,
                                logo: inst.institutionProfile?.logo || inst.image,
                                address: inst.institutionProfile?.address,
                                description: inst.institutionProfile?.description,
                                programs: []
                            });
                        }
                        groupedMap.get(instId).programs.push(course);
                    });
                    setInstitutions(Array.from(groupedMap.values()));
                }
            } catch (error) {
                console.error("Failed to fetch institutional programs", error);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    const next = () => setActiveIdx((prev) => (prev + 1) % institutions.length);
    const prev = () => setActiveIdx((prev) => (prev - 1 + institutions.length) % institutions.length);

    if (loading) {
        return (
            <section className="py-24 bg-white overflow-hidden">
                <div className="container">
                    <Skeleton className="h-10 w-64 mb-4 mx-auto" />
                    <Skeleton className="h-20 w-full max-w-2xl mb-12 mx-auto" />
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
                        <Skeleton className="h-[500px] w-full rounded-[3rem]" />
                        <div className="space-y-6">
                            <Skeleton className="h-[120px] w-full rounded-2xl" />
                            <Skeleton className="h-[120px] w-full rounded-2xl" />
                            <Skeleton className="h-[120px] w-full rounded-2xl" />
                        </div>
                    </div>
                </div>
            </section>
        );
    }

    if (institutions.length === 0) return null;

    const currentInst = institutions[activeIdx];

    return (
        <section className="py-24 bg-white relative overflow-hidden font-sans">
            <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-primary/2 blur-[120px] rounded-full -translate-y-1/2 translate-x-1/2 pointer-events-none" />
            <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-accent/2 blur-[100px] rounded-full translate-y-1/2 -translate-x-1/2 pointer-events-none" />

            <div className="container relative z-10">
                <motion.div
                    initial="hidden"
                    whileInView="show"
                    viewport={{ once: true }}
                    variants={staggerContainer}
                    className="flex flex-col md:flex-row md:items-end justify-between gap-8 mb-16"
                >
                    <div className="max-w-2xl space-y-4">
                        <motion.div variants={fadeInUp} className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/5 border border-primary/10 text-primary text-[10px] font-black uppercase tracking-[0.2em]">
                            <GraduationCap size={14} />
                            Academic Partnerships
                        </motion.div>
                        <motion.h2 variants={fadeInUp} className="text-4xl md:text-5xl font-black text-slate-900 tracking-tight leading-[1.1]">
                            Premier Campus <br />
                            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary via-primary/80 to-accent">Programs & Degrees.</span>
                        </motion.h2>
                    </div>

                    <motion.div variants={fadeInUp} className="flex items-center gap-3">
                        <div className="flex -space-x-3 mr-4">
                            {institutions.slice(0, 5).map((inst, i) => (
                                <div key={i} className="h-10 w-10 rounded-full border-2 border-white bg-slate-50 flex items-center justify-center overflow-hidden shadow-sm">
                                    {inst.logo ? (
                                        <div className="relative h-full w-full">
                                            <Image
                                                src={inst.logo.startsWith('http') ? inst.logo : `${process.env.NEXT_PUBLIC_API_URL}${inst.logo}`}
                                                alt=""
                                                fill
                                                sizes="40px"
                                                className="object-cover"
                                                unoptimized={inst.logo.endsWith('.svg')}
                                            />
                                        </div>
                                    ) : (
                                        <Building2 size={16} className="text-slate-300" />
                                    )}
                                </div>
                            ))}
                        </div>
                        <Button variant="ghost" className="text-xs font-black uppercase tracking-widest text-slate-400 hover:text-primary gap-2 transition-all">
                            View All Partners <ArrowRight size={14} />
                        </Button>
                    </motion.div>
                </motion.div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
                    <div className="lg:col-span-5 space-y-8">
                        <AnimatePresence mode="wait">
                            <motion.div
                                key={currentInst.id}
                                initial={{ opacity: 0, scale: 0.95, x: -20 }}
                                animate={{ opacity: 1, scale: 1, x: 0 }}
                                exit={{ opacity: 0, scale: 0.95, x: 20 }}
                                transition={{ duration: 0.5, ease: "circOut" }}
                            >
                                <Card className="border-none shadow-[0_40px_80px_-20px_rgba(0,0,0,0.08)] bg-white/60 backdrop-blur-xl rounded-[3rem] overflow-hidden group">
                                    <div className="h-48 bg-slate-900 relative overflow-hidden px-10 pt-10">
                                        <div className="absolute inset-0 bg-gradient-to-br from-primary/40 to-accent/40 opacity-50 mix-blend-overlay" />
                                        <div className="relative z-10 flex items-start justify-between">
                                            <div className="relative h-24 w-24 rounded-3xl bg-white border-4 border-white shadow-2xl flex items-center justify-center overflow-hidden">
                                                {currentInst.logo ? (
                                                    <Image
                                                        src={currentInst.logo.startsWith('http') ? currentInst.logo : `${process.env.NEXT_PUBLIC_API_URL}${currentInst.logo}`}
                                                        alt={currentInst.name}
                                                        fill
                                                        sizes="96px"
                                                        className="object-contain"
                                                        unoptimized={currentInst.logo.endsWith('.svg')}
                                                    />
                                                ) : (
                                                    <Building2 size={40} className="text-slate-100" />
                                                )}
                                            </div>
                                            <Badge className="bg-white/20 backdrop-blur-md text-white border-none py-1.5 px-3 rounded-xl text-[9px] font-black uppercase tracking-widest">Campus verified</Badge>
                                        </div>
                                    </div>
                                    <CardContent className="p-10 space-y-6">
                                        <div className="space-y-4">
                                            <h3 className="text-2xl font-black text-slate-900 leading-tight">{currentInst.name}</h3>
                                            {currentInst.address && (
                                                <div className="flex items-center gap-2 text-slate-400 text-xs font-medium">
                                                    <MapPin size={14} className="text-primary" />
                                                    {currentInst.address}
                                                </div>
                                            )}
                                            {currentInst.description && (
                                                <p className="text-[13px] text-slate-500 leading-relaxed font-medium">
                                                    {currentInst.description}
                                                </p>
                                            )}
                                        </div>

                                        <div className="flex items-center gap-4 py-6 border-y border-slate-50">
                                            <div className="flex-1 text-center">
                                                <p className="text-[10px] font-black text-slate-300 uppercase tracking-widest leading-none mb-1">Programs</p>
                                                <p className="text-xl font-black text-slate-900">{currentInst.programs.length}</p>
                                            </div>
                                            <div className="h-8 w-px bg-slate-100" />
                                            <div className="flex-1 text-center font-black text-primary text-xl">
                                                <Star size={20} className="fill-current mx-auto" />
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-4 pt-4">
                                            <Button className="flex-1 h-12 rounded-2xl bg-primary hover:bg-primary-hover shadow-lg shadow-primary/20 text-white font-black text-[10px] uppercase tracking-widest gap-2">
                                                Explore Campus <ExternalLink size={14} />
                                            </Button>
                                            <div className="flex items-center gap-2">
                                                <Button
                                                    onClick={prev}
                                                    size="icon"
                                                    variant="outline"
                                                    className="h-12 w-12 rounded-2xl border-slate-100 text-slate-400 hover:text-primary transition-all active:scale-95"
                                                >
                                                    <ChevronLeft size={20} />
                                                </Button>
                                                <Button
                                                    onClick={next}
                                                    size="icon"
                                                    variant="outline"
                                                    className="h-12 w-12 rounded-2xl border-slate-100 text-slate-400 hover:text-primary transition-all active:scale-95"
                                                >
                                                    <ChevronRight size={20} />
                                                </Button>
                                            </div>
                                        </div>
                                    </CardContent>
                                </Card>
                            </motion.div>
                        </AnimatePresence>
                    </div>

                    <div className="lg:col-span-7 space-y-6">
                        <AnimatePresence mode="wait">
                            <motion.div
                                key={currentInst.id}
                                className="grid grid-cols-1 gap-6"
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -20 }}
                                transition={{ duration: 0.5 }}
                            >
                                {currentInst.programs.map((program: any) => {
                                    const coursePrice = Number(program.price);
                                    const showPrice = Number.isFinite(coursePrice);
                                    const programDescription = program.shortDesc || program.description;
                                    return (
                                        <Link key={program.id} href={`/courses/${program.id}`}>
                                            <Card className="border border-slate-100 bg-white hover:border-primary/20 hover:shadow-[0_20px_50px_-15px_rgba(0,0,0,0.06)] overflow-hidden transition-all duration-500 rounded-[2rem] group/card">
                                                <CardContent className="p-6 md:p-8 flex items-center gap-6">
                                                    <div className="relative h-20 w-20 md:h-24 md:w-24 rounded-2xl bg-slate-50 overflow-hidden flex-shrink-0 border border-slate-50 group-hover/card:scale-105 transition-transform duration-700">
                                                        {program.thumbnail ? (
                                                            <Image
                                                                src={program.thumbnail.startsWith('http') ? program.thumbnail : `${process.env.NEXT_PUBLIC_API_URL}${program.thumbnail}`}
                                                                alt={program.title}
                                                                fill
                                                                sizes="96px"
                                                                className="object-cover"
                                                                unoptimized={program.thumbnail.endsWith('.svg')}
                                                            />
                                                        ) : (
                                                            <GraduationCap size={24} className="text-primary m-auto" />
                                                        )}
                                                    </div>
                                                    <div className="flex-1 min-w-0 space-y-2">
                                                        <div className="flex items-center gap-2">
                                                            {program.category && (
                                                                <>
                                                                    <Badge className="bg-accent/10 text-accent border-none py-0.5 px-2 rounded-lg text-[8px] font-black uppercase tracking-widest">{program.category}</Badge>
                                                                    {program.duration && <div className="h-1 w-1 rounded-full bg-slate-200" />}
                                                                </>
                                                            )}
                                                            {program.duration && (
                                                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
                                                                    <Clock size={10} /> {program.duration}
                                                                </p>
                                                            )}
                                                        </div>
                                                        <h4 className="text-lg font-black text-slate-900 tracking-tight group-hover/card:text-primary transition-colors truncate">{program.title}</h4>
                                                        {programDescription && (
                                                            <p className="text-xs text-slate-500 font-medium line-clamp-1">{programDescription}</p>
                                                        )}
                                                    </div>
                                                    {showPrice && (
                                                        <div className="hidden md:flex flex-col items-end gap-2 text-right">
                                                            <p className="text-[10px] font-black text-slate-300 uppercase tracking-widest mb-1">Fee</p>
                                                            <p className="text-lg font-black text-slate-900 tracking-tighter">{formatCurrency(coursePrice)}</p>
                                                            {program.creditReward > 0 && (
                                                                <p className="text-[11px] text-slate-500">
                                                                    Earn {program.creditReward} credits for mock tests.
                                                                </p>
                                                            )}
                                                        </div>
                                                    )}
                                                </CardContent>
                                            </Card>
                                        </Link>
                                    );
                                })}
                            </motion.div>
                        </AnimatePresence>

                        <div className="pt-4 flex justify-center lg:justify-start">
                            <Link href="/courses">
                                <Button variant="ghost" className="text-[10px] font-black uppercase tracking-[0.2em] text-primary bg-primary/5 hover:bg-primary/10 h-12 px-8 rounded-2xl gap-3">
                                    Discover All Programs <ChevronRight size={16} />
                                </Button>
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
