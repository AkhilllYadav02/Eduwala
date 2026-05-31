"use client";

import { useEffect, useState } from "react";

const STORAGE_KEY = "counselling_popup_shown";
const TIMER_DELAY_MS = 8000;   // 8 seconds
const SCROLL_THRESHOLD = 0.45; // 45% scroll depth

function hasShownToday(): boolean {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) return false;
        const date = new Date(raw);
        const today = new Date();
        return (
            date.getFullYear() === today.getFullYear() &&
            date.getMonth() === today.getMonth() &&
            date.getDate() === today.getDate()
        );
    } catch {
        return false;
    }
}

function markShownToday() {
    try {
        localStorage.setItem(STORAGE_KEY, new Date().toISOString());
    } catch {
        // localStorage unavailable — just allow the popup to show
    }
}

/**
 * Returns `true` once, when either:
 *  - the user has been on the page for TIMER_DELAY_MS, OR
 *  - the user has scrolled past SCROLL_THRESHOLD of the page height
 *
 * After firing, the result is locked to `false` for the rest of the day
 * via localStorage so the popup never shows twice in the same day.
 */
export function usePopupTrigger(): boolean {
    const [triggered, setTriggered] = useState(false);

    useEffect(() => {
        if (hasShownToday()) return;

        let fired = false;

        function fire() {
            if (fired) return;
            fired = true;
            markShownToday();
            setTriggered(true);
        }

        // Timer trigger
        const timer = setTimeout(fire, TIMER_DELAY_MS);

        // Scroll trigger
        function handleScroll() {
            const scrolled = window.scrollY + window.innerHeight;
            const total = document.documentElement.scrollHeight;
            if (scrolled / total >= SCROLL_THRESHOLD) {
                clearTimeout(timer);
                fire();
            }
        }

        window.addEventListener("scroll", handleScroll, { passive: true });

        return () => {
            clearTimeout(timer);
            window.removeEventListener("scroll", handleScroll);
        };
    }, []);

    return triggered;
}
