"use client";

import { CheckCircle } from "lucide-react";

interface AdmissionStep {
    title: string;
    description: string;
}

interface AdmissionProcessProps {
    steps: AdmissionStep[];
    id: string;
}

export function AdmissionProcess({ steps, id }: AdmissionProcessProps) {
    if (!steps || steps.length === 0) {
        return null;
    }

    return (
        <section id={id} className="space-y-6">
            <h2 className="details-text text-2xl font-black text-slate-900">Admission Process</h2>
            <div className="relative border-l-2 border-slate-100 ml-4 pl-6 space-y-8">
                {steps.map((step, index) => (
                    <div key={index} className="relative">
                        {/* Dot */}
                        <div className="absolute -left-[33px] top-1 h-4 w-4 rounded-full bg-primary border-4 border-white shadow-sm" />
                        <h3 className="font-bold text-slate-800 text-lg leading-none">{step.title}</h3>
                        <p className="text-sm text-slate-500 mt-2 leading-relaxed">{step.description}</p>
                    </div>
                ))}
            </div>
        </section>
    );
}