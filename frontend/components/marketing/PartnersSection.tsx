"use client";

import Image from "next/image";
import { useGsapFadeUp } from "@/hooks/useGsapAnimation";
import { useState, useEffect } from "react";
import publicService from "@/services/public.service";
import { resolveImageUrl } from "@/utils/image";

const defaultPartners = [
    { name: "Google Cloud", logo: "/partners/google-cloud.svg", color: "#4285F4" },
    { name: "Microsoft", logo: "/partners/microsoft.svg", color: "#00A4EF" },
    { name: "Amazon", logo: "/partners/amazon.svg", color: "#FF9900" },
    { name: "Meta", logo: "/partners/meta.svg", color: "#0668E1" },
    { name: "Adobe", logo: "/partners/adobe.svg", color: "#FF0000" },
    { name: "Salesforce", logo: "/partners/salesforce.svg", color: "#00A1E0" },
    { name: "Intel", logo: "/partners/intel.svg", color: "#0071C5" },
    { name: "IBM", logo: "/partners/ibm.svg", color: "#052D84" },
];

export function PartnersSection({ initialPartners }: { initialPartners?: any[] }) {
    const [partners, setPartners] = useState(initialPartners || defaultPartners);

    // Ensure we only use valid partners with strings for logo and name
    const validPartners = partners.filter(p => p && typeof p.logo === 'string' && p.logo.trim() !== '');

    // Fallback to default if no valid partners from CMS
    const activePartners = validPartners.length > 0 ? validPartners : defaultPartners;

    // Repeat for marquee effect
    const allPartners = [...activePartners, ...activePartners, ...activePartners, ...activePartners];
    const headerRef = useGsapFadeUp();

    useEffect(() => {
        if (initialPartners && initialPartners.length > 0) return;
        const fetchPartners = async () => {
            try {
                const data = await publicService.getLandingSettings();
                if (data.LANDING_PARTNERS && Array.isArray(data.LANDING_PARTNERS) && data.LANDING_PARTNERS.length > 0) {
                    setPartners(data.LANDING_PARTNERS);
                }
            } catch (error) {
                console.error("Partners: Failed to fetch", error);
            }
        };
        fetchPartners();
    }, []);

    return (
        <section className="py-6 bg-muted/30 border-y border-border overflow-hidden">
            <div ref={headerRef} className="container mb-4">
                <div className="flex flex-col items-center text-center space-y-2">
                    <h2 className="text-lg md:text-xl font-bold text-foreground">Your Gateway to Top Tech Companies</h2>
                    <div className="h-1 w-10 bg-accent rounded-sm" />
                    <p className="text-muted-foreground text-xs max-w-md">
                        Step into a future-ready career with EduWala, where industry-aligned courses bridge the gap between learning and real-world tech opportunities. Build in-demand skills for top companies like Google, Microsoft, and Amazon with career-focused, globally relevant training. Start learning. Get skilled. Get hired.
                    </p>
                </div>
            </div>

            <div className="relative flex overflow-hidden group">
                {/* Gradient Mask */}
                <div className="absolute inset-y-0 left-0 w-20 md:w-32 z-10 bg-gradient-to-r from-background to-transparent pointer-events-none" />
                <div className="absolute inset-y-0 right-0 w-20 md:w-32 z-10 bg-gradient-to-l from-background to-transparent pointer-events-none" />

                <div className="animate-marquee flex items-center gap-12 md:gap-20 py-4">
                    {allPartners.map((partner, index) => (
                        <div
                            key={`${partner.name}-${index}`}
                            className="flex items-center justify-center transition-all duration-300 transform hover:scale-110"
                            style={{ color: (partner as any).color || "currentColor" }}
                        >
                            {partner.logo && typeof partner.logo === 'string' && (
                                <Image
                                    src={resolveImageUrl(partner.logo)}
                                    alt={partner.name || "Partner"}
                                    width={140}
                                    height={48}
                                    className="object-contain filter brightness-100 contrast-125"
                                    unoptimized={partner.logo.endsWith('.svg')}
                                />
                            )}
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}
