"use client";

import Image from "next/image";
import { useGsapFadeUp } from "@/hooks/useGsapAnimation";
import { useState, useEffect } from "react";
import publicService from "@/services/public.service";
import { resolveImageUrl } from "@/utils/image";

const defaultPartners = [
    { name: "Google Cloud", logo: "/partners/google-cloud.svg" },
    { name: "Microsoft", logo: "/partners/microsoft.svg" },
    { name: "Amazon", logo: "/partners/amazon.svg" },
    { name: "Meta", logo: "/partners/meta.svg" },
    { name: "Adobe", logo: "/partners/adobe.svg" },
    { name: "Salesforce", logo: "/partners/salesforce.svg" },
    { name: "Intel", logo: "/partners/intel.svg" },
    { name: "IBM", logo: "/partners/ibm.svg" },
];

export function PartnersSection() {
    const [partners, setPartners] = useState(defaultPartners);

    // Ensure we only use valid partners with strings for logo and name
    const validPartners = partners.filter(p => p && typeof p.logo === 'string' && p.logo.trim() !== '');

    // Fallback to default if no valid partners from CMS
    const activePartners = validPartners.length > 0 ? validPartners : defaultPartners;

    // Repeat for marquee effect
    const allPartners = [...activePartners, ...activePartners, ...activePartners, ...activePartners];
    const headerRef = useGsapFadeUp();

    useEffect(() => {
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
                        We've partnered with industry leaders to ensure our curriculum meets the demands of the world's most innovative companies.
                    </p>
                </div>
            </div>

            <div className="relative flex overflow-hidden group">
                {/* Gradient Mask */}
                <div className="absolute inset-y-0 left-0 w-20 md:w-32 z-10 bg-gradient-to-r from-background to-transparent pointer-events-none" />
                <div className="absolute inset-y-0 right-0 w-20 md:w-32 z-10 bg-gradient-to-l from-background to-transparent pointer-events-none" />

                <div className="animate-marquee flex items-center gap-8 md:gap-16 py-2">
                    {allPartners.map((partner, index) => (
                        <div
                            key={`${partner.name}-${index}`}
                            className="flex items-center justify-center grayscale opacity-50 hover:grayscale-0 hover:opacity-100 transition-all duration-300 transform hover:scale-110"
                        >
                            {partner.logo && typeof partner.logo === 'string' && (
                                <Image
                                    src={resolveImageUrl(partner.logo)}
                                    alt={partner.name || "Partner"}
                                    width={100}
                                    height={30}
                                    className="object-contain"
                                    unoptimized={partner.logo.endsWith('.svg') || partner.logo.startsWith('/uploads/')}
                                />
                            )}
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}