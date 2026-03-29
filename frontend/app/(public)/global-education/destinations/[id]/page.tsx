"use client";

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useParams } from 'next/navigation';
import { studyAbroadService } from '@/services/study-abroad';
import { ArrowLeft, MapPin, Building2, Globe2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import Image from 'next/image';
import ProgramList from '@/components/study-abroad/ProgramList';
import LeadForm from '@/components/study-abroad/LeadForm';

export default function DestinationDetailPage() {
    const params = useParams();
    const id = params?.id as string;

    const [destination, setDestination] = useState<any>(null);
    const [programs, setPrograms] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (id) {
            loadData();
        }
    }, [id]);

    const loadData = async () => {
        try {
            setLoading(true);
            const [destData, progData] = await Promise.all([
                studyAbroadService.getDestinationById(id),
                studyAbroadService.getProgramsByDestination(id)
            ]);
            setDestination(destData);
            setPrograms(progData || []);
        } catch (error) {
            console.error('Failed to load destination details:', error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-accent"></div>
            </div>
        );
    }

    if (!destination) {
        return (
            <div className="min-h-screen flex flex-col items-center justify-center">
                <h1 className="text-2xl font-bold mb-4">Destination Not Found</h1>
                <Button asChild>
                    <Link href="/global-education/destinations">Back to Destinations</Link>
                </Button>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-background text-foreground">
            {/* Header Image */}
            <div className="relative h-[40vh] md:h-[50vh] w-full overflow-hidden">
                <div className="absolute inset-0 bg-black/40 z-10" />
                {destination.image ? (
                    <Image
                        src={destination.image}
                        alt={destination.country}
                        fill
                        priority
                        sizes="100vw"
                        className="object-cover"
                    />
                ) : (
                    <div className="w-full h-full bg-slate-800" />
                )}
                <div className="absolute inset-0 z-20 flex items-center justify-center">
                    <div className="container px-4 text-center text-white">
                        <div className="inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold bg-[rgba(255,255,255,0.1)] border-[rgba(255,255,255,0.2)] backdrop-blur-md mb-4">
                            <MapPin className="w-3 h-3 mr-1 text-accent" />
                            Study in
                        </div>
                        <h1 className="text-4xl md:text-6xl font-heading font-black tracking-tight mb-4">
                            {destination.country}
                        </h1>
                        <p className="text-lg md:text-xl text-[rgba(255,255,255,0.9)] max-w-2xl mx-auto">
                            {destination.description}
                        </p>
                    </div>
                </div>
            </div>

            <div className="container px-4 md:px-6 py-12 -mt-16 relative z-30">
                <div className="grid lg:grid-cols-3 gap-8">
                    {/* Main Content: Programs List */}
                    <div className="lg:col-span-2 space-y-8">
                        <div className="bg-card p-6 rounded-xl shadow-lg border border-[rgba(70,53,177,0.1)]">
                            <div className="flex items-center justify-between mb-6">
                                <h2 className="text-2xl font-heading font-bold flex items-center gap-2">
                                    <Building2 className="h-6 w-6 text-accent" />
                                    Top Universities in {destination.country}
                                </h2>
                                <span className="text-muted-foreground text-sm">
                                    {programs.length} Programs Available
                                </span>
                            </div>
                            <ProgramList programs={programs} />
                        </div>

                        {/* Quick Stats or Info */}
                        <div className="grid sm:grid-cols-2 gap-4">
                            <div className="bg-[rgba(249,250,251,0.3)] p-6 rounded-xl border border-[rgba(70,53,177,0.05)]">
                                <h3 className="font-bold text-lg mb-2">Why Study in {destination.country}?</h3>
                                <p className="text-sm text-muted-foreground">
                                    {destination.country} offers world-class education, diverse culture, and excellent career opportunities for international students.
                                </p>
                            </div>
                            <div className="bg-[rgba(249,250,251,0.3)] p-6 rounded-xl border border-[rgba(70,53,177,0.05)]">
                                <h3 className="font-bold text-lg mb-2">Cost of Living</h3>
                                <p className="text-sm text-muted-foreground">
                                    Average living costs range from {destination.fees || '$10,000 - $20,000'} per year, depending on the city and lifestyle.
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Sidebar: Lead Form */}
                    <div className="lg:col-span-1">
                        <div className="sticky top-24">
                            <div className="bg-card p-6 rounded-xl shadow-xl border border-[rgba(0,208,132,0.2)]">
                                <h3 className="text-xl font-heading font-bold mb-2">
                                    Interested in {destination.country}?
                                </h3>
                                <p className="text-sm text-muted-foreground mb-6">
                                    Get a free profile evaluation and university shortlist from our experts.
                                </p>
                                <LeadForm prefillDestination={destination.country} />
                            </div>

                            <div className="mt-6 bg-[rgba(70,53,177,0.05)] p-6 rounded-xl border border-[rgba(70,53,177,0.1)]">
                                <h4 className="font-bold flex items-center gap-2 mb-3">
                                    <Globe2 className="h-4 w-4 text-primary" />
                                    Other Destinations
                                </h4>
                                <div className="space-y-2">
                                    <Button variant="link" className="h-auto p-0 text-muted-foreground hover:text-accent" asChild>
                                        <Link href="/global-education/destinations">View All Countries</Link>
                                    </Button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
