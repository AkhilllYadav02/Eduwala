"use client";

import { useState, useEffect } from "react";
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
    Briefcase, MessageSquare, CheckCircle2, Loader2, Send
} from "lucide-react";
import { toast } from "sonner";
import { studentService } from "@/services/student.service";

interface EnquiryFormDialogProps {
    isOpen: boolean;
    onClose: () => void;
    institutionName: string;
    institutionId: string;
    courses: { id: string; title: string; fallbackId?: string }[];
    enquiryType: "apply" | "counselling" | "eligibility";
}

const BUDGET_OPTIONS = ["Below ₹50,000", "₹50,000 - ₹1,00,000", "₹1,00,000 - ₹3,00,000", "Above ₹3,00,000", "Not sure yet"];
const QUALIFICATION_OPTIONS = ["10th Pass", "12th Pass", "Diploma", "Under Graduate", "Graduate", "Post Graduate", "Other"];
const WORK_EXPERIENCE_OPTIONS = ["Fresher (0 years)", "Less than 1 year", "1-3 years", "3-5 years", "5+ years"];

const TITLE_MAP = {
    apply: { title: "Apply for Admission", sub: "Fill in your details and we'll get back to you shortly." },
    counselling: { title: "Book Counselling Session", sub: "Talk to an expert who'll guide you through the right program." },
    eligibility: { title: "Check Your Eligibility", sub: "We'll review your profile and let you know if you qualify." },
};

export function EnquiryFormDialog({
    isOpen, onClose, institutionName, institutionId, courses, enquiryType
}: EnquiryFormDialogProps) {
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);
    const [formData, setFormData] = useState({
        name: "",
        email: "",
        phone: "",
        city: "",
        qualification: "",
        interestedCourse: "",
        budget: "",
        workExperience: "",
        message: "",
    });

    useEffect(() => {
        if (isOpen) {
            setFormData({
                name: "",
                email: "",
                phone: "",
                city: "",
                qualification: "",
                interestedCourse: courses[0]?.id || "",
                budget: "",
                workExperience: "",
                message: "",
            });
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [isOpen]);

    const set = (key: string, value: string) =>
        setFormData((prev) => ({ ...prev, [key]: value }));

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!formData.phone || formData.phone.length < 10) {
            toast.error("Please enter a valid phone number");
            return;
        }
        if (!formData.interestedCourse) {
            toast.error("Please select a program");
            return;
        }
        setLoading(true);

        const selected = courses.find(c => c.id === formData.interestedCourse);
        let courseIdToSend = formData.interestedCourse;
        let selectedProgramText = "";

        if (selected) {
            selectedProgramText = selected.title;
            if (selected.id.startsWith("none-")) {
                if (selected.fallbackId) {
                    courseIdToSend = selected.fallbackId;
                } else {
                    // Let backend handle it using institutionId and any/default courses
                    courseIdToSend = selected.id;
                }
            }
        }

        const finalMessage = formData.message
            ? `${formData.message}\n\nSelected Program: ${selectedProgramText}`
            : `Selected Program: ${selectedProgramText}`;

        try {
            await studentService.createLead({
                courseId: courseIdToSend,
                institutionId: institutionId,
                name: formData.name,
                email: formData.email,
                phone: formData.phone,
                city: formData.city,
                qualification: formData.qualification,
                budget: formData.budget,
                workExperience: formData.workExperience,
                message: finalMessage,
                source: enquiryType === "apply" ? "INSTITUTION_APPLY"
                    : enquiryType === "counselling" ? "INSTITUTION_COUNSELLING"
                    : "INSTITUTION_ELIGIBILITY",
            });
            setSuccess(true);
            setTimeout(() => { setSuccess(false); onClose(); }, 3000);
        } catch {
            toast.error("Failed to submit. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    const info = TITLE_MAP[enquiryType];

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="sm:max-w-[560px] border-none shadow-2xl rounded-[2.5rem] bg-white p-0 overflow-hidden max-h-[90vh] flex flex-col">
                {success ? (
                    <div className="py-20 flex flex-col items-center justify-center text-center px-10 space-y-6">
                        <div className="h-24 w-24 bg-green-50 rounded-full flex items-center justify-center">
                            <CheckCircle2 size={48} className="text-green-500" />
                        </div>
                        <div className="space-y-2">
                            <h3 className="text-2xl font-black text-slate-900">Enquiry Submitted!</h3>
                            <p className="text-slate-500 font-medium leading-relaxed">
                                Thank you for your interest in <span className="text-primary font-normal">{institutionName}</span>.
                                Our counsellor will contact you shortly.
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
                                    <Send size={12} /> {institutionName}
                                </div>
                                <DialogTitle className="text-2xl font-black text-slate-900">{info.title}</DialogTitle>
                                <DialogDescription className="text-slate-500 font-medium">{info.sub}</DialogDescription>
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

                                {/* Qualification + Interested Course */}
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
                                        <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Program *</Label>
                                        <Select value={formData.interestedCourse} onValueChange={(v) => set("interestedCourse", v)}>
                                            <SelectTrigger className="h-12 rounded-xl border-slate-100 bg-slate-50/50 font-medium">
                                                <SelectValue placeholder="Select program" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {courses.length === 0 ? (
                                                    <SelectItem value="none" disabled>No courses available</SelectItem>
                                                ) : (
                                                    courses.map((c) => (
                                                        <SelectItem key={c.id} value={c.id}>{c.title}</SelectItem>
                                                    ))
                                                )}
                                            </SelectContent>
                                        </Select>
                                    </div>
                                </div>

                                {/* Budget + Work Experience */}
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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
                                    <div className="space-y-2">
                                        <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Work Experience</Label>
                                        <Select value={formData.workExperience} onValueChange={(v) => set("workExperience", v)}>
                                            <SelectTrigger className="h-12 rounded-xl border-slate-100 bg-slate-50/50 font-medium">
                                                <Briefcase className="h-4 w-4 text-slate-400 mr-2" />
                                                <SelectValue placeholder="Experience" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {WORK_EXPERIENCE_OPTIONS.map((w) => (
                                                    <SelectItem key={w} value={w}>{w}</SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    </div>
                                </div>

                                {/* Message */}
                                <div className="space-y-2">
                                    <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Message (Optional)</Label>
                                    <div className="relative">
                                        <MessageSquare className="absolute left-4 top-4 text-slate-400 h-4 w-4" />
                                        <Textarea placeholder="Any specific questions or requirements..."
                                            value={formData.message} onChange={(e) => set("message", e.target.value)}
                                            className="min-h-[90px] pl-12 rounded-xl border-slate-100 bg-slate-50/50 focus:bg-white font-medium pt-3" />
                                    </div>
                                </div>
                            </div>

                            <DialogFooter className="px-8 pb-8">
                                <Button type="submit" disabled={loading}
                                    className="w-full h-14 rounded-xl bg-primary hover:bg-primary/90 shadow-xl shadow-primary/20 text-white font-black text-xs uppercase tracking-[0.2em] gap-2 transition-all hover:scale-[1.02] active:scale-95">
                                    {loading ? <Loader2 className="animate-spin" /> : "Submit Enquiry"}
                                </Button>
                            </DialogFooter>
                        </form>
                    </>
                )}
            </DialogContent>
        </Dialog>
    );
}
