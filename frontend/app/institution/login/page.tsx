"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { toast } from "sonner";
import { Loader2, ArrowRight, GraduationCap, Lock, Mail, ArrowLeft, ShieldCheck, Sparkles } from "lucide-react";
import Link from "next/link";
import { motion } from "framer-motion";
import { fadeInUp, scaleIn } from "@/lib/animations";

export default function InstitutionLogin() {
    const [isLoading, setIsLoading] = useState(false);
    const router = useRouter();

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setIsLoading(true);

        const formData = new FormData(e.currentTarget);
        const email = formData.get("email") as string;
        const password = formData.get("password") as string;

        try {
            const result = await signIn("credentials", {
                redirect: false,
                email,
                password,
            });

            if (result?.ok) {
                toast.success("Welcome back!");
                router.push("/institution/dashboard");
            } else {
                toast.error("Invalid credentials. Please try again.");
            }
        } catch (error) {
            toast.error("Something went wrong");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen w-full bg-background mesh-bg flex flex-col items-center justify-center p-4 relative overflow-hidden font-sans selection:bg-primary/10 selection:text-primary">
            {/* Project Themed Ambient Glows */}
            <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
                <div className="absolute top-1/2 left-0 w-96 h-96 bg-primary/10 blur-[120px] rounded-full" />
                <div className="absolute bottom-1/2 right-0 w-96 h-96 bg-accent/10 blur-[120px] rounded-full" />
            </div>

            <motion.div 
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="relative z-10 mb-8 text-center"
            >
                <Link href="/" className="inline-flex items-center gap-3 group">
                    <div className="bg-white shadow-sm border border-slate-200 p-2.5 rounded-2xl group-hover:border-primary/50 transition-all duration-300">
                        <GraduationCap className="h-6 w-6 text-primary" />
                    </div>
                    <span className="text-xl font-heading font-black text-primary tracking-tight uppercase">EduWala <span className="text-accent italic lowercase">partner</span></span>
                </Link>
            </motion.div>

            <motion.div 
                variants={scaleIn}
                initial="initial"
                animate="animate"
                className="w-full max-w-md relative z-10"
            >
                <Card className="border border-slate-200/60 shadow-[0_32px_64px_-16px_rgba(70,53,177,0.1)] bg-white/90 backdrop-blur-2xl rounded-[2.5rem] overflow-hidden">
                    <CardContent className="p-8 md:p-10 space-y-8">
                        <div className="text-center space-y-2">
                            <motion.div variants={fadeInUp} className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary/5 border border-primary/10 text-primary text-[10px] font-black tracking-widest uppercase mb-1">
                                <ShieldCheck size={12} className="text-accent" /> Institutional Access
                            </motion.div>
                            <h2 className="text-3xl font-heading font-black text-primary tracking-tight">Partner Sign In</h2>
                            <p className="text-slate-500 font-medium text-sm">Access your enterprise dashboard tools.</p>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-6">
                            <div className="space-y-2">
                                <Label htmlFor="email" className="text-xs font-bold text-primary uppercase tracking-widest ml-1">Corporate Email</Label>
                                <div className="relative group">
                                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 group-focus-within:text-primary transition-colors" />
                                    <Input 
                                        id="email" 
                                        name="email" 
                                        type="email" 
                                        placeholder="admin@institution.edu" 
                                        required 
                                        className="h-14 pl-12 rounded-2xl border-slate-200 bg-slate-50/50 focus:bg-white focus:border-primary/30 focus:ring-4 focus:ring-primary/5 transition-all text-base font-medium text-slate-900"
                                    />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <div className="flex items-center justify-between ml-1">
                                    <Label htmlFor="password" title="password" className="text-xs font-bold text-primary uppercase tracking-widest">Access Key</Label>
                                    <Link href="#" className="text-[10px] font-bold text-accent hover:text-accent-hover transition-colors uppercase tracking-tight">System Recovery</Link>
                                </div>
                                <div className="relative group">
                                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 group-focus-within:text-primary transition-colors" />
                                    <Input 
                                        id="password" 
                                        name="password" 
                                        type="password" 
                                        required 
                                        className="h-14 pl-12 rounded-2xl border-slate-200 bg-slate-50/50 focus:bg-white focus:border-primary/30 focus:ring-4 focus:ring-primary/5 transition-all text-base font-medium text-slate-900"
                                    />
                                </div>
                            </div>

                            <Button 
                                className="w-full h-14 bg-primary hover:bg-primary-hover text-white font-bold text-lg rounded-2xl mt-2 transition-all shadow-xl shadow-primary/20 hover:scale-[1.01] active:scale-[0.99] group flex items-center justify-center gap-2"
                                type="submit" 
                                disabled={isLoading}
                            >
                                {isLoading ? <Loader2 className="h-5 w-5 animate-spin" /> : <>Access Dashboard <ArrowRight className="h-5 w-5 group-hover:translate-x-1 transition-transform" /></>}
                            </Button>
                        </form>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="p-4 bg-slate-50/50 rounded-2xl border border-slate-100 text-center space-y-1">
                                <div className="text-primary font-black text-xl leading-none">2.5k+</div>
                                <div className="text-[8px] font-bold text-slate-400 uppercase tracking-widest">Global Partners</div>
                            </div>
                            <div className="p-4 bg-slate-50/50 rounded-2xl border border-slate-100 text-center space-y-1">
                                <div className="text-primary font-black text-xl leading-none">ISO</div>
                                <div className="text-[8px] font-bold text-slate-400 uppercase tracking-widest">Certified Panel</div>
                            </div>
                        </div>

                        <div className="pt-8 border-t border-slate-100 text-center space-y-5">
                            <p className="text-sm font-semibold text-slate-500">
                                New Partner?{" "}
                                <Link href="/institution/register" className="text-accent font-black hover:text-accent-hover underline decoration-accent/30 underline-offset-4 transition-all">
                                    Apply for Onboarding
                                </Link>
                            </p>
                            <Link href="/" className="inline-flex items-center gap-1.5 text-[10px] font-bold text-slate-400 hover:text-primary transition-colors uppercase tracking-[0.2em]">
                                <ArrowLeft className="h-4 w-4" />
                                Return to Main Site
                            </Link>
                        </div>
                    </CardContent>
                </Card>
            </motion.div>
        </div>
    );
}
