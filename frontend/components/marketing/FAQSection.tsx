"use client";

import Image from "next/image";
import { useGsapSlideLeft, useGsapSlideRight, useGsapFadeUp } from "@/hooks/useGsapAnimation";
import { useRef, useState, useEffect } from "react";
import gsap from "gsap";
import { ChevronDown } from "lucide-react";
import publicService from "@/services/public.service";

const defaultFaqs = [
    {
        q: "What is EduWala?",
        a: "EduWala is an AI-powered learning platform designed to help students and professionals build in-demand skills, prepare for careers, and achieve their goals through personalized courses, mock tests, and career guidance."
    },
    {
        q: "How does EduWala's AI-based learning system work?",
        a: "EduWala uses advanced AI technology to analyze your skills, learning style, and career goals. It then recommends a customized learning path, adaptive mock tests, and targeted content to improve your performance efficiently."
    },
    {
        q: "What types of courses are available on EduWala?",
        a: "EduWala offers structured video courses across multiple domains, especially focused on tech and career-oriented skills. These courses are designed to help you learn from basics to advanced levels."
    },
    {
        q: "What are AI-powered mock tests?",
        a: "AI mock tests are short, adaptive assessments that analyze your strengths and weaknesses in real-time. Based on your performance, the system adjusts questions and provides personalized feedback for faster improvement."
    },
    {
        q: "Is there a free trial available?",
        a: "Yes, EduWala offers a free AI diagnostic test without requiring any payment details. This allows you to experience the platform before enrolling in courses."
    },
    {
        q: "Can I access EduWala on mobile devices?",
        a: "Yes, EduWala is accessible on all devices through a web browser. A dedicated mobile app with offline learning features is also expected to launch soon."
    },
    {
        q: "How does EduWala help in career growth?",
        a: "EduWala provides AI-driven career guidance, personalized learning paths, and skill-based training aligned with industry demands, helping users prepare for top companies and career opportunities."
    },
    {
        q: "Does EduWala track my progress?",
        a: "Yes, the platform includes an analytics dashboard that tracks your performance, highlights strengths and weaknesses, and helps you improve continuously."
    },
    {
        q: "What payment methods are accepted?",
        a: "EduWala supports multiple payment options including Credit/Debit Cards, UPI, Net Banking, and digital wallets via secure payment gateways."
    },
    {
        q: "Who can use EduWala?",
        a: "EduWala is ideal for students, job seekers, and professionals who want to upgrade their skills, prepare for careers, and achieve personal or professional growth."
    },
    {
        q: "Are the courses suitable for beginners?",
        a: "Yes, courses are structured from beginner to advanced levels, making them suitable for learners at any stage."
    }
];

function FaqItem({ item, isOpen, onToggle }: {
    item: { q: string; a: string };
    isOpen: boolean;
    onToggle: () => void;
}) {
    const contentRef = useRef<HTMLDivElement>(null);
    const chevronRef = useRef<SVGSVGElement>(null);
    const textRef = useRef<HTMLParagraphElement>(null);
    const prevOpen = useRef(false);

    useEffect(() => {
        const content = contentRef.current;
        const chevron = chevronRef.current;
        const text = textRef.current;

        if (content && chevron && text) {
            if (isOpen && !prevOpen.current) {
                // Opening
                gsap.fromTo(content,
                    { height: 0, opacity: 0 },
                    { height: "auto", opacity: 1, duration: 0.4, ease: "power3.out" }
                );
                gsap.to(chevron, { rotation: 180, duration: 0.35, ease: "power2.out" });
                gsap.fromTo(text,
                    { y: -8, opacity: 0 },
                    { y: 0, opacity: 1, duration: 0.35, delay: 0.15, ease: "power2.out" }
                );
            } else if (!isOpen && prevOpen.current) {
                // Closing
                gsap.to(content, { height: 0, opacity: 0, duration: 0.35, ease: "power2.inOut" });
                gsap.to(chevron, { rotation: 0, duration: 0.35, ease: "power2.out" });
            }
            prevOpen.current = isOpen;
        }
    }, [isOpen]);

    return (
        <div
            className={`rounded-sm bg-white shadow-[0_4px_15px_-4px_rgba(0,0,0,0.05)] overflow-hidden transition-shadow duration-300 ${isOpen ? "shadow-md ring-1 ring-accent/20" : ""
                }`}
        >
            <button
                onClick={onToggle}
                className="w-full flex items-center justify-between px-5 py-4 text-left group"
            >
                <span
                    className={`font-bold text-sm transition-colors duration-200 ${isOpen ? "text-accent" : "text-primary group-hover:text-accent"
                        }`}
                >
                    {item.q}
                </span>
                <ChevronDown
                    ref={chevronRef}
                    className={`h-4 w-4 flex-shrink-0 ml-3 transition-colors duration-200 ${isOpen ? "text-accent" : "text-muted-foreground group-hover:text-accent"
                        }`}
                    style={{ transform: "rotate(0deg)" }}
                />
            </button>

            {/* Animated content panel — starts hidden */}
            <div
                ref={contentRef}
                style={{ height: 0, opacity: 0, overflow: "hidden" }}
            >
                <p ref={textRef} className="px-5 pb-5 text-xs text-gray-600 leading-relaxed">
                    {item.a}
                </p>
            </div>
        </div>
    );
}

export function FAQSection({ initialFaqs }: { initialFaqs?: any[] }) {
    const headerRef = useGsapFadeUp();
    const leftRef = useGsapSlideLeft();
    const rightRef = useGsapSlideRight();
    const [openIdx, setOpenIdx] = useState<number | null>(null);
    const [faqs, setFaqs] = useState(initialFaqs || defaultFaqs);

    const toggle = (idx: number) => {
        setOpenIdx(prev => (prev === idx ? null : idx));
    };

    useEffect(() => {
        if (initialFaqs && initialFaqs.length > 0) return;
        const fetchFaqs = async () => {
            try {
                const data = await publicService.getLandingSettings();
                if (data.LANDING_FAQS && Array.isArray(data.LANDING_FAQS) && data.LANDING_FAQS.length > 0) {
                    setFaqs(data.LANDING_FAQS);
                }
            } catch (error) {
                console.error("FAQs: Failed to fetch", error);
            }
        };
        fetchFaqs();
    }, []);

    return (
        <section className="py-10 md:py-12 bg-muted/30 overflow-hidden">
            <div className="container">
                <div ref={headerRef} className="text-center mb-8 space-y-3">
                    <p className="text-accent font-medium uppercase tracking-widest text-xs">Still have questions?</p>
                    <h2 className="text-xl md:text-2xl font-bold text-primary tracking-tight">Your Questions, Answered</h2>
                    <p className="text-muted-foreground text-sm max-w-lg mx-auto">
                        We&apos;ve compiled answers to the most common questions we receive to help you get started.
                    </p>
                </div>

                <div className="flex flex-col lg:flex-row gap-10 items-center">
                    {/* Left side */}
                    <div ref={leftRef} className="lg:w-1/2 relative hidden md:block">
                        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[120%] h-[120%] bg-blue-100/30 rounded-full blur-3xl -z-10" />
                        <div className="relative rounded-sm overflow-hidden shadow-2xl border-4 border-white max-w-[400px] mx-auto">
                            <Image
                                src="/assets/faq-students.png"
                                alt="Students Studying"
                                width={400}
                                height={400}
                                className="w-full h-auto object-cover"
                            />
                        </div>
                        <div className="absolute -bottom-4 -right-4 bg-white p-4 rounded-sm shadow-xl z-20 hidden lg:flex items-center gap-3">
                            <div className="h-10 w-10 bg-green-100 rounded-sm flex items-center justify-center text-green-600">
                                <span className="font-bold text-base">99%</span>
                            </div>
                            <div>
                                <p className="text-xs font-bold text-primary">Success Rate</p>
                                <p className="text-[9px] text-muted-foreground">From our graduates</p>
                            </div>
                        </div>
                    </div>

                    {/* Right side: Custom GSAP Accordion */}
                    <div ref={rightRef} className="lg:w-1/2 w-full space-y-3">
                        {faqs.map((item, idx) => (
                            <FaqItem
                                key={idx}
                                item={item}
                                isOpen={openIdx === idx}
                                onToggle={() => toggle(idx)}
                            />
                        ))}
                    </div>
                </div>
            </div>
        </section>
    );
}
