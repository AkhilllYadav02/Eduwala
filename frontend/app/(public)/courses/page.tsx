"use client";
import { useEffect, useState, useMemo, Suspense } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { BookOpen, Clock, Star, Search, Filter, Users, Sparkles, Check } from "lucide-react";
import Link from "next/link";
import { fadeInUp, staggerContainer } from "@/lib/animations";
import adminService from "@/services/admin.service";
import { ICourse } from "@/types/course";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import { useRouter, useSearchParams } from "next/navigation";

function CoursesContent() {
    const searchParams = useSearchParams();
    const router = useRouter();
    const [courses, setCourses] = useState<ICourse[]>([]);
    const [activeCategory, setActiveCategory] = useState("All");
    const [searchQuery, setSearchQuery] = useState(searchParams?.get("search") || "");

    useEffect(() => {
        const fetchCourses = async () => {
            try {
                const data = await adminService.getCourses(true);
                // Transform data to populate UI-only fields
                const transformed = data.map((c: any) => ({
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
    useEffect(() => {
        const search = searchParams?.get("search");
        if (search !== null && search !== undefined) {
            setSearchQuery(search);
        }
    }, [searchParams]);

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

    const categories = ["All", "Development", "Design", "Business", "Marketing", "Data Science"];

    return (
        <div className="min-h-screen bg-muted relative overflow-hidden">
            {/* Background Accents */}
            <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-accent/5 rounded-full blur-[120px] -z-10" />
            <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-primary/5 rounded-full blur-[120px] -z-10" />

            {/* Header Section */}
            <div className="pt-16 pb-8 relative">
                <motion.div
                    initial="initial"
                    animate="animate"
                    variants={fadeInUp}
                    className="container px-4 md:px-6 text-center space-y-5"
                >
                    <div className="space-y-3">
                        <div className="inline-block px-3 py-1 rounded-sm bg-accent/10 text-accent text-[10px] font-bold uppercase tracking-widest border border-accent/20">
                            Course Catalog
                        </div>
                        <h1 className="text-3xl md:text-4xl font-black tracking-tight text-primary">
                            Find Your Future: <span className="text-accent">Courses for Every Goal</span>
                        </h1>
                        <h2 className="text-lg text-muted-foreground max-w-2xl mx-auto">
                            From data science to design, master in-demand skills with our expert-led courses. Start your learning journey today.
                        </h2>
                    </div>

                    {/* Premium Search Bar */}
                    <div className="max-w-xl mx-auto relative z-20">
                        <div className="relative flex items-center bg-white border border-gray-100 rounded-sm p-1.5 pr-1.5 shadow-[0_15px_40px_-15px_rgba(0,0,0,0.1)] group focus-within:ring-2 focus-within:ring-accent/20 transition-all">
                            <Search className="h-4 w-4 text-gray-300 ml-4 group-focus-within:text-accent transition-colors" />
                            <Input
                                className="border-none shadow-none focus-visible:ring-0 text-sm text-primary h-10 placeholder:text-gray-300 font-medium"
                                placeholder="Search for a course (e.g., 'Python', 'React')"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                            />
                            <Button className="rounded-sm px-6 h-10 bg-accent hover:bg-accent-hover text-white font-bold text-sm shadow-md shadow-accent/20 transition-transform active:scale-95">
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
                        <div className="lg:hidden mb-6 overflow-x-auto pb-2 -mx-4 px-4 no-scrollbar flex gap-2">
                            {categories.map((cat) => (
                                <button
                                    key={cat}
                                    onClick={() => setActiveCategory(cat)}
                                    className={cn(
                                        "px-4 py-2 rounded-sm text-xs font-bold whitespace-nowrap transition-all border",
                                        activeCategory === cat
                                            ? "bg-primary text-white border-primary shadow-md"
                                            : "bg-white text-muted-foreground border-gray-100"
                                    )}
                                >
                                    {cat}
                                </button>
                            ))}
                        </div>

                        {/* Desktop Sidebar */}
                        <div className="hidden lg:block sticky top-24 space-y-8">
                            <div>
                                <h3 className="text-sm font-black text-primary uppercase tracking-wider mb-4 border-b border-gray-100 pb-2">Category</h3>
                                <div className="space-y-1">
                                    {categories.map((cat) => (
                                        <button
                                            key={cat}
                                            onClick={() => setActiveCategory(cat)}
                                            className={cn(
                                                "w-full text-left px-3 py-2 rounded-sm text-sm font-medium transition-all duration-200 flex items-center justify-between group",
                                                activeCategory === cat
                                                    ? "bg-primary/5 text-primary font-bold shadow-sm"
                                                    : "text-muted-foreground hover:bg-gray-50 hover:text-primary"
                                            )}
                                        >
                                            {cat}
                                            {activeCategory === cat && (
                                                <motion.div layoutId="activeCheck">
                                                    <Check className="h-3.5 w-3.5 text-accent" />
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
                                                <button key={lvl} className="px-2 py-1 bg-white border border-gray-100 rounded-md text-[10px] text-muted-foreground hover:border-primary/20 hover:text-primary transition-colors">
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
                                    <div className="col-span-full py-20 text-center text-muted-foreground">
                                        No courses found matching your criteria.
                                    </div>
                                ) : (
                                    filteredCourses.map((course, index) => (
                                        <motion.div key={course.id} variants={fadeInUp}>
                                            <Card className="overflow-hidden border-none shadow-[0_5px_15px_-10px_rgba(0,0,0,0.05)] hover:shadow-[0_15px_30px_-10px_rgba(0,0,0,0.1)] transition-all duration-500 group rounded-sm bg-white h-full hover:-translate-y-1">
                                                <div className="aspect-[16/10] relative overflow-hidden">
                                                    {/* AI Badge for recommend */}
                                                    {index <= 1 && activeCategory === "All" && !searchQuery && (
                                                        <div className="absolute top-4 left-4 z-10">
                                                            <span className="bg-accent/90 backdrop-blur px-3 py-1 rounded-sm text-[9px] font-black text-white uppercase tracking-widest shadow-sm flex items-center gap-1">
                                                                <Sparkles className="h-2.5 w-2.5" />
                                                                Recommended
                                                            </span>
                                                        </div>
                                                    )}
                                                    <div className="absolute top-4 right-4 z-10">
                                                        <div className="bg-white/90 backdrop-blur px-2.5 py-0.5 rounded-sm text-[10px] font-black text-primary flex items-center gap-1 shadow-sm">
                                                            <Star className="h-2.5 w-2.5 fill-accent text-accent" />
                                                            {course.rating}
                                                        </div>
                                                    </div>

                                                    {/* Gradient Placeholder */}
                                                    <div className="absolute inset-0 bg-gradient-to-br from-primary to-slate-900 group-hover:scale-110 transition-transform duration-700 flex items-center justify-center opacity-90">
                                                        {/* Normally Image here, fallback to icon */}
                                                        <BookOpen className="h-12 w-12 text-white group-hover:rotate-12 transition-transform duration-700" />
                                                    </div>
                                                </div>

                                                <CardHeader className="p-5 pb-2">
                                                    <div className="flex items-center gap-2 mb-2">
                                                        <div className="h-5 w-5 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                                                            <Users className="h-2.5 w-2.5" />
                                                        </div>
                                                        <span className="text-[10px] font-bold text-gray-400 capitalize">{course.level}</span>
                                                    </div>
                                                    <Link href={`/courses/${course.id}`}>
                                                        <h3 className="text-base font-black text-primary leading-tight group-hover:text-accent transition-colors cursor-pointer min-h-[2.5rem] line-clamp-2">
                                                            {course.title}
                                                        </h3>
                                                    </Link>
                                                    <p className="text-[11px] text-gray-400 font-medium py-1">By {course.instructor}</p>
                                                </CardHeader>

                                                <CardContent className="px-5 py-0">
                                                    <div className="flex items-center gap-4 text-[11px] text-gray-400 border-t border-gray-50 pt-4">
                                                        <div className="flex items-center gap-1.5">
                                                            <Clock className="h-3 w-3 text-accent" />
                                                            <span className="font-bold">{course.duration}</span>
                                                        </div>
                                                        <div className="flex items-center gap-1.5">
                                                            <BookOpen className="h-3 w-3 text-accent" />
                                                            <span className="font-bold">{course.lessons} Lessons</span>
                                                        </div>
                                                    </div>
                                                </CardContent>

                                                <CardFooter className="p-5 pt-4 flex items-center justify-between mt-auto">
                                                    <div className="flex flex-col">
                                                        <span className="text-[9px] font-black text-gray-300 uppercase tracking-widest">Price</span>
                                                        <div className="font-black text-lg text-primary">{course.price}</div>
                                                    </div>
                                                    <Link href={`/courses/${course.id}`}>
                                                        <Button size="sm" className="rounded-sm px-5 py-0 h-9 bg-accent hover:bg-accent-hover text-white font-bold shadow-md shadow-accent/20 transition-all text-xs">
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