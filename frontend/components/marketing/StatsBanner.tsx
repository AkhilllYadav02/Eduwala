"use client";

import { Zap } from "lucide-react";
import { useEffect, useState } from "react";
import publicService from "@/services/public.service";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGsapSlideLeft, useGsapStagger } from "@/hooks/useGsapAnimation";

gsap.registerPlugin(ScrollTrigger);

export function StatsBanner({ initialStats }: { initialStats?: any }) {
    const [stats, setStats] = useState([
        { label: "Students learning daily", value: initialStats?.totalUsers ? `${initialStats.totalUsers}+` : "10,000+", num: initialStats?.totalUsers || 10000 },
        { label: "Total courses on platform", value: initialStats?.totalCourses ? `${initialStats.totalCourses}+` : "100+", num: initialStats?.totalCourses || 100 },
        { label: "Countries students", value: "5+", num: 5 },
        { label: "Success rate of job offer", value: "95%", num: 95 },
    ]);

    const leftRef = useGsapSlideLeft();
    const statsRef = useGsapStagger(0.12);

    useEffect(() => {
        if (initialStats) return;
        const fetchStats = async () => {
            try {
                const data = await publicService.getStats();
                if (data) {
                    setStats([
                        { label: "Students learning daily", value: data.totalUsers ? `${data.totalUsers}+` : "100+", num: data.totalUsers || 100 },
                        { label: "Total courses on platform", value: data.totalCourses ? `${data.totalCourses}+` : "10+", num: data.totalCourses || 10 },
                        { label: "Countries students", value: "5+", num: 5 },
                        { label: "Success rate of job offer", value: "95%", num: 95 },
                    ]);
                }
            } catch (error) {
                console.error("Failed to fetch stats", error);
            }
        };
        fetchStats();
    }, []);

    return (
        <section className="py-10 bg-white relative overflow-hidden">
            <div className="container">
                <div className="relative bg-gradient-to-r from-primary to-slate-900 rounded-sm p-5 md:p-8 overflow-hidden flex flex-col md:flex-row items-center justify-between gap-6 shadow-2xl">
                    {/* Decorative Elements */}
                    <div className="absolute top-0 right-0 w-[400px] h-full bg-accent/10 -skew-x-12 translate-x-32" />

                    <div ref={leftRef} className="md:w-1/3 relative z-10 text-center md:text-left">
                        <div className="inline-flex items-center gap-1.5 mb-2">
                            <Zap className="h-4 w-4 text-accent fill-current" />
                            <span className="text-white/80 text-[10px] font-bold uppercase tracking-widest">Achieve More</span>
                        </div>
                        <h2 className="text-xl font-bold mb-2 text-white leading-tight">Achieve Your Dreams with EduWala</h2>
                        <p className="text-white/60 text-xs leading-relaxed">
                            Turn your ambitions into achievements with EduWala through AI-driven learning, personalized paths, and expert-led courses that build real-world, career-ready skills. Dream bigger. Learn smarter. Achieve more.
                        </p>
                    </div>

                    <div ref={statsRef} className="md:w-2/3 grid grid-cols-2 md:grid-cols-4 gap-4 relative z-10 w-full">
                        {stats.map((stat, idx) => (
                            <div key={idx} className="flex flex-col items-center p-4 rounded-sm bg-white/5 backdrop-blur-sm border border-white/10 hover:bg-white/10 transition-colors">
                                <span className="text-xl font-bold text-white mb-1">{stat.value}</span>
                                <span className="text-[8px] text-white/60 font-bold uppercase tracking-widest text-center leading-tight">{stat.label}</span>
                            </div>
                        ))}
                    </div>

                    {/* Decorative Background Blob */}
                    <div className="absolute -bottom-24 -left-24 w-64 h-64 bg-blue-500/20 rounded-full blur-[80px]" />
                </div>
            </div>
        </section>
    );
}