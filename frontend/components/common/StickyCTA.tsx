import { cn } from "@/lib/utils";
import { ReactNode, useEffect, useState } from "react";

interface StickyCTAProps {
    children: ReactNode;
    className?: string;
    scrollThreshold?: number;
}

export function StickyCTA({
    children,
    className,
    scrollThreshold = 300
}: StickyCTAProps) {
    const [visible, setVisible] = useState(false);

    useEffect(() => {
        const handleScroll = () => {
            const shouldShow = window.scrollY > scrollThreshold;
            setVisible(shouldShow);
        };

        window.addEventListener("scroll", handleScroll);
        return () => window.removeEventListener("scroll", handleScroll);
    }, [scrollThreshold]);

    return (
        <div
            className={cn(
                "fixed bottom-0 left-0 right-0 z-50",
                "bg-white border-t border-gray-100 shadow-2xl",
                "transform transition-transform duration-300",
                visible ? "translate-y-0" : "translate-y-full",
                className
            )}
        >
            <div className="container py-4 px-4 md:px-6">
                {children}
            </div>
        </div>
    );
}
