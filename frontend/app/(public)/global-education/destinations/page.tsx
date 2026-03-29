"use client";

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Globe2 } from 'lucide-react';
import { studyAbroadService } from '@/services/study-abroad';
import DestinationCard from '@/components/study-abroad/DestinationCard';

export default function DestinationsPage() {
    const [destinations, setDestinations] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadDestinations();
    }, []);

    const loadDestinations = async () => {
        try {
            const data = await studyAbroadService.getDestinations();
            setDestinations(data || []);
        } catch (error) {
            console.error('Failed to load destinations:', error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-background text-foreground">
            <section className="relative py-20 bg-[rgba(249,250,251,0.2)] border-b border-[rgba(70,53,177,0.1)]">
                <div className="container px-4 md:px-6">
                    <div className="text-center max-w-3xl mx-auto">
                        <div className="inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 border-[rgba(0,208,132,0.2)] bg-[rgba(0,208,132,0.1)] text-accent mb-6">
                            <Globe2 className="w-4 h-4 mr-1" />
                            Explore the World
                        </div>
                        <h1 className="text-4xl md:text-5xl font-heading font-black tracking-tight mb-6">
                            Study Abroad Destinations
                        </h1>
                        <p className="text-lg text-muted-foreground leading-relaxed">
                            Discover the perfect country for your higher education journey. We guide you to top universities across the globe.
                        </p>
                    </div>
                </div>
            </section>

            <section className="py-20">
                <div className="container px-4 md:px-6">
                    {loading ? (
                        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {[1, 2, 3, 4, 5, 6].map((i) => (
                                <div key={i} className="aspect-[4/3] rounded-2xl bg-muted animate-pulse"></div>
                            ))}
                        </div>
                    ) : destinations.length === 0 ? (
                        <div className="text-center py-20">
                            <p className="text-muted-foreground">No destinations found at the moment.</p>
                        </div>
                    ) : (
                        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {destinations.map((dest, index) => (
                                <DestinationCard key={dest.id} destination={dest} index={index} />
                            ))}
                        </div>
                    )}
                </div>
            </section>
        </div>
    );
}
