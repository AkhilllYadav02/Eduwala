"use client";

import { useState } from "react";
import {
    Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
    User, Mail, Phone, MapPin, GraduationCap, Wallet,
    Briefcase, MessageSquare, Send, CheckCircle2, Loader2
} from "lucide-react";
import { toast } from "sonner";
import { studentService } from "@/services/student.service";

interface LeadFormDialogProps {
    isOpen: boolean;
    onClose: () => void;
    courseId: string;
    courseTitle: string;
    initialData?: {
        name?: string;
        email?: string;
    };
}

const BUDGET_OPTIONS = ["Below ₹50,000", "₹50,000 - ₹1,00,000", "₹1,00,000 - ₹3,00,000", "Above ₹3,00,000", "Not sure yet"];
const QUALIFICATION_OPTIONS = ["10th Pass", "12th Pass", "Diploma", "Under Graduate", "Graduate", "Post Graduate", "Other"];
const WORK_EXPERIENCE_OPTIONS = ["Fresher (0 years)", "Less than 1 year", "1-3 years", "3-5 years", "5+ years"];

export function LeadFormDialog({ isOpen, onClose, courseId, courseTitle, initialData }: LeadFormDialogProps) {
    const [isLoading, setIsLoading] = useState(false);
    const [isSuccess, setIsSuccess] = useState(false);
    const [formData, setFormData] = useState({
        name: initialData?.name || "",
        email: initialData?.email || "",
        phone: "",
        city: "",
        qualification: "",
        budget: "",
        workExperience: "",
        message: "",
    });

    const set = (key: string, value: string) =>
        setFormData((prev) => ({ ...prev, [key]: value }));

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!formData.phone || formData.phone.length < 10) {
            toast.error("Please enter a valid phone number");
            return;
        }
        setIsLoading(true);
        try {
            await studentService.createLead({
                courseId,
                name: formData.name,
                email: formData.email,
                phone: formData.phone,
                city: formData.city,
                qualification: formData.qualification,
                budget: formData.budget,
                workExperience: formData.workExperience,
                message: formData.message,
                source: "COURSE_DETAIL_APPLY",
            });
            setIsSuccess(true);
            toast.success("Application submitted successfully!");
            setTimeout(() => { setIsSuccess(false); onClose(); }, 3000);
        } catch {
            toast.error("Failed to submit application. Please try again.");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="sm:max-w-[560px] border-none shadow-2xl rounded-[2.5rem] bg-white p-0 overflow-hidden max-h-[90vh] flex flex-col">
                {isSuccess ? (
                    <div className="py-20 flex flex-col items-center justify-center text-center px-10 space-y-6">
                        <div className="h-24 w-24 bg-green-50 rounded-full flex items-center justify-center animate-bounce">
                            <CheckCircle2 size={48} className="text-green-500" />
                        </div>
                        <div className="space-y-2">
                            <h3 className="text-2xl font-black text-slate-900">Application Sent!</h3>
                            <p className="text-slate-500 font-medium leading-relaxed">
                                Thank you for your interest in <span className="text-primary font-normal">{courseTitle}</span>.
                                Our academic counsellor will get in touch with you shortly.
                            </p>
                        </div>
                        <Button onClick={onClose} className="rounded-xl h-12 px-8 bg-green-600 hover:bg-green-700 text-white font-normal">
                            Got it, thanks!
                        </Button>
                    </div>
                ) : (
                    <>
                        <div className="bg-primary/5 p-8 border-b border-slate-50 relative overflow-hidden flex-shrink-0">
                            <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 blur-3xl rounded-full translate-x-1/2 -translate-y-1/2" />
                            <DialogHeader>
                                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-[10px] font-black uppercase tracking-widest mb-4 w-fit">
                                    <Send size={12} /> Get Course Details
                                </div>
                                <DialogTitle className="text-2xl font-black text-slate-900 leading-tight">Apply for Admissions</DialogTitle>
                                <DialogDescription className="text-slate-500 font-medium">
                                    Fill in your details for <span className="text-primary font-normal">{courseTitle}</span>.
                                </DialogDescription>
                            </DialogHeader>
                        </div>

                        <form onSubmit={handleSubmit} className="overflow-y-auto flex-1">
                            <div className="p-8 space-y-5">
                                {/* Name + Phone */}
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Full Name *</Label>
                                        <div className="relative">
                                            <User className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 h-4 w-4" />
                                            <Input required placeholder="John Doe" value={formData.name} onChange={(e) => set("name", e.target.value)}
                                                className="h-12 pl-12 rounded-xl border-slate-100 bg-slate-50/50 focus:bg-white font-medium" />
                                        </div>
                                    </div>
                                    <div className="space-y-2">
                                        <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Phone *</Label>
                                        <div className="relative">
                                            <Phone className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 h-4 w-4" />
                                            <Input required type="tel" placeholder="+91 99999 88888" value={formData.phone} onChange={(e) => set("phone", e.target.value)}
                                                className="h-12 pl-12 rounded-xl border-slate-100 bg-slate-50/50 focus:bg-white font-medium" />
                                        </div>
                                    </div>
                                </div>

                                {/* Email + City */}
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Email *</Label>
                                        <div className="relative">
                                            <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 h-4 w-4" />
                                            <Input required type="email" placeholder="john@example.com" value={formData.email} onChange={(e) => set("email", e.target.value)}
                                                className="h-12 pl-12 rounded-xl border-slate-100 bg-slate-50/50 focus:bg-white font-medium" />
                                        </div>
                                    </div>
                                    <div className="space-y-2">
                                        <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400">City</Label>
                                        <div className="relative">
                                            <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 h-4 w-4" />
                                            <Input placeholder="Delhi, Mumbai..." value={formData.city} onChange={(e) => set("city", e.target.value)}
                                                className="h-12 pl-12 rounded-xl border-slate-100 bg-slate-50/50 focus:bg-white font-medium" />
                                        </div>
                                    </div>
                                </div>

                                {/* Qualification + Budget */}
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Qualification</Label>
                                        <Select value={formData.qualification} onValueChange={(v) => set("qualification", v)}>
                                            <SelectTrigger className="h-12 rounded-xl border-slate-100 bg-slate-50/50 font-medium">
                                                <GraduationCap className="h-4 w-4 text-slate-400 mr-2" />
                                                <SelectValue placeholder="Your qualification" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {QUALIFICATION_OPTIONS.map((q) => (
                                                    <SelectItem key={q} value={q}>{q}</SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    </div>
                                    <div className="space-y-2">
                                        <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Budget</Label>
                                        <Select value={formData.budget} onValueChange={(v) => set("budget", v)}>
                                            <SelectTrigger className="h-12 rounded-xl border-slate-100 bg-slate-50/50 font-medium">
                                                <Wallet className="h-4 w-4 text-slate-400 mr-2" />
                                                <SelectValue placeholder="Your budget" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {BUDGET_OPTIONS.map((b) => (
                                                    <SelectItem key={b} value={b}>{b}</SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    </div>
                                </div>

                                {/* Work Experience */}
                                <div className="space-y-2">
                                    <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Work Experience</Label>
                                    <Select value={formData.workExperience} onValueChange={(v) => set("workExperience", v)}>
                                        <SelectTrigger className="h-12 rounded-xl border-slate-100 bg-slate-50/50 font-medium">
                                            <Briefcase className="h-4 w-4 text-slate-400 mr-2" />
                                            <SelectValue placeholder="Your work experience" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {WORK_EXPERIENCE_OPTIONS.map((w) => (
                                                <SelectItem key={w} value={w}>{w}</SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>

                                {/* Message */}
                                <div className="space-y-2">
                                    <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Any specific question?</Label>
                                    <div className="relative">
                                        <MessageSquare className="absolute left-4 top-4 text-slate-400 h-4 w-4" />
                                        <Textarea placeholder="Ask about curriculum, batch timings, etc."
                                            value={formData.message} onChange={(e) => set("message", e.target.value)}
                                            className="min-h-[90px] pl-12 rounded-xl border-slate-100 bg-slate-50/50 focus:bg-white font-medium pt-3" />
                                    </div>
                                </div>
                            </div>

                            <DialogFooter className="px-8 pb-8">
                                <Button type="submit" disabled={isLoading}
                                    className="w-full h-14 rounded-xl bg-primary hover:bg-primary/90 shadow-xl shadow-primary/20 text-white font-black text-xs uppercase tracking-[0.2em] gap-2 transition-all hover:scale-[1.02] active:scale-95 disabled:opacity-70">
                                    {isLoading ? <Loader2 className="animate-spin" /> : <>Submit Application <ArrowRight size={16} /></>}
                                </Button>
                            </DialogFooter>
                        </form>
                    </>
                )}
            </DialogContent>
        </Dialog>
    );
}

const ArrowRight = ({ size }: { size: number }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M5 12H19" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
        <path d="M12 5L19 12L12 19" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
);
