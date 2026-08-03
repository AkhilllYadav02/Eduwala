"use client";

import { useState } from "react";
import {
    Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Phone, Loader2, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import { studentService } from "@/services/student.service";
import { useSession } from "next-auth/react";

interface CallbackDialogProps {
    isOpen: boolean;
    onClose: () => void;
    courseId?: string;
}

export function CallbackDialog({ isOpen, onClose, courseId }: CallbackDialogProps) {
    const { data: session } = useSession();
    const [phone, setPhone] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [isSuccess, setIsSuccess] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!phone || phone.length < 10) {
            toast.error("Please enter a valid 10-digit mobile number");
            return;
        }
        setIsLoading(true);
        try {
            await studentService.createLead({
                courseId: courseId || "GENERAL_INQUIRY",
                name: session?.user?.name || "Callback Request",
                email: session?.user?.email || "callback@eduwala.com",
                phone: phone,
                source: "CALLBACK_POPUP",
                message: "User requested an immediate callback.",
            });
            setIsSuccess(true);
            setTimeout(() => { 
                setIsSuccess(false); 
                setPhone("");
                onClose(); 
            }, 3000);
        } catch {
            toast.error("Failed to request callback. Please try again.");
        } finally {
            setIsLoading(false);
        }
    };

    const handleClose = () => {
        setIsSuccess(false);
        setPhone("");
        onClose();
    };

    return (
        <Dialog open={isOpen} onOpenChange={handleClose}>
            <DialogContent className="sm:max-w-md border-none shadow-2xl rounded-xl bg-white p-0 overflow-hidden">
                {isSuccess ? (
                    <div className="py-16 flex flex-col items-center justify-center text-center px-10 space-y-6">
                        <div className="h-20 w-20 bg-green-50 rounded-full flex items-center justify-center animate-bounce">
                            <CheckCircle2 size={40} className="text-green-500" />
                        </div>
                        <div className="space-y-2">
                            <h3 className="text-xl font-normal text-slate-900">Request Sent!</h3>
                            <p className="text-slate-500 font-medium leading-relaxed">
                                We've received your number. Our academic counsellor will call you shortly.
                            </p>
                        </div>
                    </div>
                ) : (
                    <>
                        <div className="bg-primary/5 p-6 border-b border-slate-50 relative overflow-hidden">
                            <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 blur-3xl rounded-full translate-x-1/2 -translate-y-1/2" />
                            <DialogHeader>
                                <DialogTitle className="text-2xl font-normal text-slate-900">Request Callback</DialogTitle>
                                <DialogDescription className="text-slate-500 font-medium mt-1">
                                    Enter your mobile number and our experts will get in touch with you.
                                </DialogDescription>
                            </DialogHeader>
                        </div>

                        <form onSubmit={handleSubmit}>
                            <div className="p-6">
                                <div className="space-y-3">
                                    <label className="text-[10px] font-normal uppercase tracking-widest text-slate-400">Mobile Number *</label>
                                    <div className="relative">
                                        <Phone className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 h-5 w-5" />
                                        <Input 
                                            required 
                                            type="tel" 
                                            placeholder="Enter 10-digit number" 
                                            value={phone} 
                                            onChange={(e) => setPhone(e.target.value)}
                                            className="h-14 pl-12 rounded-xl border-slate-200 bg-slate-50 focus:bg-white font-medium text-lg" 
                                        />
                                    </div>
                                </div>
                            </div>

                            <DialogFooter className="px-6 pb-6 sm:justify-center">
                                <Button 
                                    type="submit" 
                                    disabled={isLoading}
                                    className="w-full h-14 rounded-xl bg-[var(--color-ed-blue-primary)] hover:bg-[#5a46e5] text-white font-normal text-base shadow-[0_8px_25px_rgba(70,53,177,0.25)] transition-all hover:-translate-y-1"
                                >
                                    {isLoading ? <Loader2 className="animate-spin mr-2" /> : null}
                                    {isLoading ? "Submitting..." : "Submit"}
                                </Button>
                            </DialogFooter>
                        </form>
                    </>
                )}
            </DialogContent>
        </Dialog>
    );
}
