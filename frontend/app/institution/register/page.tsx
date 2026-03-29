"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import Link from "next/link";
import axios from "axios";
import { motion } from "framer-motion";
import { fadeInUp, scaleIn } from "@/lib/animations";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { 
    Building, Mail, Lock, Eye, EyeOff, Loader2, 
    ArrowLeft, GraduationCap, CheckCircle2, 
    ArrowRight, Sparkles, ShieldCheck, Globe
} from "lucide-react";
import { toast } from "sonner";

export default function InstitutionRegisterPage() {
    const router = useRouter();
    const [isLoading, setIsLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);

    async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();
        setIsLoading(true);

        const formData = new FormData(event.currentTarget);
        const name = formData.get("name") as string;
        const email = formData.get("email") as string;
        const password = formData.get("password") as string;

        try {
            const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";
            await axios.post(`${API_URL}/auth/register`, {
                name,
                email,
                password,
                role: 'INSTITUTION',
            });

            toast.success("Account created! Verifying session...");

            const result = await signIn('credentials', {
                redirect: false,
                email,
                password,
            });

            if (result?.ok) {
                router.push("/institution/dashboard");
            } else {
                toast.success("Account created. Please log in.");
                router.push("/institution/login");
            }
        } catch (error: any) {
            toast.error(error.response?.data?.message || "Registration failed.");
        } finally {
            setIsLoading(false);
        }
    }

    return (
        <div className="min-h-screen w-full bg-background mesh-bg flex flex-col items-center justify-center p-4 md:p-6 relative overflow-hidden font-sans selection:bg-primary/10">
            {/* Subtle Brand Ambient Glows */}
            <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
                <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-primary/5 blur-[120px] rounded-full" />
                <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-accent/5 blur-[120px] rounded-full" />
            </div>

            <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="relative z-10 mb-6 text-center"
            >
                <Link href="/" className="inline-flex items-center gap-2.5 group">
                    <div className="bg-white shadow-sm border border-slate-200 p-2 rounded-2xl group-hover:border-primary/50 transition-all duration-300">
                        <GraduationCap className="h-5 w-5 text-primary" />
                    </div>
                </Link>
            </motion.div>

            <motion.div 
                variants={scaleIn}
                initial="initial"
                animate="animate"
                className="w-full max-w-xl relative z-10"
            >
                <Card className="border border-slate-200/60 shadow-[0_32px_64px_-16px_rgba(70,53,177,0.1)] bg-white/90 backdrop-blur-2xl rounded-[2.5rem] overflow-hidden mx-auto">
                    <CardContent className="p-8 md:p-10 space-y-8">
                        <div className="text-center space-y-2">
                            <motion.div variants={fadeInUp} className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 border border-slate-200 text-primary text-[9px] font-black tracking-widest uppercase mb-1">
                                <Sparkles size={12} className="text-accent" /> PARTNER NETWORK ONBOARDING
                            </motion.div>
                            <h2 className="text-3xl font-heading font-black text-primary tracking-tight">Register Institution</h2>
                            <p className="text-slate-500 font-medium text-sm">Join India's fastest growing educational ecosystem.</p>
                        </div>

                        <form onSubmit={onSubmit} className="space-y-5">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                <div className="space-y-2">
                                    <Label htmlFor="name" className="text-xs font-bold text-primary uppercase tracking-widest ml-1">Institute Name</Label>
                                    <div className="relative group">
                                        <Building className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 group-focus-within:text-primary transition-colors" />
                                        <Input
                                            id="name"
                                            name="name"
                                            placeholder="Institution Name"
                                            required
                                            className="h-12 pl-11 rounded-2xl border-slate-200 bg-slate-50/50 focus:bg-white focus:border-primary/30 focus:ring-4 focus:ring-primary/5 transition-all text-sm font-medium text-slate-900"
                                        />
                                    </div>
                                </div>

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
                                            className="h-12 pl-11 rounded-2xl border-slate-200 bg-slate-50/50 focus:bg-white focus:border-primary/30 focus:ring-4 focus:ring-primary/5 transition-all text-sm font-medium text-slate-900"
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="password" title="password" className="text-xs font-bold text-primary uppercase tracking-widest ml-1">Create Secure Key</Label>
                                <div className="relative group">
                                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 group-focus-within:text-primary transition-colors" />
                                    <Input
                                        id="password"
                                        name="password"
                                        type={showPassword ? "text" : "password"}
                                        required
                                        className="h-12 pl-11 rounded-2xl border-slate-200 bg-slate-50/50 focus:bg-white focus:border-primary/30 focus:ring-4 focus:ring-primary/5 transition-all text-sm font-medium text-slate-900"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword(!showPassword)}
                                        className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
                                    >
                                        {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                                    </button>
                                </div>
                            </div>

                            <Button
                                className="w-full h-12 bg-primary hover:bg-primary-hover text-white font-bold text-base rounded-2xl mt-2 transition-all shadow-xl shadow-primary/20 hover:scale-[1.01] flex items-center justify-center gap-2"
                                type="submit"
                                disabled={isLoading}
                            >
                                {isLoading ? <Loader2 className="h-5 w-5 animate-spin text-white" /> : <>Start Onboarding Flow <ArrowRight className="h-4 w-4" /></>}
                            </Button>
                        </form>

                        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                            {[
                                { title: "Verified", icon: CheckCircle2 },
                                { title: "Global", icon: Globe },
                                { title: "SSO Ready", icon: ShieldCheck }
                            ].map((item, i) => (
                                <div key={i} className="flex flex-col items-center gap-1 p-3 bg-slate-50/50 rounded-xl border border-slate-100 group hover:border-slate-200 transition-colors">
                                    <item.icon className="h-4 w-4 text-accent" />
                                    <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest leading-none">{item.title}</span>
                                </div>
                            ))}
                        </div>

                        <div className="pt-6 border-t border-slate-100 text-center space-y-4">
                            <p className="text-sm font-semibold text-slate-500">
                                Already in the network?{" "}
                                <Link href="/institution/login" className="text-accent font-black hover:text-accent-hover underline decoration-accent/30 underline-offset-4 tracking-tight transition-all">
                                    Portal Sign In
                                </Link>
                            </p>
                            <Link href="/" className="inline-flex items-center gap-1.5 text-[10px] font-bold text-slate-400 hover:text-primary transition-colors uppercase tracking-[0.2em]">
                                <ArrowLeft className="h-4 w-4" />
                                Return Home
                            </Link>
                        </div>
                    </CardContent>
                </Card>
            </motion.div>
        </div>
    );
}
