"use client";

import { Button } from "@/components/ui/button";
import { Sparkles, Trophy, Rocket, Users, BadgeCheck } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useGsapSlideLeft, useGsapSlideRight, useGsapStagger } from "@/hooks/useGsapAnimation";

export function TestimonialsSection() {
    const leftRef = useGsapSlideLeft();
    const rightRef = useGsapSlideRight();
    const serviceRef = useGsapStagger(0.15);

    return (
        <section className="py-10 md:py-12 bg-background overflow-hidden">
            <div className="container">
                <div className="grid md:grid-cols-2 gap-6 items-center mb-8">
                    <div ref={leftRef} className="space-y-4">
                        <div>
                            <p className="text-accent font-medium mb-1 uppercase tracking-wider text-xs">Early Access</p>
                            <h2 className="text-xl md:text-2xl font-normal text-primary tracking-tight">Be Among Our First Learners</h2>
                        </div>

                        <p className="text-muted-foreground text-xs max-w-sm">
                            Join India&apos;s first industry-validated career clarity platform — built for students who want real direction, not just another course.
                        </p>

                        {/* Early Access Card */}
                        <div className="relative rounded-xl overflow-hidden border border-primary/10 bg-gradient-to-br from-primary/5 via-white to-accent/5 shadow-lg shadow-primary/5 p-5 space-y-4">
                            {/* Glow */}
                            <div className="absolute top-0 right-0 w-32 h-32 bg-accent/10 rounded-full blur-2xl -z-0" />

                            <div className="relative z-10 space-y-4">
                                {/* Launch badge */}
                                <div className="inline-flex items-center gap-2 bg-primary text-white px-3 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest shadow-sm">
                                    <Rocket className="h-3 w-3" />
                                    Launching May 15, 2026
                                </div>

                                {/* Body */}
                                <div className="space-y-2">
                                    <p className="text-sm font-normal text-primary leading-snug">
                                        Join India&apos;s first industry-validated career clarity platform.
                                    </p>
                                    <div className="flex items-center gap-2 text-accent text-xs font-black">
                                        <Users className="h-3.5 w-3.5" />
                                        Be among the first 100 learners
                                    </div>
                                </div>

                                {/* Perks */}
                                <div className="space-y-1.5">
                                    {[
                                        "Lifetime early-access pricing",
                                        "Industry-validated career roadmap",
                                        "Priority mentor access",
                                    ].map((perk) => (
                                        <div key={perk} className="flex items-center gap-2 text-[11px] text-muted-foreground font-medium">
                                            <BadgeCheck className="h-3.5 w-3.5 text-accent shrink-0" />
                                            {perk}
                                        </div>
                                    ))}
                                </div>

                                {/* CTA */}
                                <Link href="/register">
                                    <Button className="w-full rounded-xl bg-primary hover:bg-primary/90 text-white font-black text-sm shadow-lg shadow-primary/20 h-11 flex items-center gap-2">
                                        <Rocket className="h-4 w-4" />
                                        Join Early Access — ₹149
                                    </Button>
                                </Link>

                                <p className="text-[9px] text-muted-foreground text-center">
                                    Limited to first 100 seats · No hidden charges
                                </p>
                            </div>
                        </div>
                    </div>

                    <div ref={rightRef} className="relative h-[400px] hidden md:block w-full">
                        <div className="absolute inset-0 flex items-center justify-center">
                            <Image
                                src="/assets/image-container-2.svg"
                                alt="Main Visual"
                                width={400}
                                height={400}
                                className="object-contain"
                                loading="eager"
                                priority
                            />
                        </div>
                        <div className="absolute top-0 left-0 w-full h-full">
                            <Image
                                src="/assets/reviews-container.svg"
                                alt="Reviews Visualization"
                                width={120}
                                height={120}
                                className="object-contain translate-x-0 translate-y-4"
                                loading="eager"
                                priority
                            />
                        </div>
                    </div>
                </div>

                <div ref={serviceRef} className="grid md:grid-cols-2 gap-6">
                    <div className="bg-muted rounded-sm p-5 md:p-6 flex flex-col md:flex-row items-center gap-4 relative overflow-hidden group cursor-pointer transition-transform hover:scale-[1.01]">
                        <div className="flex-1 space-y-4 z-10">
                            <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-white rounded-sm shadow-sm">
                                <Sparkles className="h-3 w-3 text-yellow-500" />
                                <span className="text-[10px] font-normal uppercase tracking-wider">Service of Innovation</span>
                            </div>
                            <h3 className="text-lg md:text-xl font-normal text-primary leading-tight">Unlocking potential through innovative learning</h3>
                            <Button size="sm" className="rounded-sm px-6 bg-yellow-500 hover:bg-yellow-600 text-white border-none shadow-lg shadow-yellow-500/20 text-xs font-normal">
                                Learn More
                            </Button>
                        </div>
                        <div className="w-32 h-32 relative flex-shrink-0 z-10">
                            <Image
                                src="/assets/student-photo.png"
                                alt="Innovation"
                                width={128}
                                height={128}
                                className="object-contain scale-125 group-hover:scale-130 transition-transform duration-500"
                            />
                        </div>
                        <div className="absolute top-0 right-0 w-24 h-24 bg-yellow-100/50 rounded-full -translate-y-1/2 translate-x-1/2 blur-2xl group-hover:bg-yellow-200/50 transition-colors" />
                    </div>

                    <div className="bg-accent/10 rounded-sm p-5 md:p-6 flex flex-col md:flex-row items-center gap-4 relative overflow-hidden group cursor-pointer transition-transform hover:scale-[1.01]">
                        <div className="flex-1 space-y-4 z-10">
                            <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-white rounded-sm shadow-sm">
                                <Trophy className="h-3 w-3 text-purple-500" />
                                <span className="text-[10px] font-normal uppercase tracking-wider">Service of Excellence</span>
                            </div>
                            <h3 className="text-lg md:text-xl font-normal text-primary leading-tight">Excellence in every course and community support</h3>
                            <Button size="sm" className="rounded-sm px-6 bg-purple-600 hover:bg-purple-700 text-white border-none shadow-lg shadow-purple-500/20 text-xs font-normal">
                                Learn More
                            </Button>
                        </div>
                        <div className="w-32 h-32 relative flex-shrink-0 z-10">
                            <Image
                                src="/assets/student-hero-v1.png"
                                alt="Excellence"
                                width={128}
                                height={128}
                                className="object-contain scale-125 group-hover:scale-130 transition-transform duration-500"
                            />
                        </div>
                        <div className="absolute bottom-0 right-0 w-32 h-32 bg-purple-200/50 rounded-full translate-y-1/2 translate-x-1/4 blur-2xl group-hover:bg-purple-300/50 transition-colors" />
                    </div>
                </div>
            </div>
        </section>
    );
}
