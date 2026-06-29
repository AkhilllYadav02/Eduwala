"use client";
import { useEffect, useState, useMemo, Suspense } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { BookOpen, Clock, Star, Search, Filter, Users, Sparkles, Check } from "lucide-react";
import Link from "next/link";
import { fadeInUp, staggerContainer } from "@/lib/animations";
import publicService from "@/services/public.service";
import { ICourse } from "@/types/course";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import { useSearchParams } from "next/navigation"; import Image from "next/image";
import { resolveImageUrl } from "@/utils/image";
const statHighlights = [
    { label: "Expert Instructors", value: "40+ mentors", icon: Users },
    { label: "Career Success", value: "98% placement support", icon: Sparkles },
    { label: "AI Guided", value: "Tailored for your goals", icon: Star },
];

function CoursesContent() {
    const searchParams = useSearchParams();
    const [courses, setCourses] = useState<ICourse[]>([]);
    const [activeCategory, setActiveCategory] = useState("All");
    const [searchQuery, setSearchQuery] = useState(searchParams?.get("search") || "");
    const [categories, setCategories] = useState<string[]>(["All"]);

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
                    price: "₹" + c.price, // Format price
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

            {/* Header Section */}
            <div className="pt-24 pb-12 relative">
                <motion.div
                    initial="initial"
                    animate="animate"
                    variants={fadeInUp}
                    className="container px-4 md:px-6 text-center space-y-5"
                >
                    <div className="space-y-3">
                        <div className="inline-block px-4 py-1.5 rounded-full bg-accent/10 text-accent text-[10px] font-bold uppercase tracking-[0.1em] border border-accent/20 shadow-sm">
                            Course Catalog
                        </div>
                        <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight text-primary">
                            Find Your Future:{" "}
                            <span className="text-gradient-brand italic">Courses for Every Goal</span>
                        </h1>
                        <h2 className="text-lg text-muted-foreground max-w-2xl mx-auto font-medium">
                            From data science to design, master in-demand skills with our expert-led courses. Start your learning journey today.
                        </h2>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-3 pt-6 mx-auto max-w-4xl">
                        {statHighlights.map((stat) => (
                            <div
                                key={stat.label}
                                className="rounded-2xl border border-[rgba(70,53,177,0.15)] bg-white/90 p-4 flex items-center gap-3 shadow-sm"
                            >
                                <div className="h-10 w-10 rounded-2xl flex items-center justify-center bg-[var(--color-ed-blue-light)] text-[var(--color-ed-blue-primary)]">
                                    <stat.icon className="h-5 w-5" />
                                </div>
                                <div>
                                    <p className="text-xs uppercase tracking-[0.3em] text-muted-foreground">{stat.label}</p>
                                    <p className="text-sm font-semibold text-primary">{stat.value}</p>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Premium Search Bar */}
                    <div className="max-w-xl mx-auto relative z-20">
                        <div className="relative flex items-center bg-white/80 border border-[rgba(70,53,177,0.25)] rounded-3xl p-3 pr-2 shadow-[0_20px_50px_rgba(70,53,177,0.15)] focus-within:ring-4 focus-within:ring-accent/10 transition-all">
                            <Search className="h-5 w-5 text-muted-foreground ml-4 group-focus-within:text-accent transition-colors" />
                            <Input
                                className="border-none shadow-none focus-visible:ring-0 text-md text-primary h-12 placeholder:text-muted-foreground font-medium ml-3 bg-transparent"
                                placeholder="Search for a course (e.g., 'Python', 'React')"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                            />
                            <Button
                                className="rounded-2xl px-8 h-12 bg-gradient-to-r from-[var(--color-ed-green-growth)] to-[var(--color-ed-accent-vibrant)] text-white font-bold text-sm shadow-[0_15px_40px_rgba(0,208,132,0.35)] transition-all active:scale-95"
                            >
                                Search
                            </Button>
                        </div>
                    </div>
                </motion.div>
            </div>

            <div className="container pb-20 px-4 md:px-6">
                <div className="flex flex-col lg:flex-row gap-8">

                    {/* Sidebar Filters */}
                    <aside className="lg:w-64 flex-shrink-0">
                        {/* Mobile Horizontal Scroll */}
                        <div className="lg:hidden mb-6 overflow-x-auto pb-4 -mx-4 px-4 no-scrollbar flex gap-3">
                            {activeCategories.map((cat) => (
                                <button
                                    key={cat}
                                    onClick={() => setActiveCategory(cat)}
                                    className={cn(
                                        "px-6 py-2.5 rounded-full text-xs font-bold whitespace-nowrap transition-transform border",
                                        activeCategory === cat
                                            ? "bg-gradient-to-r from-[var(--color-ed-blue-primary)] to-[var(--color-ed-green-growth)] text-white border-transparent shadow-[0_15px_40px_rgba(70,53,177,0.35)] transform scale-105"
                                            : "bg-white text-muted-foreground border-gray-100 hover:border-[var(--color-ed-blue-primary)] hover:text-primary hover:scale-105"
                                    )}
                                >
                                    {cat}
                                </button>
                            ))}
                        </div>

                        {/* Desktop Sidebar */}
                        <div className="hidden lg:block sticky top-24 space-y-8">
                            <div>
                                <h3 className="text-xs font-black text-primary uppercase tracking-[0.2em] mb-6 border-b border-gray-100 pb-3 flex items-center justify-between">
                                    Browse by <span className="text-accent underline decoration-accent/20 underline-offset-4">Category</span>
                                </h3>
                                <div className="space-y-1.5">
                                    {activeCategories.map((cat) => (
                                        <button
                                            key={cat}
                                            onClick={() => setActiveCategory(cat)}
                                            className={cn(
                                                "w-full text-left px-4 py-3 rounded-2xl text-sm font-semibold transition-all duration-300 flex items-center justify-between group",
                                                activeCategory === cat
                                                    ? "bg-[var(--color-ed-blue-primary)]/10 text-[var(--color-ed-blue-primary)] shadow-[0_6px_20px_rgba(70,53,177,0.2)] ring-1 ring-[var(--color-ed-blue-primary)]/30"
                                                    : "text-muted-foreground hover:bg-white hover:text-primary hover:translate-x-1"
                                            )}
                                        >
                                            {cat}
                                            {activeCategory === cat && (
                                                <motion.div layoutId="activeCheck">
                                                    <Check className="h-4 w-4 text-accent" />
                                                </motion.div>
                                            )}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div>
                                <h3 className="text-sm font-black text-primary uppercase tracking-wider mb-4 border-b border-gray-100 pb-2 flex items-center gap-2">
                                    Filters <Filter className="h-3.5 w-3.5" />
                                </h3>
                                {/* Filter Placeholders */}
                                <div className="space-y-4">
                                    <div className="space-y-2">
                                        <label className="text-xs font-bold text-gray-500">Price Range</label>
                                        <div className="flex items-center gap-2">
                                            <Input type="number" placeholder="Min" className="h-8 text-xs rounded-lg bg-white" />
                                            <span className="text-gray-300">-</span>
                                            <Input type="number" placeholder="Max" className="h-8 text-xs rounded-lg bg-white" />
                                        </div>
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-xs font-bold text-gray-500">Level</label>
                                        <div className="flex flex-wrap gap-2">
                                            {["Beginner", "Intermediate", "Advanced"].map(lvl => (
                                                <button
                                                    key={lvl}
                                                    className="px-3 py-1.5 bg-white/80 border border-[rgba(70,53,177,0.25)] rounded-full text-[10px] font-semibold text-primary hover:border-[var(--color-ed-green-growth)] hover:text-[var(--color-ed-green-growth)] transition-colors"
                                                >
                                                    {lvl}
                                                </button>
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
                            <h2 className="text-xl font-bold text-primary">
                                {activeCategory === "All" ? "All Courses" : `${activeCategory} Courses`}
                                <span className="text-muted-foreground text-sm font-normal ml-2">({filteredCourses.length})</span>
                            </h2>
                            {/* Sort Dropdown Placeholder */}
                            <div className="flex items-center gap-2 text-xs text-muted-foreground">
                                <span>Sort by:</span>
                                <select className="bg-transparent font-bold text-primary outline-none cursor-pointer">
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
                                    <div className="col-span-full py-20 px-6">
                                        <motion.div
                                            initial={{ opacity: 0, y: 20 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            className="max-w-xl mx-auto text-center space-y-8 p-10 rounded-[32px] bg-white border border-[rgba(70,53,177,0.1)] shadow-[0_30px_70px_rgba(70,53,177,0.12)] relative overflow-hidden"
                                        >
                                            <div className="absolute top-0 right-0 w-32 h-32 bg-accent/5 rounded-full -mr-16 -mt-16 blur-2xl" />
                                            <div className="absolute bottom-0 left-0 w-32 h-32 bg-primary/5 rounded-full -ml-16 -mb-16 blur-2xl" />

                                            <div className="w-20 h-20 bg-accent/10 rounded-full flex items-center justify-center mx-auto mb-6">
                                                <Sparkles className="h-10 w-10 text-accent animate-pulse" />
                                            </div>

                                            <div className="space-y-4">
                                                <h3 className="text-2xl font-black text-primary">Course Coming Soon!</h3>
                                                <p className="text-muted-foreground font-medium leading-relaxed">
                                                    Right now this section is in the development phase, but don&apos;t let that stop your progress.
                                                </p>
                                                <div className="p-6 rounded-2xl bg-slate-50 border border-slate-100">
                                                    <p className="text-primary font-black text-lg mb-2">
                                                        Book a 1-on-1 Counselling Session
                                                    </p>
                                                    <p className="text-accent font-black text-3xl">
                                                        at just <span className="line-through text-muted-foreground/50 text-xl font-bold">₹999</span> ₹399
                                                    </p>
                                                </div>
                                            </div>

                                            <Link href="/contact" className="block">
                                                <Button className="w-full h-14 rounded-2xl bg-primary hover:bg-primary/90 text-white font-black text-lg shadow-xl shadow-primary/20 transition-all hover:scale-[1.02] active:scale-95">
                                                    Book My Session Now
                                                </Button>
                                            </Link>

                                            <p className="text-xs text-muted-foreground font-bold uppercase tracking-widest">
                                                Limited Slots Available for this Week
                                            </p>
                                        </motion.div>
                                    </div>
                                ) : (
                                    filteredCourses.map((course, index) => (
                                        <motion.div key={course.id} variants={fadeInUp}>
                                            <Card className="flex flex-col h-full overflow-hidden rounded-[28px] border border-[rgba(70,53,177,0.12)] bg-white/90 shadow-[0_20px_60px_rgba(70,53,177,0.15)] transition-all duration-500 hover:-translate-y-1.5">
                                                <div className="m-4 rounded-[26px] relative overflow-hidden aspect-[16/10] bg-[var(--color-ed-blue-primary)] group">
                                                    {course.thumbnail ? (
                                                        <Image
                                                            src={resolveImageUrl(course.thumbnail, '/placeholder-course.png')}
                                                            alt={course.title}
                                                            fill
                                                            className="object-cover group-hover:scale-110 transition-transform duration-700"
                                                            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                                                        />
                                                    ) : (
                                                        <div className="absolute inset-0 bg-gradient-to-br from-[var(--color-ed-blue-primary)] via-[rgba(70,53,177,0.9)] to-[var(--color-ed-green-growth)] flex items-center justify-center opacity-90">
                                                            <BookOpen className="h-14 w-14 text-white/40 group-hover:text-white/60 group-hover:rotate-12 transition-all duration-700" />
                                                        </div>
                                                    )}
                                                    {index <= 1 && activeCategory === "All" && !searchQuery && (
                                                        <div className="absolute top-4 left-4 z-10">
                                                            <span className="bg-[var(--color-ed-green-growth)]/95 px-4 py-1.5 rounded-xl text-[9px] font-black text-white uppercase tracking-wider shadow-xl flex items-center gap-1.5">
                                                                <Sparkles className="h-3 w-3" />
                                                                Recommended
                                                            </span>
                                                        </div>
                                                    )}
                                                    <div className="absolute top-4 right-4 z-10">
                                                        <div className="bg-white/80 backdrop-blur px-3 py-1 rounded-full text-[10px] font-black text-primary flex items-center gap-1.5 shadow-md">
                                                            <Star className="h-3 w-3 fill-[var(--color-ed-green-growth)]" />
                                                            {course.rating}
                                                        </div>
                                                    </div>
                                                </div>

                                                <CardHeader className="px-6 pb-3 pt-0">
                                                    <div className="flex items-center gap-2 mb-2">
                                                        <div className="h-6 w-6 rounded-2xl bg-[var(--color-ed-green-light)] flex items-center justify-center text-[var(--color-ed-green-growth)]">
                                                            <Users className="h-3 w-3" />
                                                        </div>
                                                        <span className="text-[10px] font-bold tracking-[0.2em] uppercase text-muted-foreground">
                                                            {course.level}
                                                        </span>
                                                    </div>
                                                    <Link href={`/courses/${course.id}`}>
                                                        <h3 className="text-xl font-bold text-primary tracking-tight leading-tight group-hover:text-accent transition-colors cursor-pointer min-h-[3rem] line-clamp-2">
                                                            {course.title}
                                                        </h3>
                                                    </Link>
                                                    <p className="text-[12px] text-muted-foreground font-medium mt-2">By {course.instructor}</p>
                                                </CardHeader>

                                                <CardContent className="px-6 py-0">
                                                    <div className="flex items-center gap-6 text-[12px] text-muted-foreground border-t border-[rgba(15,23,42,0.08)] pt-4 mt-3">
                                                        <div className="flex items-center gap-2">
                                                            <Clock className="h-4 w-4 text-[var(--color-ed-green-growth)]" />
                                                            <span className="font-semibold text-primary">{course.duration}</span>
                                                        </div>
                                                        <div className="flex items-center gap-2">
                                                            <BookOpen className="h-4 w-4 text-[var(--color-ed-blue-primary)]" />
                                                            <span className="font-semibold text-primary">{course.lessons} Lessons</span>
                                                        </div>
                                                    </div>
                                                </CardContent>

                                                <CardFooter className="px-6 pb-6 pt-4 flex items-center justify-between mt-auto bg-[rgba(255,255,255,0.85)] border-t border-[rgba(70,53,177,0.1)]">
                                                    <div>
                                                        <p className="text-[9px] font-bold uppercase tracking-[0.4em] text-muted-foreground mb-1">
                                                            Investment
                                                        </p>
                                                        <div className="font-black text-2xl text-primary">{course.price}</div>
                                                    </div>
                                                    <Link href={`/courses/${course.id}`}>
                                                        <Button
                                                            size="sm"
                                                            className="rounded-2xl px-6 h-12 bg-gradient-to-r from-[var(--color-ed-green-growth)] to-[var(--color-ed-accent-vibrant)] text-white font-bold text-xs shadow-[0_20px_50px_rgba(0,208,132,0.35)] transition-all hover:scale-105 active:scale-95"
                                                        >
                                                            Enroll Now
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
