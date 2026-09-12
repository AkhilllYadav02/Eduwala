"use client";

import { Award } from "lucide-react";
import Image from "next/image";
import { resolveImageUrl } from "@/utils/image";

interface Ranking {
    source: string;
    rank: string;
    year: string;
    imageUrl?: string;
    image?: string;
    logo?: string;
    badgeUrl?: string;
}

interface RankingsProps {
    rankings: Ranking[];
    accreditation?: string;
    id: string;
}

export function Rankings({ rankings, accreditation, id }: RankingsProps) {
    const hasRankings = Array.isArray(rankings) && rankings.length > 0;
    const hasAccreditation = !!accreditation;
    const getRankingImage = (ranking: Ranking) => ranking.imageUrl || ranking.image || ranking.logo || ranking.badgeUrl || "";



    return (
        <section id={id} className="space-y-4">
            <h2 className="details-text text-2xl font-black text-slate-900">Rankings & Accreditations</h2>
            
            {hasAccreditation && (
                <div className="p-5 rounded-2xl border border-slate-100 bg-slate-50/50 flex items-start gap-4">
                    <div className="p-3 bg-primary/10 rounded-2xl text-primary flex-shrink-0">
                        <Award size={24} />
                    </div>
                    <div>
                        <h4 className="font-black text-slate-800 text-lg">Accreditation</h4>
                        <p className="text-slate-600 font-semibold mt-1">{accreditation}</p>
                    </div>
                </div>
            )}

            {hasRankings && (
                <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-4">
                    {rankings.map((ranking, index) => {
                        const imageSrc = getRankingImage(ranking);
                        return (
                        <div key={index} className="flex items-center gap-3 p-4 rounded-2xl border border-slate-100 bg-white">
                            {imageSrc ? (
                                <div className="relative h-12 w-12 flex-shrink-0 rounded-xl overflow-hidden flex items-center justify-center bg-slate-50 border border-slate-100">
                                    <Image
                                        src={resolveImageUrl(imageSrc)}
                                        alt={ranking.source || "Accreditation / Ranking"}
                                        fill
                                        className="object-contain p-1"
                                    />
                                </div>
                            ) : (
                                <div className="p-2 bg-accent/10 rounded-full flex-shrink-0">
                                    <Award size={20} className="text-accent" />
                                </div>
                            )}
                            {ranking.source && (
                                <div>
                                    <p className="font-bold text-slate-800">{ranking.source}</p>
                                </div>
                            )}
                        </div>
                        );
                    })}
                </div>
            )}
            {!hasRankings && !hasAccreditation && (
                <div className="p-6 rounded-2xl border border-slate-100 bg-slate-50/50 text-center">
                    <p className="text-slate-400 font-bold text-sm">No rankings or accreditations added yet.</p>
                </div>
            )}
        </section>
    );
}
