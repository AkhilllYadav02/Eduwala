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
import Image from 'next/image';
import logo from '@/public/logo.png';
import {
    Mail, Lock, Eye, EyeOff, Loader2, ArrowRight,
    ArrowLeft, Sparkles, CheckCircle2
} from 'lucide-react';
import { motion } from 'framer-motion';
import { fadeInUp, fadeIn } from '@/lib/animations';
import TwoFactorVerification from '@/components/admin/TwoFactorVerification';

type LoginStep = 'credentials' | 'totp';

export default function LoginPage() {
    return (
        <Suspense>
            <Login />
        </Suspense>
    );
}

function Login() {
    const searchParams = useSearchParams();
    const callbackUrl = searchParams?.get('callbackUrl') || '/';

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
                        <div className="inline-flex items-center justify-center">
                            <Image src={logo} alt="EduWala" width={160} height={48} className="object-contain rounded-[6px]" priority />
                        </div>
                    </motion.div>

                    <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.4 }} className="space-y-6">
                        <h1 className="text-6xl font-heading font-black text-white tracking-tight leading-[1.1]">
                            Welcome <br />
                            <span className="text-accent underline decoration-accent/30 underline-offset-8">Back.</span>
                        </h1>
                        <p className="text-xl text-white/80 font-medium leading-relaxed max-w-md mx-auto">
                            Sign in to continue your journey and access your personalised dashboard.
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
                        <Link href="/" className="inline-flex items-center gap-2 text-sm font-semibold text-muted-foreground hover:text-primary transition-colors">
                            <ArrowLeft className="h-4 w-4" /> Back to Home
                        </Link>
                        <div className="flex justify-center lg:justify-start mb-8 lg:hidden">
                            <Link href="/"><Image src={logo} alt="EduWala" width={140} height={40} className="object-contain" /></Link>
                        </div>
                        <h2 className="text-4xl font-heading font-black text-primary tracking-tight">Welcome Back!</h2>
                        <p className="text-muted-foreground font-medium text-lg">Sign in to your EduWala account.</p>
                    </div>

                    <UnifiedLoginForm callbackUrl={callbackUrl} />
                </div>
            </motion.div>
        </div>
    );
}

// ─────────────────────────────────────────────────
// Unified Email + Password Form
// ─────────────────────────────────────────────────
function UnifiedLoginForm({ callbackUrl }: { callbackUrl: string }) {
    const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';
    const adminRoles = ['ADMIN', 'MARKETING_MANAGER'];

    const [loginStep, setLoginStep] = useState<LoginStep>('credentials');
    const [email, setEmail] = useState('');
    const [tempToken, setTempToken] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [isLoading, setIsLoading] = useState(false);

    async function handlePostSignIn() {
        toast.success('Login successful!');
        const sessionRes = await fetch('/api/auth/session');
        if (sessionRes.ok) {
            const sessionData = await sessionRes.json();
            const role = sessionData?.user?.role;

            if (role === 'INSTITUTION') {
                window.location.href = '/institution/dashboard';
            } else if (callbackUrl !== '/' && !callbackUrl.includes('login')) {
                window.location.href = callbackUrl;
            } else {
                window.location.href = role && adminRoles.includes(role)
                    ? '/admin/dashboard'
                    : '/dashboard';
            }
        } else {
            window.location.href = callbackUrl !== '/' && !callbackUrl.includes('login')
                ? callbackUrl
                : '/dashboard';
        }
    }

    async function finalizeWithToken(accessToken: string) {
        const result = await signIn('credentials', {
            redirect: false,
            accessToken,
        });

        if (!result || result.error) {
            toast.error('Unable to complete login. Please try again.');
            return;
        }

        await handlePostSignIn();
    }

    async function handleTwoFactorComplete(accessToken: string) {
        setTempToken('');
        setLoginStep('credentials');
        await finalizeWithToken(accessToken);
    }

    async function handleLogin(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();
        setIsLoading(true);
        const target = e.target as typeof e.target & {
            email: { value: string };
            password: { value: string };
        };
        const emailVal = (target.email.value || '').trim();
        const password = target.password.value;
        setEmail(emailVal);

        try {
            const response = await fetch(`${API_URL}/auth/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email: emailVal, password }),
            });

            if (!response.ok) {
                toast.error('Invalid email or password. Please check your credentials.');
                return;
            }

            const data = await response.json();

            if (data.user?.role === 'INSTITUTION') {
                toast.error('This account belongs to an institution. Please use the Institution Portal to login.');
                return;
            }

            if (data.requiresTwoFactor) {
                setTempToken(data.tempToken);
                setLoginStep('totp');
                toast.info('Two-factor authentication is enabled for this account. Please enter the code from your authenticator app.');
                return;
            }

            if (data.access_token) {
                await finalizeWithToken(data.access_token);
                return;
            }

            toast.error('Invalid email or password. Please check your credentials.');
        } catch {
            toast.error('An unexpected error occurred.');
        } finally {
            setIsLoading(false);
        }
    }

    if (loginStep === 'totp') {
        return (
            <Card className="border-none shadow-2xl shadow-primary/5 bg-white/80 backdrop-blur-xl rounded-3xl overflow-hidden">
                <CardContent className="p-8">
                    <TwoFactorVerification
                        email={email}
                        tempToken={tempToken}
                        callbackUrl={callbackUrl}
                        onVerificationComplete={handleTwoFactorComplete}
                        onCancel={() => {
                            setLoginStep('credentials');
                            setTempToken('');
                        }}
                    />
                </CardContent>
            </Card>
        );
    }

    return (
        <Card className="border-none shadow-2xl shadow-primary/5 bg-white/80 backdrop-blur-xl rounded-3xl overflow-hidden">
            <CardContent className="p-8">
                <form onSubmit={handleLogin} className="space-y-5">
                    <div className="space-y-1 mb-6">
                        <h3 className="text-xl font-bold text-primary">Student Sign In</h3>
                        <p className="text-sm text-muted-foreground">Continue with your registered email.</p>
                    </div>

                    <Button
                        type="button"
                        variant="outline"
                        className="w-full h-14 rounded-2xl border-muted bg-white hover:bg-muted/30 font-bold text-lg transition-all hover:scale-[1.01] active:scale-[0.99] gap-3"
                        onClick={() => signIn('google', { callbackUrl: '/dashboard' })}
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
                                d="M12 5.38c1.62 0 3.06.56 4.21 1.66l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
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
                            <span className="bg-background px-2 text-muted-foreground font-bold">Or continue with email</span>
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
                        <div className="flex items-center justify-between">
                            <Label htmlFor="password" className="text-xs font-bold text-primary uppercase tracking-widest ml-1">Password</Label>
                            <Link href="/forgot-password" className="text-xs font-bold text-accent hover:text-accent-hover transition-colors">
                                Forgot Password?
                            </Link>
                        </div>
                        <div className="relative group">
                            <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground group-focus-within:text-primary transition-colors" />
                            <Input
                                id="password"
                                name="password"
                                type={showPassword ? 'text' : 'password'}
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
                        {isLoading ? <Loader2 className="h-5 w-5 animate-spin" /> : <>Student Sign In <ArrowRight className="h-5 w-5" /></>}
                    </Button>
                </form>
            </CardContent>
            <CardFooter className="bg-muted/30 p-6 flex justify-center border-t border-muted/50">
                <p className="text-sm font-semibold text-muted-foreground">
                    New here?{' '}
                    <Link href="/register" className="text-accent font-black hover:text-accent-hover underline decoration-accent/30 underline-offset-4">
                        Create a Student Account
                    </Link>
                </p>
            </CardFooter>
        </Card>
    );
}
