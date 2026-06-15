"use client";

import { CheckCircle2 } from "lucide-react";

interface Benefit {
    title: string;
    description: string;
}

interface BenefitsProps {
    benefits: Benefit[];
    id: string;
}

export function Benefits({ benefits, id }: BenefitsProps) {
    if (!benefits || benefits.length === 0) {
        return null;
    }

    return (
        <section id={id} className="space-y-4">
            <h2 className="details-text text-2xl font-black text-slate-900">Why Choose Us?</h2>
            <div className="grid sm:grid-cols-2 gap-4">
                {benefits.map((benefit, index) => (
                    <div key={index} className="p-4 rounded-2xl border border-slate-100 bg-white">
                        <CheckCircle2 size={20} className="text-accent mb-2" />
                        <h3 className="font-bold text-slate-800">{benefit.title}</h3>
                        <p className="text-sm text-slate-500 mt-1">{benefit.description}</p>
                    </div>
                ))}
            </div>
        </section>
    );
}