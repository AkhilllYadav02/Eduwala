"use client";

import { useState } from "react";
import { 
    Dialog, 
    DialogContent, 
    DialogHeader, 
    DialogTitle, 
    DialogDescription,
    DialogFooter
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { 
    User, 
    Mail, 
    Phone, 
    MessageSquare, 
    Send, 
    CheckCircle2,
    Loader2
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

export function LeadFormDialog({ isOpen, onClose, courseId, courseTitle, initialData }: LeadFormDialogProps) {
    const [isLoading, setIsLoading] = useState(false);
    const [isSuccess, setIsSuccess] = useState(false);
    const [formData, setFormData] = useState({
        name: initialData?.name || "",
        email: initialData?.email || "",
        phone: "",
        message: ""
    });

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
                message: formData.message,
                source: "COURSE_DETAIL_APPLY"
            });
            setIsSuccess(true);
            toast.success("Application submitted successfully!");
            setTimeout(() => {
                setIsSuccess(false);
                onClose();
            }, 3000);
        } catch (error) {
            console.error("Lead submission failed", error);
            toast.error("Failed to submit application. Please try again.");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="sm:max-w-[500px] border-none shadow-2xl rounded-[2.5rem] bg-white p-0 overflow-hidden">
                {isSuccess ? (
                    <div className="py-20 flex flex-col items-center justify-center text-center px-10 space-y-6">
                        <div className="h-24 w-24 bg-green-50 rounded-full flex items-center justify-center animate-bounce">
                            <CheckCircle2 size={48} className="text-green-500" />
                        </div>
                        <div className="space-y-2">
                            <h3 className="text-2xl font-black text-slate-900">Application Sent!</h3>
                            <p className="text-slate-500 font-medium leading-relaxed">
                                Thank you for your interest in <span className="text-primary font-bold">{courseTitle}</span>. 
                                Our academic counsellor will get in touch with you shortly.
                            </p>
                        </div>
                        <Button onClick={onClose} className="rounded-2xl h-12 px-8 bg-green-600 hover:bg-green-700 text-white font-bold">
                            Got it, thanks!
                        </Button>
                    </div>
                ) : (
                    <>
                        <div className="bg-primary/5 p-8 border-b border-slate-50 relative overflow-hidden">
                            <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 blur-3xl rounded-full translate-x-1/2 -translate-y-1/2" />
                            <DialogHeader>
                                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-[10px] font-black uppercase tracking-widest mb-4 w-fit">
                                    <Send size={12} />
                                    Get Course Details
                                </div>
                                <DialogTitle className="text-2xl font-black text-slate-900 leading-tight">Apply for Admissions</DialogTitle>
                                <DialogDescription className="text-slate-500 font-medium">
                                    Fill in your details for <span className="text-primary font-bold">{courseTitle}</span>.
                                </DialogDescription>
                            </DialogHeader>
                        </div>

                        <form onSubmit={handleSubmit} className="p-8 space-y-6">
                            <div className="grid grid-cols-1 gap-6">
                                <div className="space-y-2">
                                    <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Full Name</Label>
                                    <div className="relative">
                                        <User className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 h-4 w-4" />
                                        <Input 
                                            required
                                            placeholder="Ex: John Doe"
                                            value={formData.name}
                                            onChange={(e) => setFormData({...formData, name: e.target.value})}
                                            className="h-12 pl-12 rounded-xl border-slate-100 bg-slate-50/50 focus:bg-white transition-all font-medium"
                                        />
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Email Address</Label>
                                    <div className="relative">
                                        <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 h-4 w-4" />
                                        <Input 
                                            required
                                            type="email"
                                            placeholder="john@example.com"
                                            value={formData.email}
                                            onChange={(e) => setFormData({...formData, email: e.target.value})}
                                            className="h-12 pl-12 rounded-xl border-slate-100 bg-slate-50/50 focus:bg-white transition-all font-medium"
                                        />
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Phone Number (Required)</Label>
                                    <div className="relative">
                                        <Phone className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 h-4 w-4" />
                                        <Input 
                                            required
                                            type="tel"
                                            placeholder="+91 999 888 7766"
                                            value={formData.phone}
                                            onChange={(e) => setFormData({...formData, phone: e.target.value})}
                                            className="h-12 pl-12 rounded-xl border-slate-100 bg-slate-50/50 focus:bg-white transition-all font-medium"
                                        />
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Any specific question?</Label>
                                    <div className="relative">
                                        <MessageSquare className="absolute left-4 top-4 text-slate-400 h-4 w-4" />
                                        <Textarea 
                                            placeholder="Ask about curriculum, batch timings, etc."
                                            value={formData.message}
                                            onChange={(e) => setFormData({...formData, message: e.target.value})}
                                            className="min-h-[100px] pl-12 rounded-xl border-slate-100 bg-slate-50/50 focus:bg-white transition-all font-medium pt-3"
                                        />
                                    </div>
                                </div>
                            </div>

                            <DialogFooter className="pt-4">
                                <Button 
                                    className="w-full h-14 rounded-2xl bg-primary hover:bg-primary-hover shadow-xl shadow-primary/20 text-white font-black text-xs uppercase tracking-[0.2em] gap-2 transition-all hover:scale-[1.02] active:scale-95 disabled:opacity-70"
                                    disabled={isLoading}
                                >
                                    {isLoading ? (
                                        <Loader2 className="animate-spin" />
                                    ) : (
                                        <>Submit Application <ArrowRight size={16} /></>
                                    )}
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
