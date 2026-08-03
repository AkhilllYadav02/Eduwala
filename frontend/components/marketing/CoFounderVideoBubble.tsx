"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Minus } from "lucide-react";

export function CoFounderVideoBubble() {
    const [isOpen, setIsOpen] = useState(false);
    const [isBubbleVisible, setIsBubbleVisible] = useState(true);
    const [isMinimized, setIsMinimized] = useState(false);

    // Bunny.net iframe source link from user
    const videoUrl = "https://player.mediadelivery.net/play/684781/7f214f64-4cf3-47f3-a32f-2f883cd67791?autoplay=true&loop=true&muted=false";
    const previewUrl = "https://player.mediadelivery.net/play/684781/7f214f64-4cf3-47f3-a32f-2f883cd67791?autoplay=true&loop=true&muted=true&controls=false";

    if (!isBubbleVisible) return null;

    return (
        <>
            {/* Floating Bubble Player */}
            <AnimatePresence>
                {!isMinimized && !isOpen && (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.8, y: 50 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.8, y: 50 }}
                        transition={{ duration: 0.4, ease: "easeOut" }}
                        className="fixed bottom-[4.5rem] md:bottom-6 left-4 md:left-6 z-40 w-32 h-44 md:w-36 md:h-48 rounded-[1.5rem] border-[3px] border-[var(--color-ed-blue-primary)] bg-black shadow-2xl overflow-hidden cursor-pointer group select-none"
                        onClick={() => setIsOpen(true)}
                    >
                        {/* Video preview iframe */}
                        <div className="absolute inset-0 pointer-events-none scale-125 origin-center">
                            <iframe
                                src={previewUrl}
                                loading="lazy"
                                style={{ border: 0, width: "100%", height: "100%" }}
                                allow="accelerometer; gyroscope; autoplay; encrypted-media; picture-in-picture;"
                                allowFullScreen={true}
                            />
                        </div>

                        {/* Hover Overlay Gradient */}
                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent transition-opacity duration-300" />

                        {/* Title text */}
                        <div className="absolute inset-x-3 bottom-5 text-center pointer-events-none">
                            <p className="text-white text-base md:text-lg font-black tracking-wide leading-tight drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]">
                                Why Eduwala
                            </p>
                        </div>

                        {/* Action buttons overlay */}
                        <div className="absolute top-3 right-3 flex items-center gap-1.5 opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-opacity duration-200">
                            <button
                                onClick={(e) => {
                                    e.stopPropagation();
                                    setIsMinimized(true);
                                }}
                                className="w-7 h-7 rounded-lg bg-[var(--color-ed-blue-primary)] hover:bg-[var(--color-ed-blue-hover)] text-white flex items-center justify-center active:scale-90 transition-transform shadow-md"
                                title="Minimize"
                            >
                                <Minus size={14} className="stroke-[3]" />
                            </button>
                            <button
                                onClick={(e) => {
                                    e.stopPropagation();
                                    setIsBubbleVisible(false);
                                }}
                                className="w-7 h-7 rounded-lg bg-black/60 text-white flex items-center justify-center hover:bg-black/80 active:scale-90 transition-transform shadow-md"
                                title="Close"
                            >
                                <X size={14} className="stroke-[3]" />
                            </button>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Minimized Indicator */}
            <AnimatePresence>
                {isMinimized && !isOpen && (
                    <motion.button
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 20 }}
                        onClick={() => setIsMinimized(false)}
                        className="fixed bottom-[4.5rem] md:bottom-6 left-4 md:left-6 z-40 px-5 py-3 rounded-full bg-[var(--color-ed-blue-primary)] hover:bg-[var(--color-ed-blue-hover)] text-white font-black text-xs uppercase tracking-wider shadow-lg flex items-center gap-2 transition-all hover:scale-105 active:scale-95"
                    >
                        <span className="w-2.5 h-2.5 rounded-full bg-[var(--color-ed-green-growth)] animate-pulse" />
                        Why Eduwala
                    </motion.button>
                )}
            </AnimatePresence>

            {/* Expanded Video Dialog */}
            <AnimatePresence>
                {isOpen && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
                        {/* Backdrop close area */}
                        <div className="absolute inset-0" onClick={() => setIsOpen(false)} />

                        <motion.div
                            initial={{ opacity: 0, scale: 0.9, y: 30 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.9, y: 30 }}
                            transition={{ type: "spring", damping: 25, stiffness: 350 }}
                            className="relative w-full max-w-[500px] bg-black rounded-xl overflow-hidden shadow-2xl z-10 border border-white/10 flex flex-col"
                        >
                            {/* Close icon */}
                            <button
                                onClick={() => setIsOpen(false)}
                                className="absolute top-4 right-4 z-20 w-8 h-8 rounded-full bg-black/60 hover:bg-black/80 text-white flex items-center justify-center transition-colors active:scale-90"
                            >
                                <X size={18} />
                            </button>

                            {/* Aspect ratio helper container for video */}
                            <div className="relative w-full aspect-[9/16] bg-slate-950 flex-1 max-h-[70vh]">
                                <iframe
                                    src={videoUrl}
                                    style={{ border: 0, width: "100%", height: "100%" }}
                                    allow="accelerometer; gyroscope; autoplay; encrypted-media; picture-in-picture;"
                                    allowFullScreen={true}
                                />
                            </div>

                            {/* Bottom Panel */}
                            <div className="bg-[#050b1f] p-5 flex flex-col items-center gap-4 border-t border-white/5">
                                <button
                                    onClick={() => {
                                        // Scroll to Career Guidance search/booking form on the page
                                        setIsOpen(false);
                                        const ctaBtn = document.querySelector('button[onClick*="setShowCareerForm"]');
                                        if (ctaBtn) {
                                            (ctaBtn as HTMLButtonElement).click();
                                        } else {
                                            const bookingBtn = document.querySelector("button");
                                            bookingBtn?.scrollIntoView({ behavior: "smooth" });
                                        }
                                    }}
                                    className="w-full py-4 rounded-xl bg-[var(--color-ed-blue-primary)] hover:bg-[var(--color-ed-blue-hover)] text-white font-black text-base shadow-lg shadow-[var(--color-ed-blue-primary)]/20 transition-all hover:scale-[1.02] active:scale-[0.98]"
                                >
                                    Find My University in 2 mins
                                </button>

                                <div className="flex items-center gap-2 text-xs font-semibold text-white/60 select-none">
                                    <span>Powered By:</span>
                                    <div className="flex items-center justify-center bg-[var(--color-ed-blue-primary)] text-white px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-wider">
                                        Eduwala
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </>
    );
}
