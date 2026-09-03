"use client";

import { useState, useMemo } from "react";
import {
    Search, GraduationCap, MapPin, BookOpen,
    ChevronDown, ChevronUp, Building2, Award,
    X, SlidersHorizontal, IndianRupee, Info, ReceiptText, CalendarDays
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import {
    Select, SelectContent, SelectItem, SelectTrigger, SelectValue
} from "@/components/ui/select";
import collegesRaw from "./colleges_data.json";

interface Course {
    name: string;
    type: string;
    totalFee?: number | null;
    discountedFee?: number | null;
    perSemFee?: number | null;
    duration?: string | null;
    electives?: string | null;
}

interface College {
    id: string;
    name: string;
    short: string;
    location: string;
    naacGrade: string;
    type: string;
    logoColor: string;
    courses: Course[];
}

const COLLEGES = collegesRaw as College[];

function formatINR(amount?: number | string | null): string {
    if (amount == null) return "—";
    const num = typeof amount === "string" ? parseFloat(String(amount).replace(/,/g, "")) : amount;
    if (isNaN(num as number)) return String(amount);
    return `Rs.${(num as number).toLocaleString("en-IN")}`;
}

function getMinFee(college: College): number {
    const fees = college.courses
        .map((c) => c.discountedFee ?? c.totalFee ?? c.perSemFee)
        .filter((f): f is number => typeof f === "number" && f > 0);
    return fees.length ? Math.min(...fees) : 0;
}

function getGradeColor(grade: string) {
    switch (grade) {
        case "A++": return "bg-emerald-100 text-emerald-700 border-emerald-200";
        case "A+":  return "bg-blue-100 text-blue-700 border-blue-200";
        case "A":   return "bg-violet-100 text-violet-700 border-violet-200";
        default:    return "bg-gray-100 text-gray-600 border-gray-200";
    }
}

function CourseTypeBadge({ type }: { type: string }) {
    const colors: Record<string, string> = {
        PG: "bg-pink-50 text-pink-700 border-pink-200",
        UG: "bg-sky-50 text-sky-700 border-sky-200",
        Certification: "bg-amber-50 text-amber-700 border-amber-200",
    };
    return (
        <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold border ${colors[type] ?? "bg-gray-100 text-gray-600 border-gray-200"}`}>
            {type}
        </span>
    );
}

function CollegeCard({ college, searchTerm }: { college: College; searchTerm: string }) {
    const [expanded, setExpanded] = useState(false);
    const [courseFilter, setCourseFilter] = useState<"ALL" | "UG" | "PG">("ALL");

    const types = useMemo(() => [...new Set(college.courses.map((c) => c.type))], [college.courses]);

    const filteredCourses = useMemo(() => {
        return college.courses.filter((c) => {
            const matchType = courseFilter === "ALL" || c.type === courseFilter;
            const matchSearch = !searchTerm || c.name.toLowerCase().includes(searchTerm.toLowerCase());
            return matchType && matchSearch;
        });
    }, [college.courses, courseFilter, searchTerm]);

    const ugCount = college.courses.filter((c) => c.type === "UG").length;
    const pgCount = college.courses.filter((c) => c.type === "PG").length;
    const certCount = college.courses.filter((c) => c.type === "Certification").length;
    const minFee = getMinFee(college);
    const SHOW = 4;

    return (
        <Card className="overflow-hidden border border-gray-200 bg-white shadow-sm hover:shadow-lg transition-all duration-300">
            <div className="h-1.5 w-full" style={{ background: `linear-gradient(90deg, ${college.logoColor}, ${college.logoColor}44)` }} />
            <CardHeader className="pb-3 pt-4 px-5">
                <div className="flex items-start justify-between gap-3">
                    <div className="w-12 h-12 rounded-xl flex items-center justify-center text-white font-black text-sm shrink-0 shadow-md"
                        style={{ background: `linear-gradient(135deg, ${college.logoColor}, ${college.logoColor}bb)` }}>
                        {college.short.slice(0, 4).toUpperCase()}
                    </div>
                    <div className="flex-1 min-w-0">
                        <h3 className="font-bold text-gray-900 text-sm leading-tight">{college.name}</h3>
                        <div className="flex items-center gap-1.5 mt-1">
                            <MapPin className="h-3 w-3 text-gray-400 shrink-0" />
                            <span className="text-[11px] text-gray-500 truncate">{college.location}</span>
                        </div>
                        <span className="text-[10px] text-gray-400 mt-0.5 block">{college.type}</span>
                    </div>
                    <Badge className={`shrink-0 text-[10px] font-bold px-2 py-0.5 border ${getGradeColor(college.naacGrade)}`}>
                        NAAC {college.naacGrade}
                    </Badge>
                </div>

                <div className={`grid gap-2 mt-4 ${certCount > 0 ? "grid-cols-2" : "grid-cols-3"}`}>
                    {ugCount > 0 && (
                        <div className="bg-sky-50 rounded-lg p-2 text-center border border-sky-100">
                            <div className="text-[10px] text-sky-600 font-medium">UG</div>
                            <div className="text-lg font-bold text-sky-700">{ugCount}</div>
                        </div>
                    )}
                    {pgCount > 0 && (
                        <div className="bg-pink-50 rounded-lg p-2 text-center border border-pink-100">
                            <div className="text-[10px] text-pink-600 font-medium">PG</div>
                            <div className="text-lg font-bold text-pink-700">{pgCount}</div>
                        </div>
                    )}
                    {certCount > 0 && (
                        <div className="bg-amber-50 rounded-lg p-2 text-center border border-amber-100">
                            <div className="text-[10px] text-amber-600 font-medium">Certs</div>
                            <div className="text-lg font-bold text-amber-700">{certCount}</div>
                        </div>
                    )}
                    <div className="bg-emerald-50 rounded-lg p-2 text-center border border-emerald-100">
                        <div className="text-[10px] text-emerald-600 font-medium">Starts</div>
                        <div className="text-xs font-bold text-emerald-700">{minFee ? formatINR(minFee) : "—"}</div>
                    </div>
                </div>
            </CardHeader>

            <CardContent className="px-5 pb-4">
                <div className="flex items-center gap-1.5 mb-3 flex-wrap">
                    {(["ALL", "UG", "PG"] as const).map((f) => (
                        <button key={f} onClick={() => setCourseFilter(f)}
                            className={`px-3 py-1 rounded-full text-[10px] font-bold transition-all ${courseFilter === f ? "bg-gray-900 text-white" : "bg-gray-100 text-gray-500 hover:bg-gray-200"}`}>
                            {f === "ALL" ? `All (${college.courses.length})` : f === "UG" ? `UG (${ugCount})` : `PG (${pgCount})`}
                        </button>
                    ))}
                </div>

                <div className="space-y-1.5">
                    {(expanded ? filteredCourses : filteredCourses.slice(0, SHOW)).map((course, idx) => {
                        const displayFee = course.discountedFee ?? course.totalFee ?? course.perSemFee;
                        const originalFee = course.totalFee;
                        const hasDiscount = course.discountedFee && course.totalFee && course.discountedFee !== course.totalFee;

                        return (
                            <div key={idx} className="flex items-start justify-between gap-2 py-2 px-3 rounded-lg bg-gray-50 hover:bg-gray-100 transition-colors border border-transparent hover:border-gray-200">
                                <div className="flex items-start gap-2 min-w-0">
                                    <CourseTypeBadge type={course.type} />
                                    <div className="min-w-0">
                                        <p className="text-[11px] font-medium text-gray-800 leading-tight">{course.name}</p>
                                        {course.electives && (
                                            <p className="text-[10px] text-gray-400 mt-0.5 line-clamp-1">Spec: {course.electives}</p>
                                        )}
                                        {course.duration && (
                                            <p className="text-[10px] text-gray-400 mt-0.5">{course.duration}</p>
                                        )}
                                    </div>
                                </div>
                                <div className="text-right shrink-0">
                                    {displayFee ? (
                                        <>
                                            <div className="text-[9px] uppercase tracking-wide text-gray-400">One-time fee</div>
                                            <div className="text-xs font-bold text-gray-900">{formatINR(displayFee)}</div>
                                            {hasDiscount && originalFee && (
                                                <div className="text-[10px] text-gray-400 line-through">Retail {formatINR(originalFee)}</div>
                                            )}
                                            {course.perSemFee && !course.totalFee && (
                                                <div className="text-[10px] text-gray-400">per sem</div>
                                            )}
                                        </>
                                    ) : (
                                        <span className="text-[10px] text-gray-400">Contact us</span>
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </div>

                {filteredCourses.length > SHOW && (
                    <button onClick={() => setExpanded(!expanded)}
                        className="mt-3 w-full flex items-center justify-center gap-1.5 text-[11px] font-semibold text-gray-500 hover:text-gray-900 transition-colors py-2 rounded-lg hover:bg-gray-50">
                        {expanded ? (<>Show less <ChevronUp className="h-3.5 w-3.5" /></>) : (<>{filteredCourses.length - SHOW} more courses <ChevronDown className="h-3.5 w-3.5" /></>)}
                    </button>
                )}
                {filteredCourses.length === 0 && (
                    <div className="text-center py-4 text-[11px] text-gray-400">No courses match your search</div>
                )}
            </CardContent>
        </Card>
    );
}

export default function FeeStructurePage() {
    const [search, setSearch] = useState("");
    const [gradeFilter, setGradeFilter] = useState("ALL");
    const [sortBy, setSortBy] = useState("name");

    const filteredColleges = useMemo(() => {
        let result = COLLEGES.filter((c) => {
            const matchSearch = !search ||
                c.name.toLowerCase().includes(search.toLowerCase()) ||
                c.location.toLowerCase().includes(search.toLowerCase()) ||
                c.courses.some((course) => course.name.toLowerCase().includes(search.toLowerCase()));
            const matchGrade = gradeFilter === "ALL" || c.naacGrade === gradeFilter;
            return matchSearch && matchGrade;
        });
        result.sort((a, b) => {
            if (sortBy === "fee-asc") return getMinFee(a) - getMinFee(b);
            if (sortBy === "fee-desc") return getMinFee(b) - getMinFee(a);
            if (sortBy === "courses") return b.courses.length - a.courses.length;
            if (sortBy === "grade") {
                const order: Record<string, number> = { "A++": 0, "A+": 1, "A": 2 };
                return (order[a.naacGrade] ?? 9) - (order[b.naacGrade] ?? 9);
            }
            return a.name.localeCompare(b.name);
        });
        return result;
    }, [search, gradeFilter, sortBy]);

    const totalCourses = COLLEGES.reduce((s, c) => s + c.courses.length, 0);
    const totalUG = COLLEGES.reduce((s, c) => s + c.courses.filter((x) => x.type === "UG").length, 0);
    const totalPG = COLLEGES.reduce((s, c) => s + c.courses.filter((x) => x.type === "PG").length, 0);

    return (
        <div className="min-h-screen bg-gray-50">
            <div className="bg-linear-to-br from-slate-900 via-slate-800 to-slate-900 text-white">
                <div className="px-6 py-8">
                    <div className="flex items-start justify-between flex-wrap gap-4">
                        <div>
                            <div className="flex items-center gap-2 mb-2">
                                <div className="h-8 w-8 rounded-lg bg-pink-500/20 flex items-center justify-center">
                                    <IndianRupee className="h-4 w-4 text-pink-400" />
                                </div>
                                <span className="text-[11px] font-bold text-pink-400 uppercase tracking-widest">General Fee Structure</span>
                            </div>
                            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">College and Course Fee Structure</h1>
                            <p className="text-gray-400 text-sm mt-1">Complete fee data for {COLLEGES.length} partner universities — July 2026 batch</p>
                        </div>
                        <div className="flex items-center gap-2 text-xs text-gray-400 bg-slate-800 border border-slate-700 rounded-xl px-4 py-2.5">
                            <div className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                            Updated: July 2026
                        </div>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6">
                        {[
                            { label: "Universities", value: COLLEGES.length, icon: Building2, color: "text-blue-400" },
                            { label: "Total Programs", value: totalCourses, icon: BookOpen, color: "text-pink-400" },
                            { label: "UG Programs", value: totalUG, icon: GraduationCap, color: "text-sky-400" },
                            { label: "PG Programs", value: totalPG, icon: Award, color: "text-violet-400" },
                        ].map((stat) => (
                            <div key={stat.label} className="bg-slate-800/60 border border-slate-700 rounded-xl p-3.5">
                                <div className="flex items-center gap-2 mb-1">
                                    <stat.icon className={`h-3.5 w-3.5 ${stat.color}`} />
                                    <span className="text-[10px] text-gray-500 font-medium uppercase tracking-wider">{stat.label}</span>
                                </div>
                                <div className="text-2xl font-extrabold text-white">{stat.value}</div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            <div className="sticky top-0 z-20 bg-white/95 backdrop-blur-sm border-b border-gray-200 shadow-sm">
                <div className="px-6 py-3">
                    <div className="flex flex-wrap items-center gap-3">
                        <div className="relative flex-1 min-w-52">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-gray-400" />
                            <Input placeholder="Search universities or programs..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9 h-9 text-sm border-gray-200 bg-gray-50 focus:bg-white" />
                            {search && (<button onClick={() => setSearch("")} className="absolute right-3 top-1/2 -translate-y-1/2"><X className="h-3.5 w-3.5 text-gray-400 hover:text-gray-600" /></button>)}
                        </div>
                        <Select value={gradeFilter} onValueChange={setGradeFilter}>
                            <SelectTrigger className="h-9 w-36 text-xs border-gray-200 bg-gray-50"><SelectValue placeholder="NAAC Grade" /></SelectTrigger>
                            <SelectContent>
                                <SelectItem value="ALL">All Grades</SelectItem>
                                <SelectItem value="A++">A++ (Highest)</SelectItem>
                                <SelectItem value="A+">A+</SelectItem>
                                <SelectItem value="A">A</SelectItem>
                            </SelectContent>
                        </Select>
                        <Select value={sortBy} onValueChange={setSortBy}>
                            <SelectTrigger className="h-9 w-44 text-xs border-gray-200 bg-gray-50">
                                <SlidersHorizontal className="h-3 w-3 mr-1" />
                                <SelectValue placeholder="Sort by..." />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="name">University Name</SelectItem>
                                <SelectItem value="grade">NAAC Grade</SelectItem>
                                <SelectItem value="fee-asc">Fee: Low to High</SelectItem>
                                <SelectItem value="fee-desc">Fee: High to Low</SelectItem>
                                <SelectItem value="courses">Most Programs</SelectItem>
                            </SelectContent>
                        </Select>
                        <div className="ml-auto text-xs text-gray-500 font-medium">{filteredColleges.length} of {COLLEGES.length} universities</div>
                    </div>
                </div>
            </div>

            <div className="px-6 pt-5">
                <div className="rounded-xl border border-blue-100 bg-blue-50/70 px-4 py-3.5">
                    <div className="flex items-start gap-2.5">
                        <Info className="h-4 w-4 text-blue-600 mt-0.5 shrink-0" />
                        <div className="min-w-0">
                            <h2 className="text-xs font-bold text-blue-950">How to read these fees</h2>
                            <p className="text-[11px] text-blue-900/70 mt-0.5">Figures are taken from the July 2026 general fee structure. Confirm the final payable amount with the university before enrollment.</p>
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-3">
                                <div className="flex items-start gap-2">
                                    <ReceiptText className="h-3.5 w-3.5 text-blue-600 mt-0.5 shrink-0" />
                                    <div><p className="text-[10px] font-bold text-blue-950">One-time fee</p><p className="text-[10px] text-blue-900/65">Displayed as the main payable figure for each program.</p></div>
                                </div>
                                <div className="flex items-start gap-2">
                                    <IndianRupee className="h-3.5 w-3.5 text-emerald-600 mt-0.5 shrink-0" />
                                    <div><p className="text-[10px] font-bold text-blue-950">Retail price</p><p className="text-[10px] text-blue-900/65">Shown with a strike-through when an OT discount is available.</p></div>
                                </div>
                                <div className="flex items-start gap-2">
                                    <CalendarDays className="h-3.5 w-3.5 text-amber-600 mt-0.5 shrink-0" />
                                    <div><p className="text-[10px] font-bold text-blue-950">Installments</p><p className="text-[10px] text-blue-900/65">A “per sem” label means the source lists a semester amount.</p></div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="px-6 py-6">
                {filteredColleges.length === 0 ? (
                    <div className="text-center py-20">
                        <GraduationCap className="h-12 w-12 text-gray-300 mx-auto mb-3" />
                        <p className="text-gray-500 font-medium">No universities match your search</p>
                        <Button variant="outline" size="sm" className="mt-4" onClick={() => { setSearch(""); setGradeFilter("ALL"); }}>Clear all filters</Button>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                        {filteredColleges.map((college) => (<CollegeCard key={college.id} college={college} searchTerm={search} />))}
                    </div>
                )}
                <p className="mt-8 text-center text-[11px] text-gray-400">
                    * Fee structures are subject to change. Please verify directly with the university before enrollment. All fees are in Indian Rupees (INR) and valid for the July 2026 session.
                </p>
            </div>
        </div>
    );
}
