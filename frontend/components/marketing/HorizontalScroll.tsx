import { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface HorizontalScrollProps {
    title: string;
    subtitle?: string;
    children: ReactNode;
    onViewAll?: () => void;
    className?: string;
}

export function HorizontalScroll({
    title,
    subtitle,
    children,
    onViewAll,
    className
}: HorizontalScrollProps) {
    return (
        <section className={cn("py-12 md:py-16", className)}>
            <div className="container px-4 md:px-6">
                <div className="flex items-center justify-between mb-8">
                    <div>
                        <h2 className="text-3xl md:text-4xl font-black text-primary tracking-tight mb-2">
                            {title}
                        </h2>
                        {subtitle && (
                            <p className="text-muted-foreground font-medium">
                                {subtitle}
                            </p>
                        )}
                    </div>
                    {onViewAll && (
                        <Button
                            variant="ghost"
                            className="text-[var(--color-ed-blue-primary)] hover:text-[var(--color-ed-blue-hover)] font-normal gap-2"
                            onClick={onViewAll}
                        >
                            View All <ArrowRight className="h-4 w-4" />
                        </Button>
                    )}
                </div>

                <div className="flex gap-6 overflow-x-auto no-scrollbar pb-4 -mx-4 px-4 md:mx-0 md:px-0">
                    {children}
                </div>
            </div>
        </section>
    );
}
