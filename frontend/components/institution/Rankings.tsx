"use client";

import { Award } from "lucide-react";
import Image from "next/image";

interface Ranking {
    source: string;
    rank: string;
    year: string;
    imageUrl?: string;
}

interface RankingsProps {
    rankings: Ranking[];
    id: string;
}

export function Rankings({ rankings, id }: RankingsProps) {
    if (!rankings || rankings.length === 0) {
        return null;
    }

    return (
        <section id={id} className="space-y-4">
            <h2 className="details-text text-2xl font-black text-slate-900">Rankings & Accreditations</h2>
            <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-4">
                {rankings.map((ranking, index) => (
                    <div key={index} className="flex items-center gap-3 p-4 rounded-2xl border border-slate-100 bg-white">
                        {ranking.imageUrl ? (
                            <div className="relative h-12 w-12 flex-shrink-0 rounded-xl overflow-hidden flex items-center justify-center bg-slate-50 border border-slate-100">
                                <Image
                                    src={ranking.imageUrl}
                                    alt={ranking.source}
                                    fill
                                    className="object-contain p-1"
                                />
                            </div>
                        ) : (
                            <div className="p-2 bg-accent/10 rounded-full flex-shrink-0">
                                <Award size={20} className="text-accent" />
                            </div>
                        )}
                        <div>
                            <p className="font-bold text-slate-800">{ranking.source}</p>
                            <p className="text-sm text-slate-500">Rank: {ranking.rank} ({ranking.year})</p>
                        </div>
                    </div>
                ))}
            </div>
        </section>
    );
}