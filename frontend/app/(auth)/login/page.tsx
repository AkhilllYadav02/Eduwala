'use client';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { signIn } from 'next-auth/react';
import { useSearchParams } from 'next/navigation';
import { Suspense, useState } from 'react';
import { toast } from 'sonner';
import Link from 'next/link';
import Image from "next/image";
import logo from "@/public/logo.png";
import { Mail, Lock, Eye, EyeOff, Loader2, ArrowRight, ArrowLeft, Sparkles, CheckCircle2 } from 'lucide-react';
import { motion } from 'framer-motion';
import { fadeInUp, fadeIn } from "@/lib/animations";
import TwoFactorVerification from '@/components/admin/TwoFactorVerification';

export default function LoginPage() {
    return (
        <Suspense>
            <Login />
        </Suspense>
    )
}

function Login() {
    const [loginStep, setLoginStep] = useState<'credentials' | 'totp'>('credentials');
    const [email, setEmail] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const searchParams = useSearchParams();
    const callbackUrl = searchParams.get('callbackUrl') || '/';

    async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();
        setIsLoading(true);
        const target = event.target as typeof event.target & {
            email: { value: string };
            password: { value: string };
        };
        const emailValue = target.email.value;
        const password = target.password.value;
        setEmail(emailValue);
        try {
            const result = await signIn('credentials', {
                redirect: false,
                email: emailValue,
                password,
                callbackUrl,
            });
            if (result?.error === 'TOTPRequired') {
                setLoginStep('totp');
            } else if (result?.ok) {
                toast.success('Login successful!');

                // If the user logs in from the home/login page and callbackUrl is the default '/',
                // redirect them to their specific dashboard based on their role
                if (callbackUrl === '/' || callbackUrl === 'http://localhost:3000/') {
                    try {
                        const sessionRes = await fetch('/api/auth/session');
                        if (sessionRes.ok) {
                            const sessionData = await sessionRes.json();
                            const role = sessionData?.user?.role;
                            const adminRoles = ["ADMIN", "SUPER_ADMIN", "ACADEMIC_ADMIN", "MARKETING_MANAGER", "SALES_TEAM", "SUPPORT_TEAM"];
                            if (role && adminRoles.includes(role)) {
                                window.location.href = '/admin/dashboard';
                            } else {
                                window.location.href = '/dashboard';
                            }
                            return;
                        }
                    } catch (err) {
                        console.error("Failed to fetch session on login for redirection:", err);
                    }
                }

                window.location.href = callbackUrl;
            } else {
                toast.error(result?.error || 'Invalid credentials');
            }
        } catch (error) {
            toast.error('An unexpected error occurred.');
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
                                fill
                                className="object-contain invert brightness-0"
                                priority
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
                            Welcome <br />
                            <span className="text-accent underline decoration-accent/30 underline-offset-8">Back.</span>
                        </h1>
                        <p className="text-xl text-white/80 font-medium leading-relaxed max-w-md mx-auto">
                            Sign in to continue your journey and access your personalized dashboard and courses.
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
                        <h2 className="text-4xl font-heading font-black text-primary tracking-tight">Welcome Back!</h2>
                        <p className="text-muted-foreground font-medium text-lg">Sign in to continue to your EduWala account.</p>
                    </div>

                    <Card className="border-none shadow-2xl shadow-primary/5 bg-white/80 backdrop-blur-xl rounded-3xl overflow-hidden">
                        <CardContent className="p-8">
                            {loginStep === 'credentials' ? (
                                <form onSubmit={onSubmit} className="space-y-5">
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
                                        <div className="flex items-center justify-between">
                                            <Label htmlFor="password" title="password" className="text-xs font-bold text-primary uppercase tracking-widest ml-1">Password</Label>
                                            <Link href="/forgot-password" className="text-xs font-bold text-accent hover:text-accent-hover transition-colors">
                                                Forgot Password?
                                            </Link>
                                        </div>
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

                                    <Button
                                        className="w-full h-14 rounded-2xl bg-primary hover:bg-primary/95 text-white font-bold text-lg shadow-xl shadow-primary/20 transition-all hover:scale-[1.01] active:scale-[0.99] gap-2 mt-4"
                                        type="submit"
                                        disabled={isLoading}
                                    >
                                        {isLoading ? <Loader2 className="h-5 w-5 animate-spin" /> : "Sign In to Account"}
                                        {!isLoading && <ArrowRight className="h-5 w-5" />}
                                    </Button>
                                </form>
                            ) : (
                                <TwoFactorVerification email={email} callbackUrl={callbackUrl} />
                            )}
                        </CardContent>

                        <CardFooter className="bg-muted/30 p-6 flex justify-center border-t border-muted/50">
                            <p className="text-sm font-semibold text-muted-foreground">
                                Don&apos;t have an account?{" "}
                                <Link href="/register" className="text-accent font-black hover:text-accent-hover underline decoration-accent/30 underline-offset-4">
                                    Sign Up
                                </Link>
                            </p>
                        </CardFooter>
                    </Card>
                </div>
            </motion.div>
        </div>
    );
}
