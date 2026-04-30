"use client";

import Image from "next/image";
import { useGsapSlideLeft, useGsapSlideRight, useGsapFadeUp } from "@/hooks/useGsapAnimation";
import { useRef, useState, useEffect } from "react";
import gsap from "gsap";
import { ChevronDown } from "lucide-react";
import publicService from "@/services/public.service";

const defaultFaqs = [
    {
        q: "How does the AI Mock Test help me improve faster?",
        a: "Our AI doesn't just test you; it becomes your personal tutor. It analyzes your answers in real-time to pinpoint your exact strengths and weaknesses, then creates adaptive questions to challenge you where you need it most. Stop wasting time on what you already know and focus on targeted, rapid improvement."
    },
    {
        q: "Is there a free trial to experience the platform?",
        a: "Absolutely! We offer a free AI-powered diagnostic test with no credit card required. Experience our unique, adaptive learning approach firsthand and see how we can help you achieve your goals."
    },
    {
        q: "Can I access courses on the go?",
        a: "Yes. All our courses are fully accessible on any device through your web browser. We are also developing a dedicated mobile app with offline download support to provide an even more flexible learning experience, which will be launching soon."
    },
    {
        q: "What kind of career support do you provide?",
        a: "Your career success is our ultimate goal. Beyond courses, we provide an AI-powered career chatbot to help you align your learning with your ambitions and make informed decisions for your future."
    },
    {
        q: "What payment methods do you accept?",
        a: "We accept all major payment methods, including Credit/Debit Cards, UPI, Net Banking, and popular digital wallets through our secure payment partner, Razorpay."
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
