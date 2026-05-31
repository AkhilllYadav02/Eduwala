"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { Plus, Search, Filter, MoreVertical, Edit2, Trash2, Eye, ExternalLink, BookOpen, GraduationCap, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
    DropdownMenu, 
    DropdownMenuContent, 
    DropdownMenuItem, 
    DropdownMenuTrigger 
} from "@/components/ui/dropdown-menu";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import institutionService from "@/services/institution.service";
import InstitutionCourseForm from "@/components/institution/InstitutionCourseForm";
import { toast } from "sonner";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { fadeInUp, scaleIn, staggerContainer } from "@/lib/animations";

export default function InstitutionCourses() {
    const { data: session } = useSession();
    const [courses, setCourses] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [editingCourse, setEditingCourse] = useState<any>(null);

    const fetchCourses = async () => {
        const accessToken = (session as any)?.user?.accessToken;
        if (!accessToken) {
            setLoading(false);
            return;
        }
        setLoading(true);
        try {
            const data = await institutionService.getMyCourses(accessToken as string);
            setCourses(data);
        } catch (error) {
            console.error("Failed to fetch courses", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCourses();
    }, [session]);

    const handleDelete = async (id: string) => {
        if (!confirm("Are you sure you want to delete this course?")) return;
        const accessToken = (session as any)?.user?.accessToken || (session as any)?.accessToken;
        try {
            if (accessToken) {
                await institutionService.deleteCourse(accessToken as string, id);
            }
            toast.success("Course deleted");
            setCourses(prev => prev.filter(c => c.id !== id));
        } catch (error) {
            toast.error("Failed to delete course");
        }
    };

    const filteredCourses = courses.filter(c => 
        c.title.toLowerCase().includes(search.toLowerCase()) ||
        c.category?.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <div className="space-y-8 font-sans selection:bg-primary/10">
            {/* Header Section */}
            <motion.div 
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex flex-col md:flex-row md:items-center justify-between gap-6"
            >
                <div className="space-y-1">
                    <h1 className="text-xl font-heading font-black text-slate-900 tracking-tight leading-none">Programs & Courses</h1>
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mt-1.5">Manage your courses, programs, and educational offerings.</p>
                </div>
                <Button 
                    className="bg-primary hover:bg-primary-hover text-white font-black h-9 px-5 rounded-xl gap-2 shadow-lg shadow-primary/10 transition-all hover:scale-[1.02] active:scale-[0.98] text-[10px] uppercase tracking-widest"
                    onClick={() => {
                        setEditingCourse(null);
                        setIsFormOpen(true);
                    }}
                >
                    <Plus size={14} />
                    Add New Course
                </Button>
            </motion.div>

            {/* Search & Filter Bar */}
            <Card className="border border-slate-200/60 shadow-[0_8px_30px_rgb(0,0,0,0.04)] bg-white/80 backdrop-blur-xl rounded-xl overflow-hidden">
                <div className="flex items-center px-4 gap-3 h-10">
                    <Search className="text-slate-400" size={16} />
                    <Input 
                        placeholder="Search courses by title, category, or type..." 
                        value={search}
                        onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearch(e.target.value)}
                        className="bg-transparent border-none text-slate-900 focus-visible:ring-0 placeholder:text-slate-300 font-bold text-[11px] uppercase tracking-widest h-full"
                    />
                    <div className="h-4 w-px bg-slate-100 mx-2 hidden md:block" />
                    <Button variant="ghost" size="sm" className="hidden md:flex gap-2 text-slate-300 font-black text-[9px] uppercase tracking-widest h-7 rounded-lg hover:text-primary transition-colors">
                        <Filter size={12} /> Filter
                    </Button>
                </div>
            </Card>

            {loading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {[1, 2, 3].map(i => (
                        <div key={i} className="h-80 bg-white animate-pulse rounded-[2rem] border border-slate-100 shadow-sm"></div>
                    ))}
                </div>
            ) : filteredCourses.length === 0 ? (
                <motion.div 
                    variants={scaleIn}
                    initial="initial"
                    animate="animate"
                    className="flex flex-col items-center justify-center py-24 text-center bg-white/50 backdrop-blur-sm rounded-[3rem] border border-dashed border-slate-200"
                >
                    <div className="h-20 w-20 bg-primary/5 rounded-[2rem] flex items-center justify-center text-primary mb-6">
                        <BookOpen size={32} />
                    </div>
                    <h3 className="text-xl font-bold text-slate-900 leading-none">No Courses Yet</h3>
                    <p className="text-slate-500 mt-3 max-w-xs text-sm font-medium leading-relaxed">You haven't added any courses yet. Click the button above to create your first program.</p>
                </motion.div>
            ) : (
                <motion.div 
                    variants={staggerContainer}
                    initial="initial"
                    animate="animate"
                    className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
                >
                    {filteredCourses.map((course, idx) => (
                        <motion.div key={course.id} variants={fadeInUp} custom={idx}>
                            <Card className="bg-white border border-slate-200/60 rounded-[2rem] overflow-hidden group hover:border-primary/20 transition-all duration-500 shadow-[0_8px_16px_-6px_rgba(0,0,0,0.05)] hover:shadow-[0_24px_48px_-12px_rgba(70,53,177,0.08)]">
                                <div className="aspect-[16/9] relative overflow-hidden bg-slate-50">
                                    {course.thumbnail ? (
                                        <Image 
                                            src={course.thumbnail?.startsWith('http') ? course.thumbnail : `${process.env.NEXT_PUBLIC_API_URL}${course.thumbnail}`} 
                                            alt={course.title} 
                                            fill 
                                            className="object-cover group-hover:scale-110 transition-transform duration-1000 brightness-[0.98]"
                                            unoptimized
                                        />
                                    ) : (
                                        <div className="absolute inset-0 flex items-center justify-center opacity-10">
                                            <GraduationCap size={100} className="text-primary" />
                                        </div>
                                    )}
                                    <div className="absolute top-4 left-4 z-10 flex gap-2">
                                        <Badge className={`border-none px-2.5 py-0.5 rounded-full text-[8px] font-black uppercase tracking-widest shadow-xl backdrop-blur-md ${course.isApproved ? "bg-emerald-500/90 text-white" : "bg-amber-500/90 text-white"}`}>
                                            {course.isApproved ? "Active" : "In-Review"}
                                        </Badge>
                                        <Badge className="bg-primary/90 text-white border-none px-2.5 py-0.5 rounded-full text-[8px] font-black uppercase tracking-widest shadow-xl backdrop-blur-md">
                                            {course.type || "PROGRAM"}
                                        </Badge>
                                    </div>
                                    <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                                </div>
                                <CardContent className="p-5 space-y-4">
                                    <div className="flex justify-between items-start">
                                        <Badge variant="outline" className="border-primary/10 bg-primary/5 text-primary text-[8px] font-black uppercase tracking-widest py-0.5 px-2 rounded-lg">
                                            {course.category || "General"}
                                        </Badge>
                                        <div className="flex items-center gap-1">
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                className="h-7 px-3 text-primary hover:bg-primary/10 rounded-lg text-[10px] font-black uppercase tracking-wider gap-1.5"
                                                onClick={() => { setEditingCourse(course); setIsFormOpen(true); }}
                                            >
                                                <Edit2 size={12} /> Edit
                                            </Button>
                                            <DropdownMenu>
                                                <DropdownMenuTrigger asChild>
                                                    <Button variant="ghost" size="icon" className="h-7 w-7 text-slate-300 hover:text-slate-900 hover:bg-slate-100 rounded-full">
                                                        <MoreVertical size={14} />
                                                    </Button>
                                                </DropdownMenuTrigger>
                                                <DropdownMenuContent align="end" className="bg-white border-slate-100 rounded-xl shadow-2xl min-w-[160px] p-1.5 z-50">
                                                    <DropdownMenuItem className="gap-2.5 cursor-pointer rounded-lg text-xs font-bold text-slate-500 focus:bg-primary/5 focus:text-primary py-2 px-3">
                                                        <ExternalLink size={13} className="text-accent" /> View Analytics
                                                    </DropdownMenuItem>
                                                    <div className="h-px bg-slate-50 my-1 mx-1" />
                                                    <DropdownMenuItem onClick={() => handleDelete(course.id)} className="gap-2.5 cursor-pointer rounded-lg text-xs font-bold text-red-400 focus:bg-red-50 focus:text-red-500 py-2 px-3">
                                                        <Trash2 size={13} /> Delete Course
                                                    </DropdownMenuItem>
                                                </DropdownMenuContent>
                                            </DropdownMenu>
                                        </div>
                                    </div>
                                    
                                    <div className="space-y-1">
                                        <h3 className="font-heading font-black text-base text-slate-900 line-clamp-1 tracking-tight leading-tight group-hover:text-primary transition-colors">{course.title}</h3>
                                        <p className="text-slate-400 text-[10px] font-bold uppercase tracking-widest line-clamp-2 leading-relaxed h-8">{course.shortDesc || "Educational excellence defined."}</p>
                                    </div>
                                    
                                    <div className="grid grid-cols-2 gap-4 pt-4 border-t border-slate-50">
                                        <div className="space-y-0.5">
                                            <p className="text-[8px] text-slate-300 uppercase font-black tracking-widest">Investment</p>
                                            <p className="font-heading font-black text-slate-900 text-sm">₹{course.price?.toLocaleString('en-IN') || "0"}</p>
                                        </div>
                                        <div className="space-y-0.5 text-right">
                                            <p className="text-[8px] text-slate-300 uppercase font-black tracking-widest">Peers</p>
                                            <div className="flex items-center justify-end gap-1.5">
                                                <p className="font-heading font-black text-slate-900 text-sm">{course.studentsCount || 0}</p>
                                                <div className="h-1 w-1 rounded-full bg-accent animate-pulse" />
                                            </div>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        </motion.div>
                    ))}
                </motion.div>
            )}

            <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
                <DialogContent className="max-w-4xl bg-white border-none shadow-2xl rounded-[2.5rem] p-0 overflow-hidden font-sans">
                    <DialogHeader className="px-8 pt-8 pb-4 border-b border-slate-50 bg-slate-50/50">
                        <div className="flex items-center gap-3 mb-1">
                            <div className="p-2 bg-primary/10 rounded-xl">
                                <GraduationCap className="h-5 w-5 text-primary" />
                            </div>
                            <DialogTitle className="text-slate-900 text-xl font-heading font-black tracking-tight">
                                {editingCourse ? "Edit Course" : "Create New Course"}
                            </DialogTitle>
                        </div>
                        <p className="text-xs font-medium text-slate-500">Enter the details of your course to make it live on the platform.</p>
                    </DialogHeader>
                    <div className="max-h-[75vh] overflow-y-auto px-8 py-6 custom-scrollbar">
                        <InstitutionCourseForm 
                            initialData={editingCourse} 
                            onSuccess={() => {
                                setIsFormOpen(false);
                                fetchCourses();
                            }}
                            onCancel={() => setIsFormOpen(false)}
                        />
                    </div>
                    <div className="px-8 py-4 bg-slate-50/80 border-t border-slate-100 flex justify-end gap-3 text-[10px] font-black uppercase text-slate-400 tracking-widest">
                        All changes are saved automatically • EduWala Institution Portal
                    </div>
                </DialogContent>
            </Dialog>
        </div>
    );
}
