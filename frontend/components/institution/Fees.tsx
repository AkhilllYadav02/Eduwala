"use client";

import { IndianRupee } from "lucide-react";

interface Fee {
    program: string;
    amount: number;
    details: string;
}

interface FeesProps {
    fees: Fee[];
    id: string;
}

export function Fees({ fees, id }: FeesProps) {
    if (!fees || fees.length === 0) {
        return null;
    }

    return (
        <section id={id} className="space-y-4">
            <h2 className="details-text text-2xl font-black text-slate-900">Fees & Financials</h2>
            <div className="space-y-3">
                {fees.map((fee, index) => (
                    <div key={index} className="p-4 rounded-2xl border border-slate-100 bg-white">
                        <div className="flex justify-between items-center">
                            <p className="font-bold text-slate-800">{fee.program}</p>
                            <p className="font-black text-primary text-lg">₹{fee.amount.toLocaleString()}</p>
                        </div>
                        <p className="text-sm text-slate-500 mt-1">{fee.details}</p>
                    </div>
                ))}
            </div>
        </section>
    );
}