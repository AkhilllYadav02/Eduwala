import Image from "next/image";
import { cn } from "@/lib/utils";

interface TestimonialCardProps {
    name: string;
    role: string;
    image: string;
    quote: string;
    outcome?: string;
    className?: string;
}

export function TestimonialCard({
    name,
    role,
    image,
    quote,
    outcome,
    className
}: TestimonialCardProps) {
    return (
        <div
            className={cn(
                "content-card p-6 md:p-8 hover:transform hover:scale-105 transition-all duration-300",
                "bg-white rounded-sm border-t-4 border-[var(--color-ed-blue-primary)]",
                className
            )}
        >
            <div className="flex items-center gap-4 mb-6">
                <div className="relative w-16 h-16 rounded-full overflow-hidden ring-4 ring-[var(--color-ed-blue-light)]">
                    <Image
                        src={image}
                        alt={name}
                        fill
                        className="object-cover"
                    />
                </div>
                <div>
                    <h4 className="font-black text-primary text-lg">{name}</h4>
                    <p className="text-sm text-muted-foreground font-medium">{role}</p>
                </div>
            </div>

            <p className="text-foreground mb-6 leading-relaxed font-medium text-balance">
                &ldquo;{quote}&rdquo;
            </p>

            {outcome && (
                <div className="inline-block px-4 py-2 rounded-sm bg-[var(--color-ed-green-light)] text-[var(--color-ed-green-growth)] text-xs font-black uppercase tracking-wider border border-[var(--color-ed-green-growth)]/20">
                    {outcome}
                </div>
            )}
        </div>
    );
}
