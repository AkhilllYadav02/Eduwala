"use client";

import { MonitorPlay, Trophy, Timer } from "lucide-react";
import { useGsapFadeUp, useGsapStagger } from "@/hooks/useGsapAnimation";

export function ValueProposition() {
    const headerRef = useGsapFadeUp();
    const cardsRef = useGsapStagger(0.15);

    return (
        <section className="py-12 bg-white relative overflow-hidden">
            {/* Background pattern */}
            <div className="absolute top-0 left-0 w-full h-full opacity-[0.03] pointer-events-none -z-10 bg-[radial-gradient(var(--color-primary)_1px,transparent_1px)] [background-size:20px_20px]" />

            <div className="container text-center">
                <div ref={headerRef}>
                    <div className="inline-block px-3 py-1 rounded-sm bg-accent/10 text-accent text-[10px] font-bold uppercase tracking-widest mb-4 border border-accent/20">
                        Why EduWala?
                    </div>
                    <h2 className="text-xl md:text-2xl font-bold mb-3 text-primary tracking-tight">The Ultimate Toolkit for Career Growth</h2>
                    <p className="text-muted-foreground max-w-xl mx-auto mb-8 text-sm">
                        Everything you need to master new skills, earn certifications, and unlock your full potential. Your journey to a better career starts here.
                    </p>
                </div>

                <div ref={cardsRef} className="grid md:grid-cols-3 gap-6">
                    {[
                        {
                            icon: MonitorPlay,
                            title: "Category-wise Video Courses",
                            desc: "Structured video lessons across various domains designed to help you master concepts from scratch.",
                            color: "text-primary",
                            bg: "bg-primary/10"
                        },
                        {
                            icon: Trophy,
                            title: "AI-Based Mock Tests",
                            desc: "Take 10-minute adaptive tests using our AI engine and get instant, personalized feedback on your performance.",
                            color: "text-accent",
                            bg: "bg-accent/10"
                        },
                        {
                            icon: Timer,
                            title: "Track Your Progress",
                            desc: "Monitor your strengths and weak areas with our advanced analytics dashboard to improve continuously.",
                            color: "text-success",
                            bg: "bg-success/10"
                        }
                    ].map((feature, idx) => (
                        <div key={idx} className="flex flex-col items-center p-5 rounded-sm bg-white border border-gray-100 shadow-sm hover:shadow-xl transition-all duration-500 hover:-translate-y-1 group">
                            <div className={`h-12 w-12 rounded-sm ${feature.bg} flex items-center justify-center mb-3 group-hover:scale-110 transition-transform duration-500`}>
                                <feature.icon className={`h-6 w-6 ${feature.color}`} />
                            </div>
                            <h3 className="text-lg font-bold mb-2 text-primary">{feature.title}</h3>
                            <p className="text-xs text-muted-foreground leading-relaxed">
                                {feature.desc}
                            </p>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}