"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

const sections = [
    { id: "about", label: "About" },
    { id: "courses", label: "Courses" },
    { id: "rankings", label: "Rankings & Accreditations" },
    { id: "admission-process", label: "Admission Process" },
    { id: "fees", label: "Fees & Scholarships" },
    { id: "benefits", label: "Why Join" },
    { id: "degree-certificate", label: "Degree & Placements" },
    { id: "hiring-partners", label: "Hiring Partners" },
    { id: "faq", label: "Frequently Asked Questions" },
];

export function StickyNav() {
    const [activeSection, setActiveSection] = useState("about");

    useEffect(() => {
        const handleScroll = () => {
            const scrollPosition = window.scrollY + 100;
            for (const section of sections) {
                const element = document.getElementById(section.id);
                if (element && scrollPosition >= element.offsetTop && scrollPosition < element.offsetTop + element.offsetHeight) {
                    setActiveSection(section.id);
                    break;
                }
            }
        };

        window.addEventListener("scroll", handleScroll);
        return () => window.removeEventListener("scroll", handleScroll);
    }, []);

    return (
        <div className="sticky top-24 space-y-2">
            {sections.map((section) => (
                <Link
                    key={section.id}
                    href={`#${section.id}`}
                    className={`block font-bold rounded-lg p-3 ${activeSection === section.id ? "bg-primary/10 text-primary" : "text-slate-600 hover:bg-slate-100"}`}>
                    {section.label}
                </Link>
            ))}
        </div>
    );
}