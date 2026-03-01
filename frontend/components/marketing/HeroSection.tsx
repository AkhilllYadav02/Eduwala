"use client";

import { Button } from "@/components/ui/button";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { fadeInUp, staggerContainer, fadeIn } from "@/lib/animations";
import { useState, useEffect } from "react";
import publicService from "@/services/public.service";

export function HeroSection() {
    const [settings, setSettings] = useState({
        heading: "Unlock Your Career Potential with AI-Powered Course Recommendations",
        text: "Stop wasting time on generic online courses. Our advanced AI analyzes your skills, goals, and learning style to provide a personalized roadmap to success. Get your tailored syllabus and start mastering new skills today."
    });

    useEffect(() => {
        const fetchSettings = async () => {
            try {
                const data = await publicService.getLandingSettings();
                if (data.LANDING_HERO_HEADING || data.LANDING_HERO_TEXT) {
                    setSettings({
                        heading: (typeof data.LANDING_HERO_HEADING === 'string' && data.LANDING_HERO_HEADING.trim() !== '')
                            ? data.LANDING_HERO_HEADING
                            : settings.heading,
                        text: (typeof data.LANDING_HERO_TEXT === 'string' && data.LANDING_HERO_TEXT.trim() !== '')
                            ? data.LANDING_HERO_TEXT
                            : settings.text
                    });
                }
            } catch (error) {
                console.error("Hero: Failed to fetch settings", error);
            }
        };
        fetchSettings();
    }, [settings.heading, settings.text]);

    return (
        <section className="relative pt-8 pb-12 md:pt-12 md:pb-16 overflow-hidden bg-background">
            {/* Background Blobs */}
            <motion.div
                variants={fadeIn}
                initial="initial"
                animate="animate"
                className="absolute top-0 left-0 -translate-x-1/2 -translate-y-1/2 w-[300px] h-[300px] rounded-full bg-primary/10 blur-3xl"
            />
            <motion.div
                variants={fadeIn}
                initial="initial"
                animate="animate"
                className="absolute top-0 right-0 translate-x-1/4 -translate-y-1/4 w-[400px] h-[400px] rounded-full bg-accent/10 blur-3xl"
            />

            <motion.div
                variants={staggerContainer}
                initial="hidden"
                animate="show"
                className="container relative z-10 grid gap-8 lg:grid-cols-2 lg:items-center"
            >
                <div className="space-y-8 text-center sm:text-left">
                    <motion.h1 variants={fadeInUp} className="text-2xl font-bold tracking-tight md:text-3xl text-primary leading-tight">
                        {settings.heading}
                    </motion.h1>
                    <motion.p variants={fadeInUp} className="max-w-xl mx-auto sm:mx-0 text-muted-foreground text-base leading-relaxed">
                        {settings.text}
                    </motion.p>

                    <motion.div variants={fadeInUp} className="flex flex-col sm:flex-row gap-4 justify-center sm:justify-start">
                        <Link href="/mock-test">
                            <Button className="w-full sm:w-auto rounded-md px-6 h-10 bg-accent hover:bg-accent-hover text-white font-bold shadow-md hover:shadow-lg transition-all text-sm">
                                Start Free AI Mock Test
                            </Button>
                        </Link>
                        <Link href="/courses">
                            <Button variant="outline" className="w-full sm:w-auto rounded-md px-6 h-10 font-bold border-2 border-primary text-primary hover:bg-primary hover:text-white transition-all text-sm">
                                Explore Courses
                            </Button>
                        </Link>
                    </motion.div>

                    <motion.div variants={fadeInUp} className="flex flex-wrap items-center justify-center sm:justify-start gap-4 pt-4">
                        <div className="flex -space-x-3">
                            {[
                                "/assets/avatars/user-1.jpg",
                                "/assets/avatars/user-2.jpg",
                                "/assets/avatars/user-3.jpg",
                                "/assets/avatars/user-4.jpg"
                            ].map((src, i) => (
                                <div key={i} className="h-8 w-8 rounded-full border-2 border-white bg-gray-200 overflow-hidden relative shadow-sm">
                                    <Image
                                        src={src}
                                        alt={`User ${i + 1}`}
                                        fill
                                        className="object-cover"
                                    />
                                </div>
                            ))}
                        </div>
                        <div className="text-xs font-medium text-primary">
                            <span className="font-bold">Trusted by over 15K</span> Users Worldwide
                        </div>
                    </motion.div>
                </div>

                <motion.div variants={fadeInUp} className="relative mx-auto lg:ml-auto w-full max-w-md lg:max-w-lg">
                    <div className="relative">
                        {/* Main background card */}
                        <div className="relative w-full aspect-square md:aspect-[4/5] bg-slate-100 rounded-2xl">
                            {/* Blue organic shape */}
                            <div className="absolute inset-0 flex items-center justify-center">
                                <div className="w-[80%] h-[90%] bg-sky-400 rounded-[4rem] -rotate-[15deg]"></div>
                            </div>

                            {/* Student image */}
                            <div className="absolute inset-0 z-10 flex items-center justify-center">
                                <div className="relative w-[85%] h-[85%] -translate-y-[5%]">
                                    <Image
                                        src="/assets/student-photo.png"
                                        alt="Student"
                                        fill
                                        className="object-contain"
                                        loading="eager"
                                        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Floating UI Elements */}

                        {/* Lightning Icon */}
                        <div className="absolute -top-5 -right-5 h-14 w-14 bg-white rounded-xl shadow-lg flex items-center justify-center text-green-400 z-20">
                            <svg className="h-7 w-7" fill="currentColor" viewBox="0 0 24 24"><path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" /></svg>
                        </div>

                        {/* Book Icon */}
                        <div className="absolute top-1/2 -left-6 transform -translate-y-1/2 h-14 w-14 bg-white rounded-xl shadow-lg flex items-center justify-center text-indigo-500 z-20">
                            <svg className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" /></svg>
                        </div>

                        {/* Users Badge */}
                        <div className="absolute top-20 -right-8 bg-white p-3.5 rounded-xl shadow-lg flex items-center gap-4 border-t border-slate-100 z-20">
                            <div className="flex-shrink-0 h-10 w-10 bg-green-100 rounded-lg flex items-center justify-center text-green-600 font-bold text-sm">5K+</div>
                            <div>
                                <p className="text-xs text-slate-500 uppercase font-bold tracking-wider">Users</p>
                                <p className="font-bold text-xs text-slate-800">Happy Students</p>
                            </div>
                        </div>

                        {/* Tutors Badge */}
                        <div className="absolute bottom-20 -left-10 bg-white p-3.5 rounded-xl shadow-lg flex items-center gap-4 border-t border-slate-100 z-20">
                            <div className="flex-shrink-0 h-10 w-10 bg-indigo-100 rounded-lg flex items-center justify-center text-indigo-600 font-bold text-sm">10+</div>
                            <div>
                                <p className="text-xs text-slate-500 uppercase font-bold tracking-wider">Tutors</p>
                                <p className="font-bold text-xs text-slate-800">Expert Instructors</p>
                            </div>
                        </div>
                    </div>
                </motion.div>
            </motion.div>
        </section>
    );
}