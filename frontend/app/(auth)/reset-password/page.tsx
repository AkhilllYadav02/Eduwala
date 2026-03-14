"use client";

import Link from "next/link";
import Image from "next/image";
import logo from "@/public/logo.png";
import { motion } from "framer-motion";
import { fadeInUp, fadeIn } from "@/lib/animations";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Lock, Loader2, ArrowLeft, Sparkles, CheckCircle2, ArrowRight } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import axios from "axios";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";

function ResetPasswordForm() {
    const [isLoading, setIsLoading] = useState(false);
    const [isSuccess, setIsSuccess] = useState(false);
    const searchParams = useSearchParams();
    const token = searchParams?.get("token");

    async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();
        setIsLoading(true);

        const formData = new FormData(event.currentTarget);
        const password = formData.get("password") as string;
        const confirmPassword = formData.get("confirmPassword") as string;

        if (password !== confirmPassword) {
            toast.error("Passwords do not match.");
            setIsLoading(false);
            return;
        }

        try {
            const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";
            await axios.post(`${API_URL}/auth/reset-password`, { token, password });

            toast.success("Password has been reset successfully.");
            setIsSuccess(true);
        } catch (error: any) {
            toast.error(error.response?.data?.message || "Something went wrong. Please try again.");
        } finally {
            setIsLoading(false);
        }
    }

    return (
        <div className="flex min-h-screen w-full bg-background overflow-hidden font-sans">
            {/* ── Left Branding Panel ────────────────────────────────── */}
            <motion.div
                variants={fadeIn}
                initial="initial"
                animate="animate"
                className="hidden lg:flex w-1/2 bg-primary relative items-center justify-center overflow-hidden"
            >
                <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1522202176988-66273c2fd55f?q=80&w=2671&auto=format&fit=crop')] bg-cover bg-center opacity-30 mix-blend-overlay scale-110" />
                <div className="absolute inset-0 bg-gradient-to-br from-primary via-primary/95 to-accent/30" />

                <motion.div
                    animate={{ scale: [1.2, 1, 1.2], opacity: [0.2, 0.4, 0.2] }}
                    transition={{ duration: 15, repeat: Infinity, ease: 'linear' }}
                    className="absolute bottom-[-10%] right-[-10%] w-[600px] h-[600px] bg-accent/20 rounded-full blur-[120px]"
                />

                <div className="relative z-10 flex flex-col items-center text-center p-12 max-w-xl">
                    <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.3 }} className="mb-10">
                        <div className="relative h-20 w-48">
                            <Image src={logo} alt="EduWala" fill sizes="(max-width: 768px) 100vw, 50vw" className="object-contain invert brightness-0" priority />
                        </div>
                    </motion.div>

                    <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.4 }} className="space-y-6">
                        <h1 className="text-6xl font-heading font-black text-white tracking-tight leading-[1.1]">
                            Create New <br />
                            <span className="text-accent underline decoration-accent/30 underline-offset-8">Password.</span>
                        </h1>
                        <p className="text-xl text-white/80 font-medium leading-relaxed max-w-md mx-auto">
                            Almost there! Enter a strong password to secure your EduWala account.
                        </p>
                    </motion.div>

                    <div className="grid grid-cols-2 gap-4 mt-12 w-full max-w-md">
                        {[
                            { text: 'Expert Mentors', icon: Sparkles },
                            { text: 'Career Support', icon: CheckCircle2 },
                            { text: 'Hands-on Projects', icon: CheckCircle2 },
                            { text: 'Certifications', icon: CheckCircle2 },
                        ].map((item, i) => (
                            <motion.div
                                key={i}
                                initial={{ opacity: 0, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                                transition={{ delay: 0.5 + i * 0.1 }}
                                className="flex items-center gap-3 bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/10"
                            >
                                <item.icon className="h-5 w-5 text-accent" />
                                <span className="text-sm font-bold text-white tracking-wide">{item.text}</span>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </motion.div>

            {/* ── Right Form Panel ───────────────────────────────────── */}
            <motion.div
                variants={fadeInUp}
                initial="initial"
                animate="animate"
                className="flex w-full lg:w-1/2 items-center justify-center p-6 md:p-12 relative overflow-y-auto"
            >
                <div className="w-full max-w-md space-y-8">
                    <div className="space-y-3 text-center lg:text-left">
                        <Link href="/login" className="inline-flex items-center gap-2 text-sm font-semibold text-muted-foreground hover:text-primary transition-colors">
                            <ArrowLeft className="h-4 w-4" /> Back to Login
                        </Link>
                        <div className="flex justify-center lg:justify-start mb-8 lg:hidden">
                            <Link href="/">
                                <Image src={logo} alt="EduWala" width={140} height={40} className="object-contain" />
                            </Link>
                        </div>
                        <h2 className="text-4xl font-heading font-black text-primary tracking-tight">Reset Password</h2>
                        <p className="text-muted-foreground font-medium text-lg">
                            {isSuccess
                                ? "Your password has been reset. You can now login with your new password."
                                : "Enter your new password below."}
                        </p>
                    </div>

                    <Card className="border-none shadow-2xl shadow-primary/5 bg-white/80 backdrop-blur-xl rounded-3xl overflow-hidden">
                        <CardContent className="p-8">
                            {isSuccess ? (
                                <div className="text-center space-y-5">
                                    <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-4">
                                        <CheckCircle2 className="w-8 h-8" />
                                    </div>
                                    <h3 className="text-xl font-bold text-primary">Password Reset!</h3>
                                    <p className="text-sm text-muted-foreground font-medium">
                                        Successfully created your new password. You can now login to your account.
                                    </p>
                                    <Button asChild className="w-full h-14 rounded-2xl bg-primary hover:bg-primary/95 text-white font-bold text-lg shadow-xl shadow-primary/20 transition-all hover:scale-[1.01] active:scale-[0.99] gap-2 mt-4">
                                        <Link href="/login">Student Sign In Now</Link>
                                    </Button>
                                </div>
                            ) : (
                                <form onSubmit={onSubmit} className="space-y-5">
                                    <div className="space-y-1 mb-6">
                                        <h3 className="text-xl font-bold text-primary">Set New Password</h3>
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="password" className="text-xs font-bold text-primary uppercase tracking-widest ml-1">New Password</Label>
                                        <div className="relative group">
                                            <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground group-focus-within:text-primary transition-colors" />
                                            <Input
                                                id="password"
                                                name="password"
                                                type="password"
                                                required
                                                className="h-14 pl-12 rounded-2xl border-muted bg-muted/30 focus:bg-white focus:border-primary/30 focus:ring-4 focus:ring-primary/5 transition-all text-base font-medium"
                                            />
                                        </div>
                                    </div>
                                    <div className="space-y-2 mt-4">
                                        <Label htmlFor="confirmPassword" className="text-xs font-bold text-primary uppercase tracking-widest ml-1">Confirm New Password</Label>
                                        <div className="relative group">
                                            <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground group-focus-within:text-primary transition-colors" />
                                            <Input
                                                id="confirmPassword"
                                                name="confirmPassword"
                                                type="password"
                                                required
                                                className="h-14 pl-12 rounded-2xl border-muted bg-muted/30 focus:bg-white focus:border-primary/30 focus:ring-4 focus:ring-primary/5 transition-all text-base font-medium"
                                            />
                                        </div>
                                    </div>
                                    <Button
                                        className="w-full h-14 rounded-2xl bg-primary hover:bg-primary/95 text-white font-bold text-lg shadow-xl shadow-primary/20 transition-all hover:scale-[1.01] active:scale-[0.99] gap-2 mt-4"
                                        type="submit"
                                        disabled={isLoading}
                                    >
                                        {isLoading ? <Loader2 className="h-5 w-5 animate-spin" /> : <>Reset Password <ArrowRight className="h-5 w-5" /></>}
                                    </Button>
                                </form>
                            )}
                        </CardContent>
                    </Card>
                </div>
            </motion.div>
        </div>
    );
}

export default function ResetPasswordPage() {
    return (
        <Suspense fallback={<div className="flex min-h-screen items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>}>
            <ResetPasswordForm />
        </Suspense>
    );
}