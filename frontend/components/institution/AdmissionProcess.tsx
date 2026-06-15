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
            <div className="relative pl-6">
                <div className="absolute left-6 top-2 bottom-2 w-0.5 bg-slate-200" />
                {steps.map((step, index) => (
                    <div key={index} className="relative pl-8 py-4">
                        <div className="absolute left-[-8px] top-1/2 -translate-y-1/2 h-4 w-4 rounded-full bg-primary border-4 border-white" />
                        <h3 className="font-bold text-slate-800">{step.title}</h3>
                        <p className="text-sm text-slate-500 mt-1">{step.description}</p>
                    </div>
                ))}
            </div>
        </section>
    );
}