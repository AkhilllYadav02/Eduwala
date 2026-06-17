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
import { User, Mail, Lock, Eye, EyeOff, Loader2, ArrowLeft, Sparkles, CheckCircle2 } from "lucide-react";
import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import axios from "axios";
import { signIn } from "next-auth/react";

export default function RegisterPage() {
    return (
        <Suspense>
            <Register />
        </Suspense>
    );
}

function Register() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const callbackUrl = searchParams?.get("callbackUrl") || "/dashboard";
    const [isLoading, setIsLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);

    async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();
        setIsLoading(true);

        const formData = new FormData(event.currentTarget);
        const name = formData.get("name") as string;
        const email = formData.get("email") as string;
        const password = formData.get("password") as string;
        const role = formData.get("role") as string;

        try {
            const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";
            await axios.post(`${API_URL}/auth/register`, {
                name,
                email,
                password,
                role,
            });

            toast.success("Account created successfully! Logging you in...");

            // Auto login after registration
            const result = await signIn('credentials', {
                redirect: false,
                email,
                password,
                callbackUrl: callbackUrl
            });

            if (result?.ok) {
                router.push(callbackUrl);
            } else {
                toast.error("Auto-login failed. Please sign in manually.");
                router.push(`/login?callbackUrl=${encodeURIComponent(callbackUrl)}`);
            }
        } catch (error: any) {
            toast.error(error.response?.data?.message || "Something went wrong. Please try again.");
        } finally {
            setIsLoading(false);
        }
    }

    return (
        <div className="flex min-h-screen w-full bg-background overflow-hidden font-sans">
            {/* Left Side: Branding/Image */}
            <motion.div
                variants={fadeIn}
                initial="initial"
                animate="animate"
                className="hidden lg:flex w-1/2 bg-primary relative items-center justify-center overflow-hidden"
            >
                <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1522202176988-66273c2fd55f?q=80&w=2671&auto=format&fit=crop')] bg-cover bg-center opacity-30 mix-blend-overlay scale-110" />
                <div className="absolute inset-0 bg-gradient-to-br from-primary via-primary/95 to-accent/30" />

                {/* Animated Background Elements */}
                <motion.div
                    animate={{
                        scale: [1.2, 1, 1.2],
                        opacity: [0.2, 0.4, 0.2]
                    }}
                    transition={{ duration: 15, repeat: Infinity, ease: "linear" }}
                    className="absolute bottom-[-10%] right-[-10%] w-[600px] h-[600px] bg-accent/20 rounded-full blur-[120px]"
                />
                <motion.div
                    animate={{
                        scale: [1, 1.3, 1],
                        opacity: [0.1, 0.3, 0.1]
                    }}
                    transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                    className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] bg-white/10 rounded-full blur-[100px]"
                />

                <div className="relative z-10 flex flex-col items-center text-center p-12 max-w-xl">
                    <motion.div
                        initial={{ y: 20, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        transition={{ delay: 0.3 }}
                        className="mb-10"
                    >
                        <div className="relative h-20 w-48">
                            <Image
                                src={logo}
                                alt="EduWala"
                                fill sizes="(max-width: 768px) 100vw, 50vw" className="object-contain invert brightness-0" priority
                            />
                        </div>
                    </motion.div>

                    <motion.div
                        initial={{ y: 20, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        transition={{ delay: 0.4 }}
                        className="space-y-6"
                    >
                        <h1 className="text-6xl font-heading font-black text-white tracking-tight leading-[1.1]">
                            Join the <br />
                            <span className="text-accent underline decoration-accent/30 underline-offset-8">Community.</span>
                        </h1>
                        <p className="text-xl text-white/80 font-medium leading-relaxed max-w-md mx-auto">
                            Start your journey towards mastering industry-standard skills with our world-class educational ecosystem.
                        </p>
                    </motion.div>

                    <div className="grid grid-cols-2 gap-4 mt-12 w-full max-w-md">
                        {[
                            { text: "Expert Mentors", icon: Sparkles },
                            { text: "Career Support", icon: CheckCircle2 },
                            { text: "Hands-on Projects", icon: CheckCircle2 },
                            { text: "Certifications", icon: CheckCircle2 }
                        ].map((item, i) => (
                            <motion.div
                                key={i}
                                initial={{ opacity: 0, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                                transition={{ delay: 0.5 + (i * 0.1) }}
                                className="flex items-center gap-3 bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/10"
                            >
                                <item.icon className="h-5 w-5 text-accent" />
                                <span className="text-sm font-bold text-white tracking-wide">{item.text}</span>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </motion.div>

            {/* Right Side: Auth Form */}
            <motion.div
                variants={fadeInUp}
                initial="initial"
                animate="animate"
                className="flex w-full lg:w-1/2 items-center justify-center p-6 md:p-12 relative overflow-y-auto"
            >
                <div className="w-full max-w-md space-y-8">
                    <div className="space-y-3 text-center lg:text-left">
                        <Link
                            href="/"
                            className="inline-flex items-center gap-2 text-sm font-semibold text-muted-foreground hover:text-primary transition-colors"
                        >
                            <ArrowLeft className="h-4 w-4" />
                            Back to Home
                        </Link>
                        <div className="flex justify-center lg:justify-start mb-8 lg:hidden">
                            <Link href="/">
                                <Image src={logo} alt="EduWala" width={140} height={40} className="object-contain" />
                            </Link>
                        </div>
                        <h2 className="text-4xl font-heading font-black text-primary tracking-tight">Create Student Account</h2>
                        <p className="text-muted-foreground font-medium text-lg">Scale your skills with a free EduWala profile.</p>
                    </div>

                    <Card className="border-none shadow-2xl shadow-primary/5 bg-white/80 backdrop-blur-xl rounded-3xl overflow-hidden">
                        <CardContent className="p-8">
                            <form onSubmit={onSubmit} className="space-y-5">
                                <Button
                                    type="button"
                                    variant="outline"
                                    className="w-full h-14 rounded-2xl border-muted bg-white hover:bg-muted/30 font-bold text-lg transition-all hover:scale-[1.01] active:scale-[0.99] gap-3"
                                    onClick={() => signIn('google', { callbackUrl: callbackUrl })}
                                >
                                    <svg className="h-5 w-5" viewBox="0 0 24 24">
                                        <path
                                            d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                                            fill="#4285F4"
                                        />
                                        <path
                                            d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                                            fill="#34A853"
                                        />
                                        <path
                                            d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"
                                            fill="#FBBC05"
                                        />
                                        <path
                                            d="M12 5.38c1.62 0 3.06.56 4.21 1.66l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                                            fill="#EA4335"
                                        />
                                    </svg>
                                    Continue with Google
                                </Button>

                                <div className="relative my-6">
                                    <div className="absolute inset-0 flex items-center">
                                        <span className="w-full border-t border-muted" />
                                    </div>
                                    <div className="relative flex justify-center text-xs uppercase">
                                        <span className="bg-background px-2 text-muted-foreground font-bold">Or continue with details</span>
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="name" className="text-xs font-bold text-primary uppercase tracking-widest ml-1">Full Name</Label>
                                    <div className="relative group">
                                        <User className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground group-focus-within:text-primary transition-colors" />
                                        <Input
                                            id="name"
                                            name="name"
                                            placeholder="Leonardi Da Vinci"
                                            required
                                            className="h-14 pl-12 rounded-2xl border-muted bg-muted/30 focus:bg-white focus:border-primary/30 focus:ring-4 focus:ring-primary/5 transition-all text-base font-medium"
                                        />
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="email" className="text-xs font-bold text-primary uppercase tracking-widest ml-1">Email Address</Label>
                                    <div className="relative group">
                                        <Mail className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground group-focus-within:text-primary transition-colors" />
                                        <Input
                                            id="email"
                                            name="email"
                                            type="email"
                                            placeholder="name@example.com"
                                            required
                                            className="h-14 pl-12 rounded-2xl border-muted bg-muted/30 focus:bg-white focus:border-primary/30 focus:ring-4 focus:ring-primary/5 transition-all text-base font-medium"
                                        />
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="password" title="password" className="text-xs font-bold text-primary uppercase tracking-widest ml-1">Password</Label>
                                    <div className="relative group">
                                        <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground group-focus-within:text-primary transition-colors" />
                                        <Input
                                            id="password"
                                            name="password"
                                            type={showPassword ? "text" : "password"}
                                            required
                                            className="h-14 px-12 rounded-2xl border-muted bg-muted/30 focus:bg-white focus:border-primary/30 focus:ring-4 focus:ring-primary/5 transition-all text-base font-medium"
                                        />
                                        <button
                                            type="button"
                                            onClick={() => setShowPassword(!showPassword)}
                                            className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-primary transition-colors"
                                        >
                                            {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                                        </button>
                                    </div>
                                </div>

                                <input type="hidden" name="role" value="STUDENT" />

                                <Button
                                    className="w-full h-14 rounded-2xl bg-primary hover:bg-primary/95 text-white font-bold text-lg shadow-xl shadow-primary/20 transition-all hover:scale-[1.01] active:scale-[0.99] mt-4 gap-2"
                                    type="submit"
                                    disabled={isLoading}
                                >
                                    {isLoading ? <Loader2 className="h-5 w-5 animate-spin" /> : "Create Student Account"}
                                    {!isLoading && <Sparkles className="h-5 w-5" />}
                                </Button>
                            </form>
                        </CardContent>

                        <CardFooter className="bg-muted/30 p-6 flex justify-center border-t border-muted/50">
                            <p className="text-sm font-semibold text-muted-foreground">
                                Already have an account?{" "}
                                <Link href={`/login?callbackUrl=${encodeURIComponent(callbackUrl)}`} className="text-accent font-black hover:text-accent-hover underline decoration-accent/30 underline-offset-4">
                                    Student Sign In
                                </Link>
                            </p>
                        </CardFooter>
                    </Card>
                </div>
            </motion.div>
        </div>
    );
}
