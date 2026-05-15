"use client";

import { Button } from "@/components/ui/button";
import Image from "next/image";
import { type FormEvent, useState } from "react";
import publicService from "@/services/public.service";

export function NewsletterSection() {
    const [email, setEmail] = useState("");
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);

    const handleSubscribe = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        if (!email || !/^\S+@\S+\.\S+$/.test(email)) {
            setMessage({ type: 'error', text: "Please enter a valid email address." });
            return;
        }

        setLoading(true);
        setMessage(null);

        try {
            await publicService.subscribeToNewsletter(email);
            setMessage({ type: 'success', text: "You are now our member. Thank you for subscribing!" });
            setEmail("");
        } catch (error: any) {
            console.error("Subscription failed", error);
            if (error.response?.status === 409) {
                setMessage({ type: 'success', text: "You are already our member. Thank you for staying with us!" });
            } else {
                setMessage({ type: 'error', text: "We could not complete your subscription right now. Please try again." });
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <section className="py-12 bg-white relative overflow-hidden">
            <div className="container">
                <div className="relative bg-muted/50 rounded-sm p-6 md:p-8 lg:p-10 overflow-hidden flex flex-col lg:grid lg:grid-cols-12 items-center gap-10 shadow-xl border border-accent/10">

                    {/* Background Accents */}
                    <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-accent/5 rounded-full blur-[80px] -z-10" />
                    <div className="absolute bottom-0 left-0 w-[300px] h-[300px] bg-primary/5 rounded-full blur-[80px] -z-10" />

                    <div className="lg:col-span-12 xl:col-span-7 space-y-6 z-10 text-center lg:text-left">
                        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-sm bg-white shadow-sm border border-accent/20 text-accent text-[10px] font-bold uppercase tracking-wider">
                            Stay Updated
                        </div>
                        <h2 className="text-2xl md:text-3xl xl:text-4xl font-bold text-primary leading-tight tracking-tight">
                            Transform Your <br />
                            <span className="text-accent">Learning Journey</span>
                        </h2>
                        <p className="text-muted-foreground text-sm max-w-lg mx-auto lg:mx-0">
                            Unlock smarter learning with EduWala through AI-powered insights, expert guidance, and personalized courses. Learn better, improve consistently, and move confidently toward your dream career.
                        </p>

                        <div className="relative z-10 w-full max-w-md mx-auto lg:mx-0">
                            <form
                                onSubmit={handleSubscribe}
                                className="bg-white p-1.5 rounded-sm flex flex-col sm:flex-row items-center gap-2 shadow-xl border border-accent/10 group focus-within:border-accent/30 transition-all"
                            >
                                <input
                                    type="email"
                                    placeholder="Enter your email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    disabled={loading}
                                    required
                                    aria-label="Email address"
                                    className="bg-transparent border-none outline-none text-primary w-full px-5 text-sm placeholder:text-muted-foreground/50 font-medium h-10 disabled:opacity-50"
                                />
                                <Button
                                    type="submit"
                                    disabled={loading}
                                    className="w-full sm:w-auto rounded-sm bg-primary hover:bg-primary/90 px-8 h-10 text-xs font-bold shadow-lg transition-all hover:scale-[1.02] active:scale-[0.98]"
                                >
                                    {loading ? "Subscribing..." : "Subscribe"}
                                </Button>
                            </form>
                            {message && (
                                <p className={`text-[10px] mt-3 font-bold text-center lg:text-left ${message.type === 'success' ? 'text-green-600' : 'text-red-500'}`}>
                                    {message.text}
                                </p>
                            )}
                            {!message && (
                                <p className="text-muted-foreground/60 text-[9px] mt-3 uppercase tracking-widest font-bold text-center lg:text-left">
                                    * Your data is safe with us. We hate spam too!
                                </p>
                            )}
                        </div>
                    </div>

                    <div className="lg:hidden xl:block xl:col-span-5 relative w-full h-[320px] z-10">
                        <div className="absolute inset-0 bg-white/40 rounded-sm blur-3xl -z-10" />
                        <div className="h-full w-full rounded-sm overflow-hidden shadow-2xl border-4 border-white relative group">
                            <Image
                                src="/assets/newsletter-students.png"
                                alt="Newsletter Students"
                                width={400}
                                height={400}
                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-accent/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                        </div>

                        {/* Floating Badge */}
                        <div className="absolute -bottom-4 -right-4 bg-white p-4 rounded-sm shadow-xl z-20 flex items-center gap-3 border border-accent/10 animate-bounce duration-[4000ms]">
                            <div className="h-10 w-10 bg-accent/10 text-accent rounded-sm flex items-center justify-center font-bold text-base">
                                10K+
                            </div>
                            <div>
                                <p className="text-xs font-bold text-primary">Active Members</p>
                                <p className="text-[9px] text-muted-foreground uppercase tracking-widest">Growing daily</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
