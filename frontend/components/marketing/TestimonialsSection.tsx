"use client";

import { useEffect, useMemo, useRef, useState, type TouchEvent } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ChevronLeft, ChevronRight, Sparkles, Star, Trophy } from "lucide-react";
import Image from "next/image";
import { useGsapSlideLeft, useGsapSlideRight, useGsapStagger } from "@/hooks/useGsapAnimation";
import { defaultTestimonials, type MarketingTestimonial } from "@/lib/marketing/testimonials";

export function TestimonialsSection() {
    const leftRef = useGsapSlideLeft();
    const rightRef = useGsapSlideRight();
    const serviceRef = useGsapStagger(0.15);

    const [testimonials, setTestimonials] = useState<MarketingTestimonial[]>(defaultTestimonials);
    const cardsPerView = 2;
    const totalPages = Math.max(1, Math.ceil(testimonials.length / cardsPerView));

    const [activePage, setActivePage] = useState(0);
    const [isPaused, setIsPaused] = useState(false);
    const touchStart = useRef<{ x: number; y: number } | null>(null);
    const currentPage = Math.min(activePage, totalPages - 1);

    const visibleTestimonials = useMemo(() => {
        const start = currentPage * cardsPerView;
        return testimonials.slice(start, start + cardsPerView);
    }, [currentPage, testimonials]);

    const goToPage = (page: number) => {
        const nextPage = (page + totalPages) % totalPages;
        setActivePage(nextPage);
    };

    const goToPrevious = () => goToPage(currentPage - 1);
    const goToNext = () => goToPage(currentPage + 1);

    useEffect(() => {
        const controller = new AbortController();

        const loadTestimonials = async () => {
            try {
                const response = await fetch("/api/marketing/testimonials", {
                    signal: controller.signal,
                    cache: "no-store"
                });

                if (!response.ok) {
                    return;
                }

                const payload: unknown = await response.json();
                const fromApi =
                    payload &&
                        typeof payload === "object" &&
                        Array.isArray((payload as { testimonials?: unknown[] }).testimonials)
                        ? (payload as { testimonials: MarketingTestimonial[] }).testimonials
                        : [];

                if (fromApi.length > 0) {
                    setTestimonials(fromApi);
                }
            } catch {
                // Keep local defaults when API is unavailable.
            }
        };

        void loadTestimonials();

        return () => controller.abort("Component unmounted");
    }, []);

    useEffect(() => {
        if (isPaused || totalPages <= 1) {
            return;
        }

        const timer = window.setInterval(() => {
            setActivePage((previous) => (previous + 1) % totalPages);
        }, 5000);

        return () => window.clearInterval(timer);
    }, [isPaused, totalPages]);

    const handleTouchStart = (event: TouchEvent<HTMLDivElement>) => {
        const touch = event.touches[0];
        touchStart.current = { x: touch.clientX, y: touch.clientY };
    };

    const handleTouchEnd = (event: TouchEvent<HTMLDivElement>) => {
        if (!touchStart.current) {
            return;
        }

        const touch = event.changedTouches[0];
        const deltaX = touch.clientX - touchStart.current.x;
        const deltaY = touch.clientY - touchStart.current.y;
        touchStart.current = null;

        if (Math.abs(deltaX) < 40 || Math.abs(deltaX) <= Math.abs(deltaY)) {
            return;
        }

        if (deltaX < 0) {
            goToNext();
            return;
        }

        goToPrevious();
    };

    return (
        <section className="py-10 md:py-12 bg-background overflow-hidden">
            <div className="container">
                <div className="grid md:grid-cols-2 gap-6 items-center mb-8">
                    <div ref={leftRef} className="space-y-4">
                        <div>
                            <p className="text-accent font-medium mb-1 uppercase tracking-wider text-xs">Testimonials</p>
                            <h2 className="text-xl md:text-2xl font-bold text-primary tracking-tight">Join Thousands of Successful Students</h2>
                        </div>

                        <p className="text-muted-foreground text-xs max-w-sm">
                            See how EduWala is helping students gain clarity and confidence and achieve their career goals with the right guidance.
                        </p>

                        <div
                            className="space-y-3"
                            onMouseEnter={() => setIsPaused(true)}
                            onMouseLeave={() => setIsPaused(false)}
                            onFocusCapture={() => setIsPaused(true)}
                            onBlurCapture={() => setIsPaused(false)}
                            onTouchStart={handleTouchStart}
                            onTouchEnd={handleTouchEnd}
                        >
                            <div className="flex items-center justify-between">
                                <p className="text-[10px] uppercase tracking-wider text-muted-foreground">
                                    {currentPage + 1} / {totalPages}
                                </p>

                                <div className="flex items-center gap-1.5">
                                    <Button
                                        variant="outline"
                                        size="icon"
                                        className="h-7 w-7 rounded-sm"
                                        onClick={goToPrevious}
                                        aria-label="Show previous testimonials"
                                    >
                                        <ChevronLeft className="h-3.5 w-3.5" />
                                    </Button>
                                    <Button
                                        variant="outline"
                                        size="icon"
                                        className="h-7 w-7 rounded-sm"
                                        onClick={goToNext}
                                        aria-label="Show next testimonials"
                                    >
                                        <ChevronRight className="h-3.5 w-3.5" />
                                    </Button>
                                </div>
                            </div>

                            <div className="grid sm:grid-cols-2 gap-3" aria-live="polite">
                                {visibleTestimonials.map((item, idx) => (
                                    <Card key={`${item.name}-${currentPage}-${idx}`} className="border border-gray-100 shadow-sm hover:shadow-md transition-shadow rounded-sm overflow-hidden group">
                                        <CardContent className="p-4 flex flex-col items-start gap-3">
                                            <div className="flex text-yellow-500 gap-0.5">
                                                {[...Array(5)].map((_, i) => (
                                                    <Star key={i} className={`h-2.5 w-2.5 ${i < item.rating ? "fill-current" : "text-gray-300"}`} />
                                                ))}
                                            </div>
                                            <p className="text-xs text-gray-600 italic leading-relaxed">
                                                &ldquo;{item.text}&rdquo;
                                            </p>
                                            <div className="flex items-center gap-2 pt-1">
                                                <div className="h-8 w-8 rounded-full bg-gray-200 flex-shrink-0 overflow-hidden relative border-2 border-white shadow-sm">
                                                    <Image
                                                        src={item.image}
                                                        alt={item.name}
                                                        width={32}
                                                        height={32}
                                                        className="rounded-full"
                                                    />
                                                </div>
                                                <div>
                                                    <h4 className="font-bold text-primary text-xs leading-none mb-0.5">{item.name}</h4>
                                                    <p className="text-[9px] text-muted-foreground uppercase tracking-wider">{item.role}</p>
                                                </div>
                                            </div>
                                        </CardContent>
                                    </Card>
                                ))}
                            </div>

                            <div className="flex items-center gap-1.5">
                                {Array.from({ length: totalPages }).map((_, pageIdx) => (
                                    <button
                                        key={pageIdx}
                                        type="button"
                                        onClick={() => goToPage(pageIdx)}
                                        className={`h-1.5 rounded-full transition-all ${pageIdx === currentPage ? "w-6 bg-primary" : "w-3 bg-muted-foreground/40 hover:bg-muted-foreground/60"}`}
                                        aria-label={`Go to testimonial group ${pageIdx + 1}`}
                                        aria-current={pageIdx === currentPage ? "true" : undefined}
                                    />
                                ))}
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
                                <span className="text-[10px] font-bold uppercase tracking-wider">Service of Innovation</span>
                            </div>
                            <h3 className="text-lg md:text-xl font-bold text-primary leading-tight">Unlocking potential through innovative learning</h3>
                            <Button size="sm" className="rounded-sm px-6 bg-yellow-500 hover:bg-yellow-600 text-white border-none shadow-lg shadow-yellow-500/20 text-xs font-bold">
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
                                <span className="text-[10px] font-bold uppercase tracking-wider">Service of Excellence</span>
                            </div>
                            <h3 className="text-lg md:text-xl font-bold text-primary leading-tight">Excellence in every course and community support</h3>
                            <Button size="sm" className="rounded-sm px-6 bg-purple-600 hover:bg-purple-700 text-white border-none shadow-lg shadow-purple-500/20 text-xs font-bold">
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
