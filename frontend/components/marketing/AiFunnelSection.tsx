"use client";

import { Button } from "@/components/ui/button";
import { BrainCircuit, Sparkles, Target, ArrowRight } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { useGsapSlideLeft, useGsapSlideRight, useGsapStagger } from "@/hooks/useGsapAnimation";

export function AiFunnelSection() {
    const leftRef = useGsapSlideLeft();
    const rightRef = useGsapSlideRight();
    const listRef = useGsapStagger(0.15);

    return (
        <section className="py-12 bg-muted relative overflow-hidden">
            {/* Ambient background glows */}
            <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-accent/5 blur-[100px] rounded-full" />
            <div className="absolute bottom-0 left-0 w-[300px] h-[300px] bg-primary/5 blur-[80px] rounded-full" />

            <div className="container relative z-10">
                <div className="max-w-6xl mx-auto">
                    <div className="grid lg:grid-cols-2 gap-10 items-center">
                        <div ref={leftRef} className="space-y-6">
                            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-sm bg-white shadow-sm border border-gray-100 text-primary text-[10px] font-normal uppercase tracking-wider">
                                <Sparkles className="h-3.5 w-3.5 text-accent" />
                                AI-Powered Career Guidance
                            </div>

                            <h2 className="text-2xl md:text-3xl font-normal text-primary leading-tight tracking-tight">
                                Discover Your Perfect <br />
                                <span className="text-accent">Career Path</span>
                            </h2>
                            <p className="text-muted-foreground text-sm leading-relaxed max-w-lg">
                                Our AI-powered diagnostic test analyzes your unique strengths and passions to reveal the career path you were born to follow. Get started on your journey to a more fulfilling future.
                            </p>

                            <div ref={listRef} className="grid gap-4">
                                {[
                                    { icon: Target, text: "10-Minute Assessment", subtitle: "Quick and accurate skills tracking", color: "bg-primary/10 text-primary" },
                                    { icon: BrainCircuit, text: "Personalized Match", subtitle: "Discover your true career potential", color: "bg-accent/10 text-accent" },
                                    { icon: ArrowRight, text: "Custom Learning Path", subtitle: "Courses curated just for you", color: "bg-success/10 text-success" }
                                ].map((item, i) => (
                                    <div key={i} className="flex items-center gap-4 p-3 rounded-sm bg-white shadow-sm border border-gray-50 group hover:shadow-md transition-shadow">
                                        <div className={`h-10 w-10 rounded-sm flex items-center justify-center ${item.color} group-hover:scale-110 transition-transform`}>
                                            <item.icon className="h-5 w-5" />
                                        </div>
                                        <div>
                                            <h4 className="font-normal text-primary text-sm">{item.text}</h4>
                                            <p className="text-[10px] text-muted-foreground">{item.subtitle}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            <div className="pt-4">
                                <Link href="/mock-test">
                                    <Button size="lg" className="bg-primary hover:bg-primary/90 h-10 px-6 text-sm font-normal rounded-sm shadow-lg shadow-blue-900/10 transition-all hover:scale-[1.02] active:scale-[0.98]">
                                        Start My Test <ArrowRight className="ml-2 h-4 w-4" />
                                    </Button>
                                </Link>
                                <p className="text-muted-foreground/60 text-[9px] mt-3 uppercase tracking-widest font-normal">
                                    * Valid for one attempt per user.
                                </p>
                            </div>
                        </div>

                        <div ref={rightRef} className="relative">
                            {/* Visual wrapper with decorative background */}
                            <div className="relative aspect-square max-w-[400px] mx-auto">
                                <div className="absolute inset-0 bg-gradient-to-br from-purple-100 to-blue-100 rounded-sm blur-2xl opacity-50 -z-10 animate-pulse" />
                                <div className="relative rounded-sm overflow-hidden shadow-2xl border-4 border-white bg-white h-full">
                                    <Image
                                        src="/assets/ai-diagnostic.png"
                                        alt="AI Funnel"
                                        width={500}
                                        height={500}
                                        className="w-full h-auto object-contain"
                                    />
                                    <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent" />
                                </div>

                                {/* Floating Badges */}
                                <div className="absolute -top-4 -right-4 bg-white p-4 rounded-sm shadow-xl z-20 flex flex-col items-center gap-1 border border-gray-50 animate-bounce duration-[5000ms]">
                                    <div className="h-8 w-8 bg-blue-50 text-blue-600 rounded-sm flex items-center justify-center">
                                        <BrainCircuit className="h-5 w-5" />
                                    </div>
                                    <p className="text-[9px] font-normal text-primary uppercase tracking-tighter">AI Ready</p>
                                </div>

                                <div className="absolute -bottom-6 -left-6 bg-white p-4 rounded-sm shadow-xl z-20 hidden md:flex items-center gap-3 border border-gray-50">
                                    <div className="h-10 w-10 bg-green-50 text-green-600 rounded-sm flex items-center justify-center">
                                        <Sparkles className="h-5 w-5" />
                                    </div>
                                    <div>
                                        <p className="text-xs font-normal text-primary">Personalized</p>
                                        <p className="text-[9px] text-muted-foreground">Tailored Feedback</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
