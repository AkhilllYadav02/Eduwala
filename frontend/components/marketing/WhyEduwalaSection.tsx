"use client";

import { useGsapFadeUp, useGsapStagger } from "@/hooks/useGsapAnimation";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import {
  IndianRupee,
  Users,
  XCircle,
  GraduationCap,
  RefreshCw,
  CheckCircle2,
  Check,
  X
} from "lucide-react";

const features = [
  {
    title: "Low-risk first step",
    desc: "You're not asked to trust us with a lakh of rupees on day one — ₹149 buys real, honest clarity first.",
    icon: IndianRupee,
  },
  {
    title: "Real counsellors, not a quiz",
    desc: "38 expert counsellors, 3,00,000+ sessions of combined experience — not an auto-generated match score.",
    icon: Users,
  },
  {
    title: "We'll tell you \"don't do this\"",
    desc: "If a path doesn't fit, we say so — even if it means you don't move to the next paid step with us.",
    icon: XCircle,
  },
  {
    title: "Scholarship help",
    desc: "When it genuinely applies, we help you access it. We don't dangle it to close a decision faster.",
    icon: GraduationCap,
  },
  {
    title: "Support doesn't stop",
    desc: "Post-enrollment support is part of the process, not an upsell you find out about later.",
    icon: RefreshCw,
  },
  {
    title: "Not a university ourselves",
    desc: "We're the support system that gets you to the right one — with no incentive to push you to a wrong fit.",
    icon: CheckCircle2,
  },
];

const comparisonData = [
  {
    label: "Who actually pays them",
    eduwala: "You do, upfront",
    typical: "Universities, per lead",
  },
  {
    label: "Will they say \"don't do this\"",
    eduwala: "Yes, if it's true",
    typical: "Rarely — it costs them a lead",
  },
  {
    label: "Support after you enrol",
    eduwala: "Continues",
    typical: "Usually ends",
  },
  {
    label: "Promises made upfront",
    eduwala: "Only what's real",
    typical: "\"Guaranteed placement,\" etc.",
  },
];

export function WhyEduwalaSection() {
  const headerRef = useGsapFadeUp();
  const bentoRef = useGsapStagger(0.1);

  return (
    <section className="py-16 relative overflow-hidden bg-gray-50/50">
      <div className="container mx-auto px-4 max-w-6xl">
        {/* Header */}
        <div ref={headerRef} className="text-center mb-12">
          <div className="inline-flex items-center justify-center gap-2 px-3 py-1 rounded-full bg-indigo-50 border border-indigo-200 text-indigo-700 text-[10px] font-normal uppercase tracking-widest mb-4">
            <span className="text-sm">✨</span>
            THE EDUWALA DIFFERENCE
          </div>
          <h2 className="text-3xl md:text-4xl font-normal text-gray-900 tracking-tight mb-4">
            Why EduWala Exists
          </h2>
          <p className="text-sm md:text-base text-gray-600 max-w-2xl mx-auto leading-relaxed">
            Most people decide their Masters in a WhatsApp forward or a 5-minute
            YouTube video. <strong className="font-semibold text-gray-900">We thought that deserved better.</strong>
          </p>
        </div>

        {/* Layout Grid */}
        <div ref={bentoRef} className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Box 1: Core Value / CTA */}
          <div className="lg:col-span-1 rounded-xl p-8 text-white relative overflow-hidden flex flex-col justify-between shadow-2xl" style={{ background: 'linear-gradient(135deg, #172554 0%, #1e3a8a 50%, #312e81 100%)' }}>
            <div className="absolute -top-24 -right-24 w-64 h-64 bg-indigo-600/30 rounded-full blur-3xl pointer-events-none" />
            
            <div className="relative z-10 mb-8">
              <div className="inline-flex items-center justify-center bg-emerald-500 text-white font-black text-xl px-4 py-1.5 rounded-xl mb-6 shadow-lg shadow-emerald-500/20">
                ₹149
              </div>
              <h3 className="text-2xl font-normal mb-4 leading-tight">
                Career Clarity Program
              </h3>
              <p className="text-indigo-100 text-sm leading-relaxed mb-4">
                50 focused minutes that tell you, honestly, whether the path you're drawn to actually fits you. Not a sales pitch. Not a quiz.
              </p>
              <p className="text-indigo-200 text-xs leading-relaxed">
                When you're ready to go further, our guided counselling is matched to your goals, not whoever pays us the most.
              </p>
            </div>

            <Link href="/courses" className="relative z-10 w-full">
              <Button className="w-full bg-emerald-500 hover:bg-emerald-600 text-white font-normal py-6 rounded-xl shadow-lg shadow-emerald-500/20 transition-transform hover:scale-[1.02]">
                Start Your Clarity Program
              </Button>
            </Link>
          </div>

          {/* Box 2: The 6 Pillars */}
          <div className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {features.map((feat, idx) => (
              <div key={idx} className="bg-white border border-gray-200 rounded-xl p-5 flex gap-4 shadow-sm hover:shadow-md transition-all hover:border-indigo-200 group">
                <div className="shrink-0 w-12 h-12 rounded-xl flex items-center justify-center bg-indigo-50 text-indigo-600 group-hover:bg-indigo-600 group-hover:text-white transition-colors">
                  <feat.icon className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="font-normal text-gray-900 text-sm mb-1.5">{feat.title}</h4>
                  <p className="text-xs text-gray-600 leading-relaxed">{feat.desc}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Box 3: Comparison Simple Table */}
          <div className="lg:col-span-3 rounded-xl p-6 md:p-10 shadow-2xl mt-4 relative overflow-hidden" style={{ background: 'linear-gradient(135deg, #172554 0%, #1e3a8a 50%, #312e81 100%)' }}>
            <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full blur-[80px] pointer-events-none" />
            <div className="relative z-10 text-center mb-8">
              <h3 className="text-2xl md:text-3xl font-normal text-white mb-2">
                The Honest Difference
              </h3>
              <p className="text-sm text-indigo-100 max-w-2xl mx-auto">
                Most "career counselling" is a paid ad for whichever university calls back first. We built EduWala the other way.
              </p>
            </div>
            
            <div className="relative z-10 pb-4">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr>
                    <th className="p-4 md:p-5 border-b border-indigo-400/30 text-white/80 font-normal uppercase tracking-wider text-xs bg-indigo-950/40 rounded-tl-xl w-1/3">
                      What matters
                    </th>
                    <th className="p-4 md:p-5 border-b border-indigo-400/30 bg-indigo-600/40 text-white font-medium text-sm w-1/3 relative overflow-hidden">
                      <div className="absolute inset-0 bg-gradient-to-b from-white/10 to-transparent pointer-events-none" />
                      <span className="relative z-10">EduWala</span>
                    </th>
                    <th className="p-4 md:p-5 border-b border-indigo-400/30 text-white/80 font-normal uppercase tracking-wider text-xs bg-indigo-950/40 rounded-tr-xl w-1/3">
                      Typical "Free" Counselling
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {comparisonData.map((row, idx) => (
                    <tr key={idx} className="border-b border-indigo-500/20 last:border-0 hover:bg-white/5 transition-colors">
                      <td className="p-4 md:p-5 text-white font-semibold text-sm">
                        {row.label}
                      </td>
                      <td className="p-4 md:p-5 bg-indigo-600/20 text-emerald-400 font-normal text-sm">
                        <div className="flex items-center gap-2">
                          <Check className="w-5 h-5 text-emerald-400 shrink-0" />
                          <span>{row.eduwala}</span>
                        </div>
                      </td>
                      <td className="p-4 md:p-5 text-white/70 text-sm font-medium">
                        <div className="flex items-center gap-2">
                          <X className="w-5 h-5 text-rose-400 shrink-0" />
                          <span>{row.typical}</span>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
          
        </div>
      </div>
    </section>
  );
}
