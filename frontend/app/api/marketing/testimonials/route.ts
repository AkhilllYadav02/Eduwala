import { NextResponse } from "next/server";
import { defaultTestimonials, type MarketingTestimonial } from "@/lib/marketing/testimonials";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

interface BackendTestimonial {
    id: string;
    quote: string;
    rating: number;
    user?: {
        name?: string | null;
        currentClass?: string | null;
    } | null;
}

export async function GET() {
    try {
        const response = await fetch(`${API_URL}/testimonials/public`, {
            next: { revalidate: 300 }
        });

        if (!response.ok) {
            return NextResponse.json({ testimonials: defaultTestimonials, source: "local-fallback" });
        }

        const payload: BackendTestimonial[] = await response.json();
        const fallbackImages = ["/user-1.jpg", "/user-2.jpg", "/user-3.jpg"];
        const testimonials: MarketingTestimonial[] = Array.isArray(payload)
            ? payload.map((item, index) => ({
                name: item.user?.name?.trim() || "EduWala Student",
                role: item.user?.currentClass?.trim() || "Student",
                text: item.quote,
                rating: item.rating,
                image: fallbackImages[index % fallbackImages.length]
            }))
            : [];

        if (testimonials.length === 0) {
            return NextResponse.json({ testimonials: defaultTestimonials, source: "local-fallback" });
        }

        return NextResponse.json({ testimonials, source: "backend-approved" });
    } catch {
        return NextResponse.json({ testimonials: defaultTestimonials, source: "local-fallback" });
    }
}
