"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { CheckCircle2, ShieldCheck } from "lucide-react";
import { cn } from "@/lib/utils";

interface EnrollmentCardProps {
    price: string;
    originalPrice?: string;
    discount?: string;
    features?: string[];
    className?: string;
}

export function StickyEnrollmentCard({
    price,
    originalPrice = "₹9,999",
    discount = "50% OFF",
    features = [
        "Full Lifetime Access",
        "Certificate of Completion",
        "Access on Mobile and TV",
        "Assignments & Quizzes",
        "Premium Support"
    ],
    className
}: EnrollmentCardProps) {
    const [isSticky, setIsSticky] = useState(false);

    useEffect(() => {
        const handleScroll = () => {
            const offset = window.scrollY;
            setIsSticky(offset > 400);
        };
        window.addEventListener("scroll", handleScroll);
        return () => window.removeEventListener("scroll", handleScroll);
    }, []);

    return (
        <div className={cn(
            "w-full transition-all duration-300",
            className
        )}>
            <div className={cn(
                "bg-white rounded-sm border border-gray-100 shadow-xl overflow-hidden p-6",
                isSticky ? "lg:fixed lg:top-24 lg:w-[380px] z-30 slide-in-bottom-4" : "relative"
            )}>
                {/* Video Preview Placeholder */}
                <div className="relative aspect-video rounded-sm bg-slate-900 mb-6 group cursor-pointer overflow-hidden">
                    <div className="absolute inset-0 flex items-center justify-center">
                        <div className="w-16 h-16 rounded-full bg-white/20 backdrop-blur flex items-center justify-center group-hover:scale-110 transition-transform">
                            <div className="w-0 h-0 border-t-[10px] border-t-transparent border-l-[18px] border-l-white border-b-[10px] border-b-transparent ml-1" />
                        </div>
                    </div>
                    <div className="absolute bottom-4 left-4 bg-black/60 backdrop-blur px-3 py-1 rounded-lg text-xs font-bold text-white">
                        Preview Course
                    </div>
                </div>

                <div className="space-y-6">
                    <div className="flex items-center gap-3">
                        <span className="text-4xl font-black text-primary">{price}</span>
                        <div className="flex flex-col">
                            <span className="text-sm line-through text-gray-400 font-bold">{originalPrice}</span>
                            <span className="text-xs font-bold text-[var(--color-ed-green-growth)]">{discount}</span>
                        </div>
                    </div>

                    <Button className="w-full h-14 rounded-sm bg-[var(--color-ed-accent-vibrant)] hover:bg-[var(--color-ed-accent-hover)] text-white font-black text-lg shadow-lg shadow-[var(--color-ed-accent-vibrant)]/20 hover:scale-[1.02] active:scale-[0.98] transition-all">
                        Enroll Now
                    </Button>

                    <p className="text-center text-xs text-gray-400 font-bold">30-Day Money-Back Guarantee</p>

                    <div className="space-y-4 pt-4 border-t border-gray-50">
                        <h4 className="font-bold text-primary">This course includes:</h4>
                        <ul className="space-y-3">
                            {features.map((feature, i) => (
                                <li key={i} className="flex items-start gap-3 text-sm font-medium text-gray-600">
                                    <CheckCircle2 className="h-5 w-5 text-[var(--color-ed-green-growth)] shrink-0" />
                                    {feature}
                                </li>
                            ))}
                        </ul>
                    </div>

                    <div className="flex items-center justify-center gap-2 pt-2 text-xs font-bold text-gray-400">
                        <ShieldCheck className="h-4 w-4" /> Secure Payment
                    </div>
                </div>
            </div>
        </div>
    );
}