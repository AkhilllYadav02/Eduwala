"use client";

import { useGsapSlideLeft, useGsapSlideRight, useGsapFadeUp } from "@/hooks/useGsapAnimation";
import { useRef, useState, useEffect } from "react";
import gsap from "gsap";
import { ChevronDown, Plus, Search, MessageCircle, Phone, Mail, Headphones } from "lucide-react";
import publicService from "@/services/public.service";

const defaultFaqs = [
    {
        q: "What is EduWala?",
        a: "EduWala is a career guidance platform that helps students discover the right career path and find the best courses based on their interests, skills, and goals."
    },
    {
        q: "What types of courses are available on EduWala?",
        a: "EduWala offers structured video courses across multiple domains, especially focused on tech and career-oriented skills. These courses are designed to help you learn from basics to advanced levels."
    },
    {
        q: "What is the paid counselling session?",
        a: "Paid counselling sessions offer personalized guidance from experts to help you make informed decisions about your career path, skill development, and educational choices."
    },
    {
        q: "How is this different from YouTube?",
        a: "While YouTube has great content, EduWala provides structured, curated learning paths, expert-designed courses, and AI-powered assessments that are specifically tailored for career growth and skill mastery."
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

const stats = [
    {
        icon: (
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" stroke="#6366f1" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                <circle cx="9" cy="7" r="4" stroke="#6366f1" strokeWidth="2"/>
                <path d="M23 21v-2a4 4 0 0 0-3-3.87" stroke="#6366f1" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                <path d="M16 3.13a4 4 0 0 1 0 7.75" stroke="#6366f1" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
        ),
        iconBg: "#ede9fe",
        value: "50,000+",
        label: "Students Guided",
        valueColor: "#6366f1",
    },
    {
        icon: (
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
                <rect x="3" y="3" width="18" height="18" rx="2" stroke="#22c55e" strokeWidth="2"/>
                <path d="M3 9h18M9 21V9" stroke="#22c55e" strokeWidth="2" strokeLinecap="round"/>
            </svg>
        ),
        iconBg: "#dcfce7",
        value: "1,200+",
        label: "Courses Available",
        valueColor: "#22c55e",
    },
    {
        icon: (
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
                <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" fill="#facc15" stroke="#facc15" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
        ),
        iconBg: "#fef9c3",
        value: "95%",
        label: "Satisfaction Rate",
        valueColor: "#eab308",
    },
    {
        icon: (
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
                <circle cx="12" cy="12" r="9" stroke="#6366f1" strokeWidth="2"/>
                <path d="M12 8v4l3 3" stroke="#6366f1" strokeWidth="2" strokeLinecap="round"/>
            </svg>
        ),
        iconBg: "#ede9fe",
        value: "500+",
        label: "Career Paths",
        valueColor: "#6366f1",
    },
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
                gsap.to(content, { height: 0, opacity: 0, duration: 0.35, ease: "power2.inOut" });
                gsap.to(chevron, { rotation: 0, duration: 0.35, ease: "power2.out" });
            }
            prevOpen.current = isOpen;
        }
    }, [isOpen]);

    return (
        <div
            className={`rounded-xl bg-white overflow-hidden transition-shadow duration-300 ${
                isOpen
                    ? "shadow-[0_2px_16px_rgba(99,102,241,0.10)] ring-1 ring-indigo-100"
                    : "shadow-[0_1px_6px_rgba(0,0,0,0.06)]"
            }`}
        >
            <button
                onClick={onToggle}
                className="w-full flex items-center justify-between px-5 py-4 text-left group"
            >
                {/* Left: circle icon + question */}
                <div className="flex items-center gap-3">
                    <span
                        className={`flex-shrink-0 flex items-center justify-center w-7 h-7 rounded-full border-2 transition-colors duration-200 ${
                            isOpen
                                ? "bg-indigo-600 border-indigo-600"
                                : "bg-white border-indigo-400 group-hover:border-indigo-600"
                        }`}
                    >
                        {isOpen ? (
                            // Minus icon when open
                            <span className="block w-3 h-0.5 bg-white rounded-full" />
                        ) : (
                            // Plus icon when closed
                            <Plus className="w-3.5 h-3.5 text-indigo-500 group-hover:text-indigo-600" />
                        )}
                    </span>
                    <span
                        className={`font-semibold text-sm transition-colors duration-200 ${
                            isOpen ? "text-gray-900" : "text-gray-800 group-hover:text-gray-900"
                        }`}
                    >
                        {item.q}
                    </span>
                </div>

                {/* Right: chevron */}
                <ChevronDown
                    ref={chevronRef}
                    className={`h-4 w-4 flex-shrink-0 ml-3 transition-colors duration-200 ${
                        isOpen ? "text-gray-500" : "text-gray-400 group-hover:text-gray-600"
                    }`}
                    style={{ transform: "rotate(0deg)" }}
                />
            </button>

            <div
                ref={contentRef}
                style={{ height: 0, opacity: 0, overflow: "hidden" }}
            >
                <p ref={textRef} className="px-5 pb-5 ml-10 text-sm text-gray-500 leading-relaxed">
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
    const [openIdx, setOpenIdx] = useState<number | null>(0);
    const [faqs, setFaqs] = useState(initialFaqs || defaultFaqs);
    const [search, setSearch] = useState("");

    const toggle = (idx: number) => {
        setOpenIdx(prev => (prev === idx ? null : idx));
    };

    const filteredFaqs = search.trim()
        ? faqs.filter(
            f =>
                f.q.toLowerCase().includes(search.toLowerCase()) ||
                f.a.toLowerCase().includes(search.toLowerCase())
          )
        : faqs;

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
        <section className="py-12 md:py-16 overflow-hidden" style={{ background: "#f0f0f9" }}>
            <div className="container max-w-5xl mx-auto px-4">

                {/* Header */}
                <div ref={headerRef} className="text-center mb-8 space-y-2">
                    <p className="text-green-500 font-semibold uppercase tracking-widest text-xs">
                        Still have questions?
                    </p>
                    <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight">
                        <span className="text-gray-900">Your Questions, </span>
                        <span style={{ color: "#6366f1" }}>Answered</span>
                    </h2>
                    <p className="text-gray-500 text-sm max-w-md mx-auto">
                        We&apos;ve compiled answers to the most common questions we receive to help you get started.
                    </p>

                    {/* Search bar */}
                    <div className="relative max-w-lg mx-auto mt-5">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <input
                            type="text"
                            value={search}
                            onChange={e => setSearch(e.target.value)}
                            placeholder="Search questions..."
                            className="w-full pl-11 pr-4 py-3 rounded-xl bg-white border border-gray-200 text-sm text-gray-700 placeholder:text-gray-400 outline-none focus:ring-2 focus:ring-indigo-200 shadow-sm transition"
                        />
                    </div>
                </div>

                {/* Body: two columns */}
                <div className="flex flex-col lg:flex-row gap-8 items-start">

                    {/* Left: Stats card */}
                    <div ref={leftRef} className="lg:w-[280px] w-full flex-shrink-0">
                        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 space-y-5">
                            {stats.map((stat, i) => (
                                <div key={i} className="flex items-center gap-4">
                                    <div
                                        className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                                        style={{ background: stat.iconBg }}
                                    >
                                        {stat.icon}
                                    </div>
                                    <div>
                                        <p className="text-base font-extrabold leading-tight" style={{ color: stat.valueColor }}>
                                            {stat.value}
                                        </p>
                                        <p className="text-xs text-gray-500">{stat.label}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Right: FAQ Accordion */}
                    <div ref={rightRef} className="flex-1 w-full space-y-2.5">
                        {filteredFaqs.length > 0 ? (
                            filteredFaqs.map((item, idx) => (
                                <FaqItem
                                    key={idx}
                                    item={item}
                                    isOpen={openIdx === idx}
                                    onToggle={() => toggle(idx)}
                                />
                            ))
                        ) : (
                            <p className="text-center text-sm text-gray-400 py-8">No questions matched your search.</p>
                        )}
                    </div>
                </div>

                {/* Bottom CTA bar */}
                <div className="mt-10 rounded-2xl bg-white border border-gray-100 shadow-sm overflow-hidden">
                    <div className="grid grid-cols-1 md:grid-cols-4 divide-y md:divide-y-0 md:divide-x divide-gray-100">
                        {/* Left: headline */}
                        <div className="flex items-center gap-4 px-6 py-5">
                            <div className="w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0" style={{ background: "#6366f1" }}>
                                <Headphones className="w-6 h-6 text-white" />
                            </div>
                            <div>
                                <p className="font-bold text-sm text-gray-900">Still have questions?</p>
                                <p className="text-xs text-gray-500">We&apos;re here to help you 7 days a week.</p>
                            </div>
                        </div>

                        {/* Chat on WhatsApp */}
                        <a
                            href="https://wa.me/919999999999"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-3 px-6 py-5 hover:bg-gray-50 transition-colors group"
                        >
                            <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: "#dcfce7" }}>
                                <MessageCircle className="w-5 h-5 text-green-500" />
                            </div>
                            <div>
                                <p className="font-semibold text-sm text-gray-800 group-hover:text-indigo-600 transition-colors">Chat on WhatsApp</p>
                                <p className="text-xs text-gray-400">Get instant help</p>
                            </div>
                        </a>

                        {/* Book a Call */}
                        <a
                            href="tel:+919999999999"
                            className="flex items-center gap-3 px-6 py-5 hover:bg-gray-50 transition-colors group"
                        >
                            <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: "#d1fae5" }}>
                                <Phone className="w-5 h-5 text-emerald-500" />
                            </div>
                            <div>
                                <p className="font-semibold text-sm text-gray-800 group-hover:text-indigo-600 transition-colors">Book a Call</p>
                                <p className="text-xs text-gray-400">Talk to our experts</p>
                            </div>
                        </a>

                        {/* Email Us */}
                        <a
                            href="mailto:contact@eduwala.in"
                            className="flex items-center gap-3 px-6 py-5 hover:bg-gray-50 transition-colors group"
                        >
                            <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: "#ede9fe" }}>
                                <Mail className="w-5 h-5 text-indigo-500" />
                            </div>
                            <div>
                                <p className="font-semibold text-sm text-gray-800 group-hover:text-indigo-600 transition-colors">Email Us</p>
                                <p className="text-xs text-gray-400">contact@eduwala.in</p>
                            </div>
                        </a>
                    </div>
                </div>

            </div>
        </section>
    );
}