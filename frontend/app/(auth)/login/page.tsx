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
    Phone, Mail, Lock, Eye, EyeOff, Loader2, ArrowRight,
    ArrowLeft, Sparkles, CheckCircle2, ShieldCheck, GraduationCap,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { fadeInUp, fadeIn } from '@/lib/animations';
import TwoFactorVerification from '@/components/admin/TwoFactorVerification';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

type LoginTab = 'student' | 'staff';
type StudentStep = 'phone' | 'otp';
type StaffStep = 'credentials' | 'totp';

export default function LoginPage() {
    return (
        <Suspense>
            <Login />
        </Suspense>
    );
}

function Login() {
    const searchParams = useSearchParams();
    const defaultTab = (searchParams.get('tab') as LoginTab) || 'student';
    const callbackUrl = searchParams.get('callbackUrl') || '/';

    const [activeTab, setActiveTab] = useState<LoginTab>(defaultTab);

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
                            <Image src={logo} alt="EduWala" fill className="object-contain invert brightness-0" priority />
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

                    {/* ── Tab Switcher ── */}
                    {/* Hidden from UI as Staff Login should only be accessed via direct link */}

                    <AnimatePresence mode="wait">
                        {activeTab === 'student' ? (
                            <motion.div key="student" initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 10 }} transition={{ duration: 0.2 }}>
                                <StudentOtpForm callbackUrl={callbackUrl} />
                            </motion.div>
                        ) : (
                            <motion.div key="staff" initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -10 }} transition={{ duration: 0.2 }}>
                                <StaffPasswordForm callbackUrl={callbackUrl} />
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </motion.div>
        </div>
    );
}

// ─────────────────────────────────────────────────
// Tab Button
// ─────────────────────────────────────────────────
function TabButton({ active, onClick, icon, label }: { active: boolean; onClick: () => void; icon: React.ReactNode; label: string }) {
    return (
        <button
            type="button"
            onClick={onClick}
            className={`flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-sm font-bold transition-all ${active
                ? 'bg-white shadow-md text-primary'
                : 'text-muted-foreground hover:text-primary'
                }`}
        >
            {icon} {label}
        </button>
    );
}

// ─────────────────────────────────────────────────
// Student OTP Form  (Phone → Send OTP → Verify)
// ─────────────────────────────────────────────────
function StudentOtpForm({ callbackUrl }: { callbackUrl: string }) {
    const [step, setStep] = useState<StudentStep>('phone');
    const [phone, setPhone] = useState('');
    const [otp, setOtp] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    async function handleSendOtp(e: React.FormEvent) {
        e.preventDefault();
        if (!/^\d{10}$/.test(phone)) {
            toast.error('Please enter a valid 10-digit mobile number');
            return;
        }
        setIsLoading(true);
        try {
            const res = await fetch(`${API_URL}/auth/student/send-otp`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ phone }),
            });
            if (!res.ok) {
                const err = await res.json();
                throw new Error(err.message || 'Failed to send OTP');
            }
            toast.success('OTP sent to your mobile number!');
            setStep('otp');
        } catch (err: any) {
            toast.error(err.message || 'Failed to send OTP. Please try again.');
        } finally {
            setIsLoading(false);
        }
    }

    async function handleVerifyOtp(e: React.FormEvent) {
        e.preventDefault();
        if (otp.length !== 6) {
            toast.error('Please enter the 6-digit OTP');
            return;
        }
        setIsLoading(true);
        try {
            const result = await signIn('otp-login', {
                redirect: false,
                phone,
                code: otp,
                callbackUrl,
            });
            if (result?.ok) {
                toast.success('Login successful! Welcome back 🎉');
                window.location.href = '/dashboard';
            } else {
                toast.error('Invalid or expired OTP. Please try again.');
                setOtp('');
            }
        } catch {
            toast.error('An unexpected error occurred.');
        } finally {
            setIsLoading(false);
        }
    }

    return (
        <Card className="border-none shadow-2xl shadow-primary/5 bg-white/80 backdrop-blur-xl rounded-3xl overflow-hidden">
            <CardContent className="p-8">
                <AnimatePresence mode="wait">
                    {step === 'phone' ? (
                        <motion.form key="phone-step" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onSubmit={handleSendOtp} className="space-y-5">
                            <div className="space-y-1 mb-6">
                                <h3 className="text-xl font-bold text-primary">Enter your mobile number</h3>
                                <p className="text-sm text-muted-foreground">We&apos;ll send a 6-digit OTP to verify your identity.</p>
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="phone" className="text-xs font-bold text-primary uppercase tracking-widest ml-1">Mobile Number</Label>
                                <div className="relative group">
                                    <Phone className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground group-focus-within:text-primary transition-colors" />
                                    <div className="absolute left-12 top-1/2 -translate-y-1/2 text-sm font-semibold text-muted-foreground border-r pr-3">+91</div>
                                    <Input
                                        id="phone"
                                        type="tel"
                                        placeholder="9876543210"
                                        value={phone}
                                        onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                                        required
                                        maxLength={10}
                                        className="h-14 pl-24 rounded-2xl border-muted bg-muted/30 focus:bg-white focus:border-primary/30 focus:ring-4 focus:ring-primary/5 transition-all text-base font-medium tracking-widest"
                                    />
                                </div>
                            </div>
                            <Button
                                className="w-full h-14 rounded-2xl bg-primary hover:bg-primary/95 text-white font-bold text-lg shadow-xl shadow-primary/20 transition-all hover:scale-[1.01] active:scale-[0.99] gap-2 mt-4"
                                type="submit"
                                disabled={isLoading || phone.length !== 10}
                            >
                                {isLoading ? <Loader2 className="h-5 w-5 animate-spin" /> : <>Send OTP <ArrowRight className="h-5 w-5" /></>}
                            </Button>
                        </motion.form>
                    ) : (
                        <motion.form key="otp-step" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onSubmit={handleVerifyOtp} className="space-y-5">
                            <div className="space-y-1 mb-6">
                                <h3 className="text-xl font-bold text-primary">Verify OTP</h3>
                                <p className="text-sm text-muted-foreground">
                                    Enter the 6-digit code sent to <span className="font-bold text-primary">+91 {phone}</span>
                                </p>
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="otp" className="text-xs font-bold text-primary uppercase tracking-widest ml-1">OTP Code</Label>
                                <Input
                                    id="otp"
                                    type="text"
                                    inputMode="numeric"
                                    placeholder="_ _ _ _ _ _"
                                    value={otp}
                                    onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                                    required
                                    maxLength={6}
                                    className="h-14 text-center rounded-2xl border-muted bg-muted/30 focus:bg-white focus:border-primary/30 focus:ring-4 focus:ring-primary/5 transition-all text-2xl font-bold tracking-[0.5em]"
                                />
                            </div>
                            <Button
                                className="w-full h-14 rounded-2xl bg-primary hover:bg-primary/95 text-white font-bold text-lg shadow-xl shadow-primary/20 transition-all hover:scale-[1.01] active:scale-[0.99] gap-2 mt-4"
                                type="submit"
                                disabled={isLoading || otp.length !== 6}
                            >
                                {isLoading ? <Loader2 className="h-5 w-5 animate-spin" /> : <>Verify &amp; Sign In <ArrowRight className="h-5 w-5" /></>}
                            </Button>
                            <button
                                type="button"
                                onClick={() => { setStep('phone'); setOtp(''); }}
                                className="w-full text-sm text-muted-foreground hover:text-primary font-semibold transition-colors text-center mt-2"
                            >
                                ← Change mobile number
                            </button>
                        </motion.form>
                    )}
                </AnimatePresence>
            </CardContent>
            <CardFooter className="bg-muted/30 p-6 flex justify-center border-t border-muted/50">
                <p className="text-sm font-semibold text-muted-foreground">
                    New to EduWala?{' '}
                    <Link href="/register" className="text-accent font-black hover:text-accent-hover underline decoration-accent/30 underline-offset-4">
                        Sign Up Free
                    </Link>
                </p>
            </CardFooter>
        </Card>
    );
}

// ─────────────────────────────────────────────────
// Staff Email + Password Form
// ─────────────────────────────────────────────────
function StaffPasswordForm({ callbackUrl }: { callbackUrl: string }) {
    const [staffStep, setStaffStep] = useState<StaffStep>('credentials');
    const [email, setEmail] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [isLoading, setIsLoading] = useState(false);

    async function handleStaffLogin(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();
        setIsLoading(true);
        const target = e.target as typeof e.target & {
            email: { value: string };
            password: { value: string };
        };
        const emailVal = target.email.value;
        const password = target.password.value;
        setEmail(emailVal);

        try {
            const result = await signIn('credentials', {
                redirect: false,
                email: emailVal,
                password,
                callbackUrl,
            });

            if (result?.error === 'TOTPRequired') {
                setStaffStep('totp');
            } else if (result?.ok) {
                toast.success('Login successful!');
                const sessionRes = await fetch('/api/auth/session');
                if (sessionRes.ok) {
                    const sessionData = await sessionRes.json();
                    const role = sessionData?.user?.role;
                    const adminRoles = ['ADMIN', 'SUPER_ADMIN', 'ACADEMIC_ADMIN', 'MARKETING_MANAGER', 'SALES_TEAM', 'SUPPORT_TEAM'];
                    window.location.href = role && adminRoles.includes(role) ? '/admin/dashboard' : '/dashboard';
                } else {
                    window.location.href = callbackUrl !== '/' ? callbackUrl : '/admin/dashboard';
                }
            } else {
                toast.error('Invalid email or password. Please check your credentials.');
            }
        } catch {
            toast.error('An unexpected error occurred.');
        } finally {
            setIsLoading(false);
        }
    }

    if (staffStep === 'totp') {
        return (
            <Card className="border-none shadow-2xl shadow-primary/5 bg-white/80 backdrop-blur-xl rounded-3xl overflow-hidden">
                <CardContent className="p-8">
                    <TwoFactorVerification email={email} callbackUrl={callbackUrl} />
                </CardContent>
            </Card>
        );
    }

    return (
        <Card className="border-none shadow-2xl shadow-primary/5 bg-white/80 backdrop-blur-xl rounded-3xl overflow-hidden">
            <CardContent className="p-8">
                <form onSubmit={handleStaffLogin} className="space-y-5">
                    <div className="space-y-1 mb-6">
                        <h3 className="text-xl font-bold text-primary">Staff Sign In</h3>
                        <p className="text-sm text-muted-foreground">Use the credentials provided by your Super Admin.</p>
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="staff-email" className="text-xs font-bold text-primary uppercase tracking-widest ml-1">Email Address</Label>
                        <div className="relative group">
                            <Mail className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground group-focus-within:text-primary transition-colors" />
                            <Input
                                id="staff-email"
                                name="email"
                                type="email"
                                placeholder="staff@eduwala.in"
                                required
                                className="h-14 pl-12 rounded-2xl border-muted bg-muted/30 focus:bg-white focus:border-primary/30 focus:ring-4 focus:ring-primary/5 transition-all text-base font-medium"
                            />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <div className="flex items-center justify-between">
                            <Label htmlFor="staff-password" className="text-xs font-bold text-primary uppercase tracking-widest ml-1">Password</Label>
                            <Link href="/forgot-password" className="text-xs font-bold text-accent hover:text-accent-hover transition-colors">
                                Forgot Password?
                            </Link>
                        </div>
                        <div className="relative group">
                            <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground group-focus-within:text-primary transition-colors" />
                            <Input
                                id="staff-password"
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
                        {isLoading ? <Loader2 className="h-5 w-5 animate-spin" /> : <>Sign In to Dashboard <ArrowRight className="h-5 w-5" /></>}
                    </Button>
                </form>
            </CardContent>
        </Card>
    );
}
