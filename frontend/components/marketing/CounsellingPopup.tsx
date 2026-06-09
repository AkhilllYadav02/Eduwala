"use client";

import { useState } from "react";
import Image from "next/image";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Phone, Mail, User, CheckCircle2, Loader2, Sparkles, ArrowRight } from "lucide-react";
import { toast } from "sonner";
import counsellingPopupService from "@/services/counsellingPopup.service";
import { usePopupTrigger } from "@/hooks/usePopupTrigger";

declare global {
    interface Window {
        Razorpay: any;
    }
}

function loadRazorpayScript(): Promise<boolean> {
    return new Promise((resolve) => {
        if (typeof window.Razorpay !== "undefined") {
            resolve(true);
            return;
        }
        const script = document.createElement("script");
        script.src = "https://checkout.razorpay.com/v1/checkout.js";
        script.onload = () => resolve(true);
        script.onerror = () => resolve(false);
        document.body.appendChild(script);
    });
}

type Step = "form" | "paying" | "success";

export function CounsellingPopup() {
    const triggered = usePopupTrigger();
    const [dismissed, setDismissed] = useState(false);
    const [step, setStep] = useState<Step>("form");
    const [loading, setLoading] = useState(false);
    const [form, setForm] = useState({ name: "", phone: "", email: "" });

    const open = triggered && !dismissed;

    const set = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
        setForm((prev) => ({ ...prev, [key]: e.target.value }));

    const handleDismiss = () => setDismissed(true);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (form.phone.replace(/\D/g, "").length < 10) {
            toast.error("Please enter a valid 10-digit phone number");
            return;
        }
        setLoading(true);
        setStep("paying");

        try {
            const loaded = await loadRazorpayScript();
            if (!loaded) {
                toast.error("Could not load payment gateway. Please try again.");
                setStep("form");
                setLoading(false);
                return;
            }

            const order = await counsellingPopupService.initiate(form);

            const rzp = new window.Razorpay({
                key: order.keyId,
                amount: order.amount,
                currency: order.currency,
                name: "Eduwala",
                description: "1:1 Expert Counselling Session",
                order_id: order.orderId,
                prefill: {
                    name: form.name,
                    email: form.email,
                    contact: form.phone,
                },
                theme: { color: "#4F46E5" },
                modal: {
                    ondismiss: () => {
                        setStep("form");
                        setLoading(false);
                    },
                },
                handler: async (response: any) => {
                    try {
                        await counsellingPopupService.verify({
                            leadId: order.leadId,
                            razorpayOrderId: response.razorpay_order_id,
                            razorpayPaymentId: response.razorpay_payment_id,
                            razorpaySignature: response.razorpay_signature,
                        });
                        setStep("success");
                    } catch {
                        toast.error("Payment verification failed. Contact support.");
                        setStep("form");
                    } finally {
                        setLoading(false);
                    }
                },
            });

            rzp.open();
        } catch {
            toast.error("Something went wrong. Please try again.");
            setStep("form");
            setLoading(false);
        }
    };

    if (!triggered) return null;

    return (
        <Dialog open={open} onOpenChange={(nextOpen) => !nextOpen && setDismissed(true)}>
            <DialogContent
                className="p-0 border-none shadow-2xl overflow-hidden
                           w-[calc(100vw-2rem)] max-w-4xl
                           sm:rounded-[2rem] rounded-[1.5rem]
                           bg-white max-h-[90dvh] overflow-y-auto
                           [&>button]:z-20 [&>button]:text-white/80 [&>button]:hover:text-white [&>button]:top-3 [&>button]:right-3"
            >
                {step === "success" ? (
                    <SuccessView name={form.name} onClose={handleDismiss} />
                ) : (
                    <FormView
                        form={form}
                        set={set}
                        loading={loading}
                        onSubmit={handleSubmit}
                        onDismiss={handleDismiss}
                    />
                )}
            </DialogContent>
        </Dialog>
    );
}

function FormView({
    form,
    set,
    loading,
    onSubmit,
    onDismiss,
}: {
    form: { name: string; phone: string; email: string };
    set: (key: "name" | "phone" | "email") => (e: React.ChangeEvent<HTMLInputElement>) => void;
    loading: boolean;
    onSubmit: (e: React.FormEvent) => void;
    onDismiss: () => void;
}) {
    return (
        <div className="grid lg:grid-cols-2">
            <div className="order-2 lg:order-1 px-5 sm:px-8 py-5 sm:py-6">
                <form onSubmit={onSubmit} className="space-y-4">
                    <div className="space-y-1.5">
                        <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                            Full Name *
                        </Label>
                        <div className="relative">
                            <User className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 h-4 w-4" />
                            <Input
                                required
                                placeholder="John Doe"
                                value={form.name}
                                onChange={set("name")}
                                className="h-11 pl-10 rounded-xl border-slate-100 bg-slate-50 focus:bg-white font-medium"
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div className="space-y-1.5">
                            <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                                Phone *
                            </Label>
                            <div className="relative">
                                <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 h-4 w-4" />
                                <Input
                                    required
                                    type="tel"
                                    placeholder="98765 43210"
                                    value={form.phone}
                                    onChange={set("phone")}
                                    className="h-11 pl-10 rounded-xl border-slate-100 bg-slate-50 focus:bg-white font-medium"
                                />
                            </div>
                        </div>
                        <div className="space-y-1.5">
                            <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                                Email *
                            </Label>
                            <div className="relative">
                                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 h-4 w-4" />
                                <Input
                                    required
                                    type="email"
                                    placeholder="you@email.com"
                                    value={form.email}
                                    onChange={set("email")}
                                    className="h-11 pl-10 rounded-xl border-slate-100 bg-slate-50 focus:bg-white font-medium"
                                />
                            </div>
                        </div>
                    </div>

                    <Button
                        type="submit"
                        disabled={loading}
                        className="w-full h-12 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-black
                                   text-sm tracking-wide shadow-lg shadow-indigo-200 gap-2
                                   transition-all hover:scale-[1.02] active:scale-95 disabled:opacity-60 disabled:scale-100"
                    >
                        {loading ? (
                            <>
                                <Loader2 className="animate-spin" size={16} /> Opening Payment...
                            </>
                        ) : (
                            <>
                                Book Now - ₹399 <ArrowRight size={16} />
                            </>
                        )}
                    </Button>

                    <p className="text-center text-[11px] font-medium text-slate-500">
                        Your personal information is secure with us
                    </p>

                    <button
                        type="button"
                        onClick={onDismiss}
                        className="w-full text-center text-xs text-slate-400 hover:text-slate-600 transition-colors py-1"
                    >
                        Maybe Later
                    </button>
                </form>
            </div>

            <div className="order-1 lg:order-2 relative bg-gradient-to-br from-indigo-600 via-indigo-500 to-violet-600 px-5 sm:px-8 pt-8 pb-6 overflow-hidden min-h-[360px] lg:min-h-full">
                <div className="absolute inset-0">
                    <Image
                        src="/assets/eduwala_hero.png"
                        alt="Happy graduates celebrating"
                        fill
                        priority
                        sizes="(max-width: 640px) 100vw, 50vw"
                        className="object-cover object-center opacity-[0.18]"
                    />
                </div>
                <div
                    className="absolute inset-0 opacity-10"
                    style={{
                        backgroundImage: "radial-gradient(circle at 70% 20%, white 1px, transparent 1px)",
                        backgroundSize: "24px 24px",
                    }}
                />
                <div className="absolute inset-0 bg-gradient-to-br from-indigo-700/70 via-indigo-600/55 to-violet-700/65" />

                <div className="relative z-10 flex h-full flex-col justify-between gap-6">
                    <div>
                        <h2 className="text-xs sm:text-sm font-black uppercase tracking-[0.28em] text-white/90 mb-3">
                            Best University for your Top Online Course
                        </h2>
                        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/20 text-white/90 text-[10px] font-black uppercase tracking-widest mb-4">
                            <Sparkles size={10} /> Limited Slots Available
                        </div>
                        <h2 className="text-2xl sm:text-3xl font-black text-white leading-tight">
                            Confused about career,
                            <br className="hidden sm:block" /> college or skills?
                        </h2>
                        <p className="mt-3 text-indigo-100 font-medium text-sm leading-relaxed">
                            Book a <strong className="text-white">1:1 expert counselling session</strong> at just{" "}
                            <span className="text-yellow-300 font-black text-lg">₹399</span>
                        </p>
                    </div>

                    <div className="rounded-2xl bg-white/100 border border-white/20 px-4 py-3 overflow-hidden backdrop-blur-sm">
                        <p className="mb-3 text-center text-[10px] font-black uppercase tracking-[0.24em] text-white/75">
                            Trusted by leading universities
                        </p>
                        <div className="overflow-hidden">
                            <div className="animate-marquee">
                                <div className="flex items-center gap-6 pr-6">
                                    {/* <img src="/logo.png" alt="Eduwala Logo" className="h-10 w-auto object-contain" /> */}
                                    <img
                                        src="/partners/amrita-online-ahead-logo.webp"
                                        alt="Amrita Online Ahead"
                                        className="h-10 w-auto object-contain"
                                    />
                                    <img
                                        src="/partners/chandigarh-online-university-logo.webp"
                                        alt="Chandigarh University"
                                        className="h-10 w-auto object-contain"
                                    />
                                    <img src="/partners/ignou-logo.webp" alt="IGNOU" className="h-10 w-auto object-contain" />
                                    <img
                                        src="/partners/manipal-online-university-logo.webp"
                                        alt="Manipal Online University"
                                        className="h-10 w-auto object-contain"
                                    />
                                    <img
                                        src="/partners/UPES-University-logo.webp"
                                        alt="UPES University"
                                        className="h-10 w-auto object-contain"
                                    />
                                </div>
                                <div className="flex items-center gap-6 pr-6" aria-hidden="true">
                                    {/* <img src="/logo.png" alt="" className="h-10 w-auto object-contain" /> */}
                                    <img src="/partners/amrita-online-ahead-logo.webp" alt="" className="h-10 w-auto object-contain" />
                                    <img src="/partners/chandigarh-online-university-logo.webp" alt="" className="h-10 w-auto object-contain" />
                                    <img src="/partners/ignou-logo.webp" alt="" className="h-10 w-auto object-contain" />
                                    <img src="/partners/manipal-online-university-logo.webp" alt="" className="h-10 w-auto object-contain" />
                                    <img src="/partners/UPES-University-logo.webp" alt="" className="h-10 w-auto object-contain" />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

function SuccessView({ name, onClose }: { name: string; onClose: () => void }) {
    return (
        <div className="px-8 py-14 flex flex-col items-center text-center space-y-5">
            <div className="h-20 w-20 rounded-full bg-green-50 flex items-center justify-center">
                <CheckCircle2 size={44} className="text-green-500" />
            </div>
            <div className="space-y-2">
                <h3 className="text-2xl font-black text-slate-900">You're booked, {name.split(" ")[0]}!</h3>
                <p className="text-slate-500 font-medium leading-relaxed text-sm">
                    Our counsellor will call you within <strong>24 hours</strong> to schedule your session. A
                    confirmation has been sent to your email.
                </p>
            </div>
            <Button onClick={onClose} className="rounded-xl h-11 px-8 bg-green-600 hover:bg-green-700 text-white font-bold">
                Got it, thanks!
            </Button>
        </div>
    );
}
