"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

interface Section {
    id: string;
    label: string;
}

interface StickyNavProps {
    sections: Section[];
}

export function StickyNav({ sections }: StickyNavProps) {
    const [activeSection, setActiveSection] = useState("about");

    useEffect(() => {
        if (!sections || sections.length === 0) return;

        const handleScroll = () => {
            const scrollPosition = window.scrollY + 120;
            for (const section of sections) {
                const element = document.getElementById(section.id);
                if (element) {
                    const offsetTop = element.offsetTop;
                    const offsetHeight = element.offsetHeight;
                    if (scrollPosition >= offsetTop && scrollPosition < offsetTop + offsetHeight) {
                        setActiveSection(section.id);
                        break;
                    }
                }
            }
        };

        window.addEventListener("scroll", handleScroll);
        // Run once on load
        handleScroll();

        return () => window.removeEventListener("scroll", handleScroll);
    }, [sections]);

    if (!sections || sections.length === 0) return null;

    return (
        <div className="sticky top-24 space-y-2 max-h-[80vh] overflow-y-auto pr-2 custom-scrollbar">
            {sections.map((section) => (
                <Link
                    key={section.id}
                    href={`#${section.id}`}
                    className={`block font-bold text-sm rounded-xl p-3 transition-all ${
                        activeSection === section.id 
                            ? "bg-primary/10 text-primary border-l-4 border-primary pl-4" 
                            : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                    }`}
                >
                    {section.label}
                </Link>
            ))}
        </div>
    );
}