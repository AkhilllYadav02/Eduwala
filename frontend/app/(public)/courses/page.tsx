"use client";
import { useEffect, useState, useMemo, Suspense } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { BookOpen, Clock, Star, Search, Filter, Users, Sparkles, Check, ArrowRight, Award, Zap, Briefcase, SlidersHorizontal, CheckCircle2 } from "lucide-react";
import Link from "next/link";
import { fadeInUp, staggerContainer } from "@/lib/animations";
import publicService from "@/services/public.service";
import { ICourse } from "@/types/course";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import { useSearchParams } from "next/navigation"; 
import Image from "next/image";
import { resolveImageUrl } from "@/utils/image";
import { toast } from "sonner";
import { studentService } from "@/services/student.service";
import { Loader2 } from "lucide-react";
import { CallbackDialog } from "@/components/marketing/CallbackDialog";

const statHighlights = [
    { label: "Expert Instructors", value: "40+ mentors", icon: Users },
    { label: "Career Success", value: "98% placement support", icon: Sparkles },
    { label: "AI Guided", value: "Tailored for your goals", icon: Star },
];

const PARTNERS = [
  { src: '/partners/GLA-University-Online-logo.webp', alt: 'GLA University' },
  { src: '/partners/bimtech-logo-with-upgrad.webp', alt: 'upGrad' },
  { src: '/partners/dy-patil-vidyapeeth-university-online.webp', alt: 'DPU Online' },
  { src: '/partners/datta-meghe-institute-of-higher-education-online-logo.webp', alt: 'Datta Meghe' },
  { src: '/partners/deakin-business-school-logo-with-upgrad.webp', alt: 'Deakin' },
  { src: '/partners/chandigarh-online-university-logo.webp', alt: 'Chandigarh Uni' },
  { src: '/partners/manipal-online-university-logo.webp', alt: 'Manipal Online' },
  { src: '/partners/Jain-University-logo.webp', alt: 'Jain University' },
  { src: '/partners/ignou-logo.webp', alt: 'IGNOU' },
  { src: '/partners/UPES-University-logo.webp', alt: 'UPES' },
  { src: '/partners/Symbiosis-SCDL-logo.webp', alt: 'Symbiosis SCDL' },
];

function CoursesContent() {
    const searchParams = useSearchParams();
    const [courses, setCourses] = useState<ICourse[]>([]);
    const [activeCategory, setActiveCategory] = useState("All");
    const [searchQuery, setSearchQuery] = useState(searchParams?.get("search") || "");
    const [categories, setCategories] = useState<string[]>(["All"]);
    const [isMobileFiltersOpen, setIsMobileFiltersOpen] = useState(false);
    const [isCallbackDialogOpen, setIsCallbackDialogOpen] = useState(false);

    useEffect(() => {
        publicService.getCategories()
            .then((data) => {
                if (Array.isArray(data)) {
                    setCategories(["All", ...data.map((c: any) => c.name)]);
                }
            })
            .catch(() => { });
    }, []);

    // After courses load, trim the category list to only those with courses
    const activeCategories = useMemo(() => {
        if (courses.length === 0) return categories;
        const courseCategories = new Set(courses.map((c) => c.category).filter(Boolean));
        return ["All", ...categories.slice(1).filter((cat) => courseCategories.has(cat))];
    }, [courses, categories]);

    useEffect(() => {
        const fetchCourses = async () => {
            try {
                const data = await publicService.getAllCourses();
                // Transform data to populate UI-only fields
                const transformed = data.filter((c: any) => c.title !== 'General Inquiry / Institutional Programs').map((c: any) => ({
                    ...c,
                    rating: c.rating || 4.5, // Mock default
                    duration: c.duration || "12h 30m", // Mock or derive
                    lessons: c.modules?.reduce((acc: number, m: any) => acc + (m.videos?.length || 0), 0) || 12,
                    price: c.price, // Keep as number
                    instructor: c.instructor, // Keep string
                    level: "Beginner", // Mock level
                    category: c.category || "Development" // Default category fallback
                }));
                setCourses(transformed);
            } catch (error) {
                console.error("Failed to fetch courses", error);
            }
        };

        fetchCourses();
    }, []);

    // Sync searchQuery with URL params
    // Filter Logic
    const filteredCourses = useMemo(() => {
        let result = courses;

        // Category Filter
        if (activeCategory !== "All") {
            result = result.filter(c => c.category === activeCategory);
        }

        // Search Filter
        if (searchQuery.trim()) {
            const query = searchQuery.toLowerCase().trim();
            result = result.filter(c =>
                c.title?.toLowerCase().includes(query) ||
                c.instructor?.toLowerCase().includes(query) ||
                (c.description && c.description.toLowerCase().includes(query))
            );
        }

        return result;
    }, [courses, activeCategory, searchQuery]);

    return (
        <div className="min-h-screen bg-background relative overflow-hidden">
            {/* Mesh Gradient Background */}
            <div className="absolute inset-0 mesh-bg opacity-40 -z-10" />
            <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-accent/5 rounded-full blur-[120px] -z-10 animate-pulse" />
            <div className="absolute bottom-0 left-0 w-[800px] h-[800px] bg-primary/5 rounded-full blur-[120px] -z-10" />

            {/* Premium Hero Section */}
            <div className="pt-24 pb-16 relative overflow-hidden text-white" style={{ background: 'linear-gradient(135deg, #172554 0%, #1e3a8a 50%, #312e81 100%)' }}>
                <div className="absolute inset-0 mesh-bg opacity-30 mix-blend-overlay" />
                <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-[var(--color-ed-green-growth)]/20 rounded-full blur-[100px] -z-10 animate-pulse" />
                <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-[var(--color-ed-accent-vibrant)]/20 rounded-full blur-[100px] -z-10" />

                <div className="container px-4 md:px-6 relative z-10">
                    <motion.div
                        initial="initial"
                        animate="animate"
                        variants={fadeInUp}
                        className="max-w-4xl mx-auto text-center space-y-10 py-10"
                    >
                        <div className="space-y-6 flex flex-col items-center">
                            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 backdrop-blur-md border border-white/20 shadow-[0_4px_20px_rgba(255,255,255,0.1)]">
                                <Sparkles className="h-4 w-4 text-[var(--color-ed-green-growth)]" />
                                <span className="text-xs font-normal uppercase tracking-wider text-white">
                                    Eduwala Course Catalog
                                </span>
                            </div>
                            <h1 className="text-4xl md:text-5xl lg:text-6xl font-normal tracking-tight leading-[1.1] max-w-3xl mx-auto">
                                Accelerate Your Career with <br />
                                <span className="text-transparent bg-clip-text bg-gradient-to-r from-[var(--color-ed-green-growth)] to-emerald-300">Industry-Leading</span> Courses
                            </h1>
                            <p className="text-lg md:text-xl text-white/80 max-w-2xl mx-auto font-medium leading-relaxed">
                                Master in-demand skills with our expert-led, AI-guided learning paths. Get 1-on-1 mentorship and 98% placement support.
                            </p>
                        </div>

                        {/* Premium Search Bar */}
                        <div className="w-full max-w-2xl mx-auto relative">
                            <div className="relative flex items-center bg-white border-2 border-white/20 rounded-xl p-2 shadow-[0_20px_50px_rgba(0,0,0,0.2)] focus-within:ring-4 focus-within:ring-[var(--color-ed-green-growth)]/30 transition-all">
                                <Search className="h-5 w-5 text-gray-400 ml-3 shrink-0" />
                                <Input
                                    className="border-none shadow-none focus-visible:ring-0 text-md text-gray-900 h-12 placeholder:text-gray-400 font-medium ml-2 bg-transparent"
                                    placeholder="What do you want to learn today?"
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                />
                                <Button
                                    className="rounded-xl px-8 h-12 text-white font-normal text-sm shadow-[0_10px_30px_rgba(37,99,235,0.3)] transition-all hover:scale-105 active:scale-95 shrink-0"
                                    style={{ backgroundColor: '#2563eb', color: '#ffffff' }}
                                >
                                    Search
                                </Button>
                            </div>
                        </div>
                    </motion.div>
                </div>
            </div>

            <div className="container py-16 px-4 md:px-6">
                <div className="flex flex-col lg:flex-row gap-8">

                    {/* Sidebar Filters */}
                    <aside className="lg:w-72 flex-shrink-0">
                        {/* Mobile Filter Toggle */}
                        <div className="lg:hidden mb-6 flex justify-between items-center bg-white p-4 rounded-xl shadow-sm border border-gray-100">
                            <span className="font-normal text-primary">Refine Search</span>
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() => setIsMobileFiltersOpen(!isMobileFiltersOpen)}
                                className="rounded-xl border-[var(--color-ed-blue-primary)] text-[var(--color-ed-blue-primary)]"
                            >
                                <SlidersHorizontal className="h-4 w-4 mr-2" />
                                Filters
                            </Button>
                        </div>

                        {/* Filters Container (Desktop always visible, Mobile conditionally visible) */}
                        <div className={cn(
                            "space-y-8 lg:block",
                            isMobileFiltersOpen ? "block" : "hidden"
                        )}>
                            <div className="bg-white p-6 rounded-xl shadow-[0_10px_40px_rgba(70,53,177,0.08)] border border-[rgba(70,53,177,0.1)]">
                                <h3 className="text-xs font-normal text-primary uppercase tracking-[0.2em] mb-6 flex items-center gap-2">
                                    <BookOpen className="h-4 w-4 text-[var(--color-ed-green-growth)]" />
                                    Categories
                                </h3>
                                <div className="space-y-2">
                                    {activeCategories.map((cat) => (
                                        <button
                                            key={cat}
                                            onClick={() => setActiveCategory(cat)}
                                            className={cn(
                                                "w-full text-left px-4 py-3 rounded-xl text-sm font-normal transition-all duration-300 flex items-center justify-between group",
                                                activeCategory === cat
                                                    ? "bg-gradient-to-r from-[var(--color-ed-blue-primary)] to-[#5a46e5] text-white shadow-lg"
                                                    : "text-gray-600 hover:bg-gray-50 hover:text-[var(--color-ed-blue-primary)]"
                                            )}
                                        >
                                            {cat}
                                            {activeCategory === cat && (
                                                <motion.div layoutId="activeCheck">
                                                    <CheckCircle2 className="h-4 w-4 text-white" />
                                                </motion.div>
                                            )}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div className="bg-white p-6 rounded-xl shadow-[0_10px_40px_rgba(70,53,177,0.08)] border border-[rgba(70,53,177,0.1)]">
                                <h3 className="text-sm font-normal text-primary uppercase tracking-wider mb-4 flex items-center gap-2">
                                    <Filter className="h-4 w-4 text-[var(--color-ed-green-growth)]" />
                                    More Filters
                                </h3>
                                {/* Filter Placeholders */}
                                <div className="space-y-6">
                                    <div className="space-y-3">
                                        <label className="text-xs font-normal text-gray-500 uppercase tracking-wider">Price Range</label>
                                        <div className="flex items-center gap-2">
                                            <Input type="number" placeholder="Min ₹" className="h-10 text-sm rounded-xl bg-gray-50 border-gray-200 focus-visible:ring-[var(--color-ed-green-growth)]" />
                                            <span className="text-gray-300">-</span>
                                            <Input type="number" placeholder="Max ₹" className="h-10 text-sm rounded-xl bg-gray-50 border-gray-200 focus-visible:ring-[var(--color-ed-green-growth)]" />
                                        </div>
                                    </div>
                                    <div className="space-y-3">
                                        <label className="text-xs font-normal text-gray-500 uppercase tracking-wider">Difficulty Level</label>
                                        <div className="flex flex-col gap-2">
                                            {["Beginner", "Intermediate", "Advanced"].map(lvl => (
                                                <label key={lvl} className="flex items-center gap-3 p-2 rounded-lg hover:bg-gray-50 cursor-pointer transition-colors">
                                                    <input type="checkbox" className="w-4 h-4 rounded border-gray-300 text-[var(--color-ed-green-growth)] focus:ring-[var(--color-ed-green-growth)]" />
                                                    <span className="text-sm font-normal text-gray-700">{lvl}</span>
                                                </label>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                            

                    </aside>

                    {/* Course Grid */}
                    <div className="flex-1">
                        <div className="flex items-center justify-between mb-6">
                            <h2 className="text-xl font-normal text-primary">
                                {activeCategory === "All" ? "All Courses" : `${activeCategory} Courses`}
                                <span className="text-muted-foreground text-sm font-normal ml-2">({filteredCourses.length})</span>
                            </h2>
                            {/* Sort Dropdown Placeholder */}
                            <div className="flex items-center gap-2 text-xs text-muted-foreground">
                                <span>Sort by:</span>
                                <select className="bg-transparent font-normal text-primary outline-none cursor-pointer">
                                    <option>Most Popular</option>
                                    <option>Newest</option>
                                    <option>Price: Low to High</option>
                                </select>
                            </div>
                        </div>

                        <AnimatePresence mode="wait">
                            <motion.div
                                key={activeCategory + searchQuery}
                                initial="hidden"
                                animate="show"
                                exit="hidden"
                                variants={staggerContainer}
                                className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
                            >
                                {filteredCourses.length === 0 ? (
                                    <div className="col-span-full py-16">
                                        <motion.div
                                            initial={{ opacity: 0, y: 20 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            className="max-w-2xl mx-auto text-center p-12 rounded-[32px] bg-white border border-gray-100 shadow-[0_30px_70px_rgba(70,53,177,0.08)] relative overflow-hidden"
                                        >
                                            <div className="absolute top-0 right-0 w-64 h-64 bg-[var(--color-ed-green-growth)]/5 rounded-full -mr-32 -mt-32 blur-3xl" />
                                            <div className="absolute bottom-0 left-0 w-64 h-64 bg-[var(--color-ed-blue-primary)]/5 rounded-full -ml-32 -mb-32 blur-3xl" />

                                            <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-6 shadow-inner">
                                                <Sparkles className="h-10 w-10 text-[var(--color-ed-blue-primary)]" />
                                            </div>

                                            <div className="space-y-4 mb-8">
                                                <h3 className="text-3xl font-normal text-gray-900 tracking-tight">Looking for something specific?</h3>
                                                <p className="text-gray-500 font-medium leading-relaxed max-w-lg mx-auto">
                                                    We are constantly adding new specialized courses. In the meantime, let our experts build a personalized learning path just for you.
                                                </p>
                                            </div>

                                            <div className="p-6 rounded-xl bg-gradient-to-br from-gray-50 to-gray-100 border border-gray-200 mb-8 inline-block w-full max-w-md shadow-sm relative overflow-hidden group">
                                                <div className="absolute inset-0 bg-gradient-to-r from-[var(--color-ed-green-growth)]/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                                                <p className="text-gray-900 font-normal text-lg mb-2">
                                                    1-on-1 Career Clarity Session
                                                </p>
                                                <div className="flex items-center justify-center gap-3">
                                                    <span className="line-through text-gray-400 text-xl font-normal">₹999</span>
                                                    <span className="text-[var(--color-ed-blue-primary)] font-normal text-4xl">₹399</span>
                                                </div>
                                            </div>

                                            <Link href="/contact" className="block max-w-md mx-auto">
                                                <Button className="w-full h-14 rounded-xl bg-[var(--color-ed-blue-primary)] hover:bg-[#372a8e] text-white font-normal text-lg shadow-[0_10px_30px_rgba(70,53,177,0.2)] transition-all hover:scale-[1.02] active:scale-95">
                                                    Book My Strategy Session
                                                    <ArrowRight className="h-5 w-5 ml-2" />
                                                </Button>
                                            </Link>

                                            <p className="text-xs text-gray-400 font-normal uppercase tracking-widest mt-6">
                                                Only 3 Slots Remaining This Week
                                            </p>
                                        </motion.div>
                                    </div>
                                ) : (
                                    filteredCourses.map((course, index) => (
                                        <motion.div key={course.id} variants={fadeInUp}>
                                            <Card className="flex flex-col h-full overflow-hidden rounded-[24px] border-none bg-white shadow-[0_10px_40px_rgba(70,53,177,0.08)] hover:shadow-[0_20px_60px_rgba(70,53,177,0.15)] transition-all duration-500 hover:-translate-y-2 group">
                                                <div className="relative aspect-[16/10] overflow-hidden bg-gray-100">
                                                    {course.thumbnail ? (
                                                        <Image
                                                            src={resolveImageUrl(course.thumbnail, '/placeholder-course.png')}
                                                            alt={course.title}
                                                            fill
                                                            className="object-cover group-hover:scale-105 transition-transform duration-700"
                                                            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                                                        />
                                                    ) : (
                                                        <div className="absolute inset-0 bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center">
                                                            <BookOpen className="h-12 w-12 text-gray-300 group-hover:scale-110 transition-transform duration-500" />
                                                        </div>
                                                    )}
                                                    
                                                    {/* Overlays */}
                                                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                                                </div>

                                                <CardHeader className="px-6 pb-2 pt-6">
                                                    <div className="flex justify-between items-start mb-3">
                                                        <div className="flex flex-wrap items-center gap-2">
                                                            {index <= 1 && activeCategory === "All" && !searchQuery && (
                                                                <span className="bg-[var(--color-ed-accent-vibrant)]/10 text-[var(--color-ed-accent-vibrant)] px-2 py-0.5 rounded-md text-[10px] font-normal uppercase tracking-wider flex items-center gap-1">
                                                                    <Zap className="h-3 w-3" />
                                                                    Trending
                                                                </span>
                                                            )}
                                                            <span className="bg-gray-100 text-gray-600 px-2 py-0.5 rounded-md text-[10px] font-normal uppercase tracking-wider">
                                                                {course.category}
                                                            </span>
                                                            <span className="px-2 py-0.5 rounded-md bg-[var(--color-ed-blue-light)] text-[var(--color-ed-blue-primary)] text-[10px] font-normal uppercase tracking-wider">
                                                                {course.level}
                                                            </span>
                                                        </div>
                                                        <div className="flex items-center gap-1 text-xs font-normal text-gray-700 bg-orange-50 px-2 py-0.5 rounded-md border border-orange-100">
                                                            <Star className="h-3.5 w-3.5 fill-orange-400 text-orange-400" />
                                                            {course.rating}
                                                        </div>
                                                    </div>
                                                    <Link href={`/courses/${course.id}`}>
                                                        <h3 className="text-xl font-normal text-gray-900 leading-tight group-hover:text-[var(--color-ed-blue-primary)] transition-colors cursor-pointer min-h-[3.5rem] line-clamp-2">
                                                            {course.title}
                                                        </h3>
                                                    </Link>
                                                    <p className="text-sm text-gray-500 font-medium mt-1">Instructor: <span className="text-gray-700">{course.instructor}</span></p>
                                                </CardHeader>

                                                <CardContent className="px-6 py-2 flex-grow">
                                                    <div className="grid grid-cols-2 gap-y-3 gap-x-4 py-4 border-y border-gray-100 my-2 text-sm text-gray-600">
                                                        <div className="flex items-center gap-2">
                                                            <Clock className="h-4 w-4 text-[var(--color-ed-green-growth)] shrink-0" />
                                                            <span className="font-normal">{course.duration}</span>
                                                        </div>
                                                        <div className="flex items-center gap-2">
                                                            <BookOpen className="h-4 w-4 text-[var(--color-ed-blue-primary)] shrink-0" />
                                                            <span className="font-normal">{course.lessons} Modules</span>
                                                        </div>
                                                    </div>
                                                </CardContent>

                                                <CardFooter className="px-6 pb-6 pt-2 flex flex-col gap-4 mt-auto">
                                                    <div className="flex items-baseline gap-2 w-full">
                                                        <span className="font-normal text-2xl text-gray-900">₹{course.price}</span>
                                                        {index % 2 === 0 && <span className="text-sm text-gray-400 line-through font-normal">₹{(course.price * 1.5).toFixed(0)}</span>}
                                                    </div>
                                                    <Link href={`/courses/${course.id}`} className="w-full">
                                                        <Button
                                                            className="w-full rounded-xl h-12 bg-[var(--color-ed-blue-primary)] hover:bg-[#5a46e5] text-white font-normal text-sm transition-all group-hover:shadow-[0_8px_25px_rgba(70,53,177,0.3)]"
                                                        >
                                                            View Course Details
                                                            <ArrowRight className="h-4 w-4 ml-2 group-hover:translate-x-1 transition-transform" />
                                                        </Button>
                                                    </Link>
                                                </CardFooter>
                                            </Card>
                                        </motion.div>
                                    ))
                                )}
                            </motion.div>
                        </AnimatePresence>
                    </div>
                </div>
            </div>

            {/* Trusted by Organizations Marquee */}
            <div className="pt-10 pb-12 border-t border-gray-100 bg-white overflow-hidden flex flex-col items-center">
                <div className="container px-4 md:px-6 mb-8 text-center">
                    <p className="text-xs font-normal text-gray-400 uppercase tracking-[0.2em]">Trusted by leading organizations</p>
                </div>
                <div className="w-full relative overflow-hidden flex group">
                    <div className="absolute inset-y-0 left-0 w-24 bg-gradient-to-r from-white to-transparent z-10 pointer-events-none" />
                    <div className="absolute inset-y-0 right-0 w-24 bg-gradient-to-l from-white to-transparent z-10 pointer-events-none" />
                    <div className="animate-marquee whitespace-nowrap flex items-center gap-16 py-2">
                        {PARTNERS.map((partner, i) => (
                            <img
                                key={i}
                                src={partner.src}
                                alt={partner.alt}
                                className="h-10 w-auto object-contain opacity-70 hover:opacity-100 transition-opacity px-4"
                            />
                        ))}
                        {/* Duplicate for seamless looping since the animation relies on negative translation */}
                        {PARTNERS.map((partner, i) => (
                            <img
                                key={`dup-${i}`}
                                src={partner.src}
                                alt={partner.alt}
                                className="h-10 w-auto object-contain opacity-70 hover:opacity-100 transition-opacity px-4"
                            />
                        ))}
                    </div>
                </div>
            </div>

            {/* Learner Support Section */}
            <div className="bg-gradient-to-r from-[#f8f9ff] to-white relative overflow-hidden pt-12 md:pt-20 border-t border-gray-100">
                {/* Decorative Background Elements */}
                <div className="absolute top-0 right-0 w-96 h-96 bg-[var(--color-ed-blue-light)] rounded-bl-full -z-0 opacity-30" />
                <div className="absolute bottom-0 left-0 w-96 h-96 bg-[var(--color-ed-green-light)] rounded-tr-full -z-0 opacity-30" />
                
                <div className="container px-4 md:px-6 max-w-6xl mx-auto relative z-10 flex flex-row items-end justify-between gap-4 md:gap-16">
                        {/* Text Content */}
                        <div className="w-[55%] md:flex-1 text-left flex flex-col justify-center items-start pb-6 pt-4 md:pb-20">
                            <h3 className="text-xl md:text-4xl font-normal text-gray-900 mb-2 md:mb-4 leading-tight">
                                EduWala Learner Support
                            </h3>
                            <p className="text-xs md:text-lg font-medium text-gray-600 mb-4 md:mb-8">
                                Talk to our experts. Available 7 days a week, 10 AM to 7 PM.
                            </p>
                            <Button 
                                onClick={() => setIsCallbackDialogOpen(true)}
                                className="bg-[var(--color-ed-blue-primary)] hover:bg-[#5a46e5] text-white font-normal rounded-xl h-10 md:h-14 px-4 md:px-10 text-xs md:text-lg shadow-[0_8px_25px_rgba(70,53,177,0.25)] hover:shadow-[0_12px_35px_rgba(70,53,177,0.35)] transition-all transform hover:-translate-y-1 whitespace-nowrap"
                            >
                                Request Callback
                            </Button>
                        </div>

                        {/* Image */}
                        <div className="w-[45%] md:flex-1 relative z-10 flex justify-end items-end">
                            <div className="relative w-full max-w-xl translate-y-4 md:translate-y-0">
                                <Image 
                                    src="/assets/avatars/Seramount-Product-Page-Header-Learning-1-1024x619.webp"
                                    alt="EduWala Learner Support"
                                    width={1024}
                                    height={619}
                                    className="object-cover w-full h-auto md:scale-110 origin-bottom"
                                />
                            </div>
                        </div>
                    </div>
                </div>

                <CallbackDialog 
                    isOpen={isCallbackDialogOpen} 
                    onClose={() => setIsCallbackDialogOpen(false)} 
                    courseId={courses.length > 0 ? courses[0].id : undefined}
                />
            </div>
    );
}

export default function CoursesPage() {
    return (
        <Suspense fallback={<div>Loading Courses...</div>}>
            <CoursesContent />
        </Suspense>
    );
}
