"use client";

import React from 'react';
import { motion } from 'framer-motion';
import { MapPin, ArrowRight } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';

interface DestinationCardProps {
    destination: {
        id: string;
        country: string;
        image?: string;
        description?: string;
        universities?: number;
        fees?: string;
    };
    index?: number;
}

export default function DestinationCard({ destination, index = 0 }: DestinationCardProps) {
    return (
        <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: index * 0.1 }}
            className="group relative overflow-hidden rounded-2xl shadow-md cursor-pointer aspect-[4/3] border border-accent/10 hover:border-accent/30 transition-colors bg-card"
        >
            <Link href={`/global-education/destinations/${destination.id}`} className="block w-full h-full">
                <div className="absolute inset-0 bg-slate-900/20 group-hover:bg-slate-900/10 transition-colors z-10" />
                <div className="w-full h-full relative">
                    {destination.image ? (
                        <Image
                            src={destination.image}
                            alt={destination.country}
                            fill
                            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                            className="object-cover transition-transform duration-700 group-hover:scale-110"
                        />
                    ) : (
                        <div className="w-full h-full bg-slate-200 flex items-center justify-center text-slate-400">
                            No Image Available
                        </div>
                    )}
                </div>

                <div className="absolute bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-black/90 via-black/50 to-transparent z-20 text-white translate-y-2 group-hover:translate-y-0 transition-transform">
                    <div className="flex items-center justify-between mb-1">
                        <div className="flex items-center gap-2">
                            <MapPin className="h-4 w-4 text-accent" />
                            <h3 className="text-2xl font-heading font-bold text-balance">{destination.country}</h3>
                        </div>
                        <ArrowRight className="h-5 w-5 text-accent opacity-0 group-hover:opacity-100 transition-opacity transform translate-x-[-10px] group-hover:translate-x-0 duration-300" />
                    </div>

                    {destination.description && (
                        <p className="text-sm opacity-0 group-hover:opacity-100 transition-opacity duration-300 delay-100 line-clamp-2 mb-2">
                            {destination.description}
                        </p>
                    )}
                    <div className="flex items-center gap-4 text-xs opacity-0 group-hover:opacity-100 transition-opacity duration-300 delay-200 text-white/80">
                        {destination.universities && (
                            <span>{destination.universities} Universities</span>
                        )}
                        {destination.fees && (
                            <span>Avg Fees: {destination.fees}</span>
                        )}
                    </div>
                </div>
            </Link>
        </motion.div>
    );
}
