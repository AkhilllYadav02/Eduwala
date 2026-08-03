"use client";

import { motion } from "framer-motion";
import { AlertTriangle, Frown, TrendingDown } from "lucide-react";
import { cn } from "@/lib/utils";

const PAIN_POINTS = [
    {
        quote: "Spent ₹4 lakh. Then realised — this isn't even meant for me.",
        consequence: "Regret that shows up after the money's gone",
        icon: AlertTriangle,
        Graphic: () => (
            <div className="h-32 w-full relative flex items-end justify-center gap-3 px-4 md:px-8 pb-4">
                {/* Simulated Bar Chart */}
                {[80, 60, 40].map((h, i) => (
                    <motion.div 
                        key={i}
                        initial={{ height: 0 }}
                        whileInView={{ height: `${h}%` }}
                        transition={{ duration: 0.5, delay: i * 0.1 }}
                        className="w-10 bg-white/20 rounded-t-xl"
                    />
                ))}
                <motion.div 
                    initial={{ height: 0 }}
                    whileInView={{ height: '20%' }}
                    transition={{ duration: 0.5, delay: 0.3 }}
                    className="w-10 bg-rose-500/20 rounded-t-xl relative border-2 border-rose-400/50"
                >
                    <motion.div 
                        initial={{ opacity: 0, y: 10 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.8 }}
                        className="absolute -top-8 left-1/2 -translate-x-1/2 text-xs font-black text-rose-300 whitespace-nowrap bg-white/10 backdrop-blur-sm border border-white/10 px-2 py-1 rounded-md shadow-sm"
                    >
                        -₹4L
                    </motion.div>
                </motion.div>
                {/* Trend line */}
                <svg className="absolute inset-0 w-full h-full pointer-events-none" preserveAspectRatio="none">
                    <motion.path 
                        d="M 50 40 L 120 70 L 190 90 L 260 110" 
                        fill="none" 
                        stroke="rgb(244 63 94)" 
                        strokeWidth="3" 
                        strokeDasharray="5,5"
                        initial={{ pathLength: 0 }}
                        whileInView={{ pathLength: 1 }}
                        transition={{ duration: 1, delay: 0.5 }}
                    />
                </svg>
            </div>
        )
    },
    {
        quote: "Got the admission. But no one's actually helping me grow from here.",
        consequence: "Alone right when it matters — after enrollment",
        icon: Frown,
        Graphic: () => (
            <div className="h-32 w-full relative flex items-center justify-center">
                <div className="flex items-center">
                    {/* The Crowd */}
                    <div className="flex -space-x-2 mr-8">
                        {[1,2,3].map((i) => (
                            <motion.div 
                                key={i}
                                initial={{ scale: 0, x: -20 }}
                                whileInView={{ scale: 1, x: 0 }}
                                transition={{ delay: i * 0.1 }}
                                className="w-10 h-10 rounded-full bg-white/10 border-2 border-white/20 shadow-sm flex items-center justify-center text-white text-[10px] font-normal z-10"
                            >
                                🤗
                            </motion.div>
                        ))}
                    </div>

                    {/* Disconnect Line */}
                    <motion.div 
                        initial={{ scaleX: 0 }}
                        whileInView={{ scaleX: 1 }}
                        transition={{ duration: 0.5, delay: 0.5 }}
                        className="w-16 h-0.5 bg-white/20 origin-left relative"
                    >
                        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-[10px] text-white/60 font-normal bg-[#1e3a8a] px-1 rounded">Gap</div>
                    </motion.div>

                    {/* The User */}
                    <motion.div 
                        initial={{ scale: 0, x: 20 }}
                        whileInView={{ scale: 1, x: 0 }}
                        transition={{ delay: 0.8 }}
                        className="w-10 h-10 rounded-full bg-white/5 border-2 border-white/20 shadow-sm ml-8 flex items-center justify-center relative"
                    >
                        <span className="text-white/60 opacity-50 grayscale">👤</span>
                        <motion.div 
                            initial={{ opacity: 0 }}
                            whileInView={{ opacity: 1 }}
                            transition={{ delay: 1.2 }}
                            className="absolute -bottom-6 left-1/2 -translate-x-1/2 text-[10px] font-black text-white/60"
                        >
                            You
                        </motion.div>
                    </motion.div>
                </div>
            </div>
        )
    },
    {
        quote: "AI ka itna buzz hai, socha main bhi kar loon... ab kuch samajh nahi aa raha.",
        consequence: "Chasing the hype, not the fit",
        icon: TrendingDown,
        Graphic: () => (
            <div className="h-32 w-full relative flex items-center justify-center overflow-hidden">
                {/* Floating buzzwords */}
                {[
                    { t: "Generative AI", top: "10%", left: "10%", c: "text-blue-300 bg-blue-500/20 border-blue-500/30" },
                    { t: "Prompt Eng", bottom: "10%", left: "20%", c: "text-purple-300 bg-purple-500/20 border-purple-500/30" },
                    { t: "Web3", top: "20%", right: "15%", c: "text-rose-300 bg-rose-500/20 border-rose-500/30" },
                    { t: "Machine Learning", bottom: "15%", right: "5%", c: "text-emerald-300 bg-emerald-500/20 border-emerald-500/30" },
                    { t: "Blockchain", top: "40%", left: "5%", c: "text-amber-300 bg-amber-500/20 border-amber-500/30" }
                ].map((word, i) => (
                    <motion.div
                        key={i}
                        initial={{ opacity: 0, scale: 0 }}
                        whileInView={{ opacity: 1, scale: 1 }}
                        transition={{ delay: i * 0.15 }}
                        animate={{ 
                            y: [0, -5, 0, 5, 0],
                            x: [0, 5, 0, -5, 0]
                        }}
                        //@ts-ignore
                        transition={{ repeat: Infinity, duration: 3 + i, ease: "linear" }}
                        className={cn("absolute text-[10px] font-normal px-2 py-1 rounded-md border shadow-sm whitespace-nowrap", word.c)}
                        style={{ top: word.top, bottom: word.bottom, left: word.left, right: word.right }}
                    >
                        {word.t}
                    </motion.div>
                ))}
                
                {/* Confused center */}
                <motion.div
                    initial={{ scale: 0, rotate: -180 }}
                    whileInView={{ scale: 1, rotate: 0 }}
                    transition={{ type: "spring", delay: 1 }}
                    className="w-16 h-16 rounded-xl bg-white/10 backdrop-blur-md shadow-[0_10px_30px_rgba(0,0,0,0.2)] border-2 border-white/20 flex items-center justify-center text-3xl z-10 relative"
                >
                    😵‍💫
                    <div className="absolute -top-2 -right-2 w-6 h-6 bg-rose-500 rounded-full text-white text-xs font-black flex items-center justify-center shadow-md">?</div>
                </motion.div>
            </div>
        )
    }
];

export function SoundFamiliarSection() {
    return (
        <section className="py-12 sm:py-16 md:py-24 relative overflow-hidden bg-gradient-to-b from-white to-slate-50">
            {/* Background elements */}
            <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-[var(--color-ed-blue-light)] rounded-full blur-[120px] opacity-30 -z-0" />
            <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-[var(--color-ed-green-light)] rounded-full blur-[120px] opacity-30 -z-0" />

            <div className="container px-4 md:px-6 max-w-7xl mx-auto relative z-10">
                <div className="text-center max-w-4xl mx-auto mb-16 md:mb-20">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.5 }}
                    >
                        <h2 className="text-3xl md:text-5xl font-normal mb-4 tracking-tight text-slate-900">
                            Sound Familiar?
                        </h2>
                        <p className="text-base md:text-xl text-slate-600 font-medium leading-relaxed">
                            Most people don't fail from too few options. 
                            <span className="text-[var(--color-ed-blue-primary)] font-normal"> They fail from deciding blind</span> — and paying for it later.
                        </p>
                    </motion.div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8">
                    {PAIN_POINTS.map((point, idx) => (
                        <motion.div 
                            key={idx}
                            initial={{ opacity: 0, y: 30 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true, margin: "-50px" }}
                            transition={{ duration: 0.5, delay: idx * 0.15 }}
                            className="flex h-full"
                        >
                            <div className="w-full text-white backdrop-blur-xl rounded-xl shadow-2xl border border-white/10 relative flex flex-col transition-all duration-300 hover:shadow-[0_30px_70px_-15px_rgba(23,37,84,0.4)] hover:-translate-y-2 overflow-hidden" style={{ background: 'linear-gradient(135deg, #172554 0%, #1e3a8a 50%, #312e81 100%)' }}>
                                
                                {/* Graphical Representation Area */}
                                <div className="w-full bg-white/5 border-b border-white/10 pt-8 pb-4 relative">
                                    <point.Graphic />
                                </div>

                                <div className="p-6 sm:p-8 md:p-10 flex flex-col flex-1">
                                    <p className="text-lg md:text-xl font-normal text-white leading-snug mb-6 md:mb-8 flex-1">
                                        "{point.quote}"
                                    </p>
                                    
                                    <div className="mt-auto">
                                        <div className="inline-flex items-start md:items-center gap-3 px-5 py-4 rounded-xl bg-white/10 text-white/90 text-xs md:text-sm font-normal w-full border border-white/10">
                                            <point.icon className="h-4 w-4 md:h-5 md:w-5 text-rose-400 shrink-0 mt-0.5 md:mt-0" />
                                            <span className="leading-tight">{point.consequence}</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    ))}
                </div>
            </div>
        </section>
    );
}
