"use client";

import { useState } from "react";
import { Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";
import { usePathname, useRouter } from "next/navigation";

export function AiChatWidget() {
    const pathname = usePathname();
    const router = useRouter();
    const [isExpanding, setIsExpanding] = useState(false);

    // Hide AI widget on course details page as it may conflict with course-specific sticky CTAs
    const isCourseDetailsPage = pathname?.startsWith('/courses/') && pathname !== '/courses';
    if (isCourseDetailsPage) {
        return null;
    }
    const handleClick = () => {
        setIsExpanding(true);
        setTimeout(() => {
            router.push('/ai-counselor');
            setTimeout(() => setIsExpanding(false), 500); // Reset after navigation
        }, 400); // Wait for the growing animation
    };

    return (
        <div className="fixed bottom-[4.5rem] md:bottom-6 right-4 md:right-6 z-[100] flex flex-col items-end gap-4 font-sans">
            {/* Branded Toggle Button */}
            <button
                onClick={handleClick}
                style={{ 
                  transform: isExpanding ? 'scale(100)' : 'scale(1)', 
                  transformOrigin: 'center center',
                  background: isExpanding ? 'var(--color-ed-blue-primary)' : 'radial-gradient(circle at 32% 28%, #ffffff 0%, #eaf1ff 45%, #dbe9ff 100%)'
                }}
                className={cn(
                    "flex items-center justify-center h-16 w-16 rounded-full shadow-[0_12px_30px_-10px_rgba(22,82,240,0.35),inset_0_-4px_10px_rgba(22,82,240,0.08),inset_0_4px_8px_rgba(255,255,255,0.7)] transition-all overflow-hidden border-2 border-ed-blue-primary cursor-pointer relative",
                    isExpanding 
                      ? "duration-500 ease-in-out opacity-100 shadow-none border-transparent" 
                      : "duration-300 hover:scale-110 active:scale-95 hover:border-ed-blue-primary/80"
                )}
            >
                {!isExpanding && (
                  <>
                    <style>{`
                      @keyframes widget-wave {
                        0%, 100% { transform: scaleY(0.4); opacity: 0.55; }
                        50% { transform: scaleY(1); opacity: 1; }
                      }
                      .widget-bar {
                        width: 4px;
                        border-radius: 4px;
                        background: linear-gradient(180deg, #4f8dfd, #1652f0);
                        animation: widget-wave 1.2s ease-in-out infinite;
                      }
                    `}</style>
                    <div className="absolute inset-0 bg-white/40 opacity-0 hover:opacity-100 transition-opacity duration-300" />
                    <div className="flex items-center gap-[4px] h-[50%] relative z-10">
                      <span className="widget-bar" style={{ height: '40%', animationDelay: '-1.1s' }}></span>
                      <span className="widget-bar" style={{ height: '70%', animationDelay: '-0.9s' }}></span>
                      <span className="widget-bar" style={{ height: '100%', animationDelay: '-0.7s' }}></span>
                      <span className="widget-bar" style={{ height: '65%', animationDelay: '-0.5s' }}></span>
                      <span className="widget-bar" style={{ height: '85%', animationDelay: '-0.3s' }}></span>
                      <span className="widget-bar" style={{ height: '55%', animationDelay: '-0.1s' }}></span>
                      <span className="widget-bar" style={{ height: '75%', animationDelay: '0.1s' }}></span>
                    </div>
                  </>
                )}
            </button>
        </div>
    );
}
