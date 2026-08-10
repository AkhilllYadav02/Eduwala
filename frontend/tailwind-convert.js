const fs = require('fs');

const htmlFile = 'd:\\eduwala-full\\online-courses.html';
const outFile = 'd:\\eduwala-full\\Eduwala\\frontend\\app\\online-courses\\page.tsx';

let html = fs.readFileSync(htmlFile, 'utf8');

const bodyMatch = html.match(/<body[^>]*>([\s\S]*)<\/body>/i);
if (!bodyMatch) {
    console.error("No body found");
    process.exit(1);
}
let jsx = bodyMatch[1];

// 1. Convert HTML to JSX standard
jsx = jsx.replace(/class=/g, 'className=');
jsx = jsx.replace(/for=/g, 'htmlFor=');

const selfClosingTags = ['img', 'br', 'hr', 'input', 'meta', 'link'];
selfClosingTags.forEach(tag => {
    const regex = new RegExp(`<${tag}([^>]*?)(?<!/)>`, 'gi');
    jsx = jsx.replace(regex, `<${tag}$1 />`);
});

jsx = jsx.replace(/stroke-width=/g, 'strokeWidth=');
jsx = jsx.replace(/stroke-linecap=/g, 'strokeLinecap=');
jsx = jsx.replace(/stroke-linejoin=/g, 'strokeLinejoin=');
jsx = jsx.replace(/clip-rule=/g, 'clipRule=');
jsx = jsx.replace(/fill-rule=/g, 'fillRule=');
jsx = jsx.replace(/xmlns:xlink=/g, 'xmlnsXlink=');
jsx = jsx.replace(/viewbox=/gi, 'viewBox=');

// 2. Remove Scripts and Nav/Footer
jsx = jsx.replace(/<script[\s\S]*?<\/script>/gi, '');
jsx = jsx.replace(/<nav[^>]*>[\s\S]*?<\/nav>/gi, '');
jsx = jsx.replace(/<footer[^>]*>[\s\S]*?<\/footer>/gi, '');
jsx = jsx.replace(/<!--([\s\S]*?)-->/g, '{/*$1*/}');

// Remove all inline styles because we are moving to Tailwind
jsx = jsx.replace(/style="[^"]*"/gi, '');

// 3. APPLY TAILWIND PROJECT THEME MAPPINGS
const mappings = [
    { regex: /className="wrap"/g, val: 'className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10"' },
    { regex: /className="wrap courses-head-row"/g, val: 'className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12"' },
    { regex: /className="wrap foot-grid"/g, val: 'className="hidden"' },
    { regex: /className="wrap foot-bottom"/g, val: 'className="hidden"' },
    
    // Buttons
    { regex: /className="btn[^"]*js-open-booking[^"]*"/g, val: 'className="inline-flex items-center justify-center px-8 py-4 rounded-xl bg-[var(--color-ed-blue-primary)] hover:bg-[#372a8e] text-white font-bold text-lg shadow-xl hover:-translate-y-1 transition-all cursor-pointer" onClick={(e) => { e.preventDefault(); if(typeof window !== "undefined") window.dispatchEvent(new Event("open-booking")) }}' },
    { regex: /className="btn ghost"/g, val: 'className="inline-flex items-center justify-center px-8 py-4 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-lg backdrop-blur-md border border-white/30 transition-all"' },
    { regex: /className="btn small[^"]*"/g, val: 'className="inline-flex items-center px-6 py-2.5 rounded-lg bg-[var(--color-ed-blue-primary)] hover:bg-[#372a8e] text-white font-bold shadow-md transition-all text-sm"' },
    
    // Hero
    { regex: /className="hero"/g, val: 'className="relative overflow-hidden bg-gradient-to-br from-[#172554] via-[#1e3a8a] to-[#312e81] pt-28 pb-32 text-white border-b-4 border-[var(--color-ed-blue-primary)]" id="top"' },
    { regex: /className="hero-copy"/g, val: 'className="max-w-3xl"' },
    { regex: /className="eyebrow hero-eyebrow"/g, val: 'className="inline-block px-5 py-2 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-xs font-bold uppercase tracking-wider text-[var(--color-ed-green-growth)] mb-8 shadow-sm"' },
    { regex: /<h1>(.*?)<\/h1>/g, val: '<h1 className="text-4xl md:text-5xl lg:text-[4rem] font-bold tracking-tight leading-[1.15] mb-6">$1</h1>' },
    { regex: /<em>(.*?)<\/em>/g, val: '<span className="text-transparent bg-clip-text bg-gradient-to-r from-[var(--color-ed-green-growth)] to-emerald-300">$1</span>' },
    { regex: /className="hero-sub"/g, val: 'className="text-lg md:text-xl text-white/80 leading-relaxed mb-10 max-w-2xl font-medium"' },
    { regex: /className="hero-ctas"/g, val: 'className="flex flex-col sm:flex-row gap-5 mb-16"' },
    { regex: /className="hero-trust"/g, val: 'className="flex flex-wrap gap-8 items-center border-t border-white/20 pt-8 mt-12"' },
    { regex: /<span><b>(.*?)<\/b><br \/>(.*?)<\/span>/g, val: '<div className="text-white/80 text-sm"><strong className="block text-2xl text-white font-bold mb-1">$1</strong>$2</div>' },
    
    // Hero Visual
    { regex: /className="hero-visual"/g, val: 'className="hidden lg:block absolute top-1/2 right-0 -translate-y-1/2 translate-x-12 z-20"' },
    { regex: /className="sign-stack"/g, val: 'className="flex flex-col gap-6"' },
    { regex: /className="sign-card([^"]*)"/g, val: 'className="bg-white rounded-[20px] p-5 flex items-center gap-5 shadow-2xl w-[340px] transform hover:scale-105 transition-transform border border-gray-100"' },
    { regex: /className="sign-badge"/g, val: 'className="w-14 h-14 rounded-xl bg-indigo-50 text-[var(--color-ed-blue-primary)] flex items-center justify-center font-bold text-lg"' },
    { regex: /className="sign-body"/g, val: 'className="flex-1 text-gray-900"' },
    { regex: /<strong>(.*?)<\/strong><span>(.*?)<\/span>/g, val: '<strong className="block text-lg font-bold mb-1">$1</strong><span className="text-sm font-semibold text-[var(--color-ed-green-growth)] uppercase tracking-wide">$2</span>' },
    
    // Sections
    { regex: /className="section"/g, val: 'className="py-24 md:py-32 bg-white"' },
    { regex: /className="section on-green"/g, val: 'className="py-24 md:py-32 bg-gray-50 border-y border-gray-100"' },
    { regex: /className="section-head"/g, val: 'className="text-center max-w-3xl mx-auto mb-16 px-4"' },
    { regex: /<h2>(.*?)<\/h2>/g, val: '<h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-gray-900 tracking-tight">$1</h2>' },
    { regex: /className="eyebrow"/g, val: 'className="text-sm font-bold uppercase tracking-widest text-[var(--color-ed-blue-primary)] mb-4 block"' },
    
    // Stats
    { regex: /className="stats"/g, val: 'className="py-16 border-b border-gray-100 bg-white relative z-20"' },
    { regex: /className="stats-row"/g, val: 'className="max-w-6xl mx-auto px-4 grid grid-cols-1 md:grid-cols-3 gap-12 text-center divide-y md:divide-y-0 md:divide-x divide-gray-100"' },
    { regex: /className="stat-num"/g, val: 'className="text-4xl md:text-5xl font-bold text-[var(--color-ed-blue-primary)] mb-3"' },
    { regex: /className="stat-label"/g, val: 'className="text-gray-500 font-semibold text-lg uppercase tracking-wide"' },
    
    // Hallmarks
    { regex: /className="hallmarks-grid"/g, val: 'className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mt-12"' },
    { regex: /className="board hallmark[^"]*"/g, val: 'className="bg-white rounded-[24px] p-8 shadow-[0_10px_40px_rgba(70,53,177,0.06)] hover:shadow-[0_20px_60px_rgba(70,53,177,0.12)] transition-all duration-300 hover:-translate-y-2 border border-gray-50"' },
    { regex: /className="hallmark-icon"/g, val: 'className="w-16 h-16 rounded-2xl bg-indigo-50 text-[var(--color-ed-blue-primary)] flex items-center justify-center mb-8 text-2xl"' },
    
    // Uni Grid
    { regex: /className="uni-grid"/g, val: 'className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-6 mt-12"' },
    { regex: /className="uni-chip"/g, val: 'className="bg-white rounded-2xl p-6 flex flex-col items-center justify-center gap-4 border border-gray-100 shadow-sm hover:shadow-[0_10px_30px_rgba(70,53,177,0.1)] hover:border-[var(--color-ed-blue-primary)] transition-all text-center group cursor-pointer"' },
    { regex: /className="uni-mono"/g, val: 'className="w-14 h-14 rounded-2xl bg-gray-50 text-gray-500 group-hover:bg-[var(--color-ed-blue-primary)] group-hover:text-white flex items-center justify-center font-bold font-mono text-lg transition-colors"' },
    { regex: /className="uni-more"/g, val: 'className="hidden"' }, // keep simple for now
    
    // Why Eduwala
    { regex: /className="why-grid"/g, val: 'className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center mt-12"' },
    { regex: /className="why-image"/g, val: 'className="rounded-[32px] overflow-hidden shadow-2xl relative order-last lg:order-first"' },
    { regex: /className="why-list"/g, val: 'className="space-y-10"' },
    { regex: /className="why-item"/g, val: 'className="flex gap-6"' },
    { regex: /className="why-icon"/g, val: 'className="w-14 h-14 rounded-2xl bg-green-50 text-[var(--color-ed-green-growth)] flex items-center justify-center flex-none font-bold text-xl"' },
    { regex: /className="why-card"/g, val: 'className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100"' },
    { regex: /className="why-num"/g, val: 'className="text-xs font-bold uppercase tracking-widest text-[var(--color-ed-blue-primary)] mb-3 block"' },
    
    // Post Admission
    { regex: /className="service-grid"/g, val: 'className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 mt-12"' },
    { regex: /className="service-card"/g, val: 'className="bg-white rounded-[24px] p-8 shadow-sm border border-gray-100 hover:shadow-xl hover:border-gray-200 transition-all hover:-translate-y-1"' },
    { regex: /className="service-top"/g, val: 'className="flex justify-between items-start mb-8"' },
    { regex: /className="token-tag"/g, val: 'className="inline-block px-3 py-1 bg-gray-100 text-gray-600 rounded-md text-xs font-bold font-mono uppercase tracking-wider"' },
    { regex: /className="service-icon"/g, val: 'className="text-[var(--color-ed-blue-primary)]"' },
    { regex: /className="service-foot"/g, val: 'className="mt-16 text-center bg-gray-50 rounded-2xl p-8 flex flex-col md:flex-row items-center justify-center gap-6"' },
    
    // FAQs
    { regex: /className="faq-list"/g, val: 'className="max-w-3xl mx-auto space-y-4 mt-12"' },
    { regex: /className="faq-item[^"]*"/g, val: 'className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden"' },
    { regex: /className="faq-q"/g, val: 'className="w-full text-left p-6 font-bold text-lg text-gray-900 flex justify-between items-center hover:bg-gray-50 transition-colors"' },
    { regex: /className="faq-a-inner"/g, val: 'className="px-6 pb-6 text-gray-600 leading-relaxed text-lg"' },
    
    // CTA Band
    { regex: /className="cta-band"/g, val: 'className="py-24 bg-[var(--color-ed-blue-light)] text-center border-t-4 border-[var(--color-ed-blue-primary)]"' },
    
    // Modal Overlay (Hide raw modal since we rewrite it in React)
    { regex: /<div className="fixed inset-0 bg-black\/50[^>]*id="bookingOverlay"[^>]*>[\s\S]*?<\/div>\s*<\/div>/gi, val: '' },
];

for (const mapping of mappings) {
    jsx = jsx.replace(mapping.regex, mapping.val);
}

// Convert native HTML tags to styled tags
jsx = jsx.replace(/<img(.*?)>/g, '<img$1 className="w-full h-auto object-cover" />');
jsx = jsx.replace(/<h3(.*?)>/g, '<h3 className="text-xl md:text-2xl font-bold text-gray-900 mb-4"$1>');
jsx = jsx.replace(/<p(.*?)>/g, '<p className="text-gray-600 leading-relaxed text-lg"$1>');


// Dynamic Courses Track Mapping
const coursesTrackMatch = jsx.match(/(<div className="flex gap-6 overflow-x-auto pb-12 snap-x px-4 sm:px-6 max-w-7xl mx-auto no-scrollbar" id="coursesTrack">)[\s\S]*?(<\/div>\s*<\/section>)/);
if (coursesTrackMatch) {
    const dynamicCoursesTrack = `
        <div className="flex gap-8 overflow-x-auto pb-12 snap-x px-4 sm:px-6 max-w-7xl mx-auto no-scrollbar" id="coursesTrack">
            {courses.length === 0 ? (
                <div className="w-full py-16 text-center text-gray-500 font-medium">Loading courses...</div>
            ) : (
                courses.map(course => (
                    <div key={course.id} className="min-w-[340px] max-w-[340px] snap-start bg-white rounded-[24px] shadow-[0_10px_40px_rgba(70,53,177,0.06)] hover:shadow-[0_20px_60px_rgba(70,53,177,0.12)] transition-all duration-300 hover:-translate-y-2 flex flex-col overflow-hidden border border-gray-50">
                        <div className="h-48 bg-gradient-to-br from-indigo-50/80 to-blue-50/80 flex items-center justify-center text-[var(--color-ed-blue-primary)]">
                            <svg width="56" height="56" viewBox="0 0 24 24" fill="none"><rect x="3" y="4" width="18" height="12" rx="1.5" stroke="currentColor" strokeWidth="1.6"/><path d="M8 20h8M12 16v4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/></svg>
                        </div>
                        <div className="p-8 flex flex-col flex-1">
                            <span className="inline-block px-3 py-1.5 bg-[var(--color-ed-blue-light)] text-[var(--color-ed-blue-primary)] rounded-md text-[11px] font-bold uppercase tracking-wider mb-5 w-max">
                                {course.domain} • {course.level.includes("PG") ? "PG" : "UG"}
                            </span>
                            <h3 className="text-2xl font-bold text-gray-900 mb-3 leading-tight">{course.title}</h3>
                            <p className="text-base text-gray-500 mb-6 line-clamp-3">{course.description || "Master core concepts and advanced skills. Build your career with industry-mapped curriculum."}</p>
                            <button onClick={(e) => { e.preventDefault(); if(typeof window !== "undefined") window.dispatchEvent(new CustomEvent("open-booking", { detail: course.title })) }} className="mt-auto pt-6 w-full text-left inline-flex items-center gap-2 text-sm font-bold text-[var(--color-ed-blue-primary)] hover:text-[#5a46e5] transition-colors group cursor-pointer border-t border-gray-100">
                                Compare Universities <span className="group-hover:translate-x-1 transition-transform">→</span>
                            </button>
                        </div>
                    </div>
                ))
            )}
        ${coursesTrackMatch[2]}
    `;
    jsx = jsx.replace(coursesTrackMatch[0], dynamicCoursesTrack);
}


const component = `
"use client";
import React, { useEffect, useState } from "react";
import publicService from "@/services/public.service";
import { CheckCircle2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function OnlineCoursesPage() {
    const [courses, setCourses] = useState<any[]>([]);
    
    // Booking Modal State
    const [isBookingOpen, setIsBookingOpen] = useState(false);
    const [isBookingSuccess, setIsBookingSuccess] = useState(false);
    const [bookingCourse, setBookingCourse] = useState("Not sure yet — need guidance");
    const [bookingPhone, setBookingPhone] = useState("");

    useEffect(() => {
        const fetchCourses = async () => {
            try {
                const data = await publicService.getAllCourses();
                const transformed = data.filter((c: any) => c.title !== 'General Inquiry / Institutional Programs').map((c: any) => {
                    const catLower = c.category?.toLowerCase() || "";
                    let domain = "Management";
                    if (catLower.includes("tech") || catLower.includes("computer") || catLower.includes("science")) domain = "Technology";
                    if (catLower.includes("com") || catLower.includes("finance")) domain = "Commerce";
                    if (catLower.includes("art") || catLower.includes("hum")) domain = "Arts & Humanities";
                    
                    return { ...c, domain, level: c.level || "Post Graduate (PG)" };
                });
                setCourses(transformed);
            } catch (error) {
                console.error("Failed to fetch courses", error);
            }
        };
        fetchCourses();

        const handleOpenBooking = (e: any) => {
            setBookingCourse(e.detail || "Not sure yet — need guidance");
            setIsBookingSuccess(false);
            setIsBookingOpen(true);
        };
        
        window.addEventListener('open-booking', handleOpenBooking);
        return () => window.removeEventListener('open-booking', handleOpenBooking);
    }, []);

    const submitBooking = (e: any) => {
        e.preventDefault();
        setIsBookingSuccess(true);
    };

    return (
        <div className="bg-white min-h-screen text-gray-900 font-sans">
            <div className="fixed inset-0 mesh-bg opacity-40 pointer-events-none z-0" />
            
            <div className="relative z-10">
                ${jsx}
            </div>

            {/* MODAL IMPLEMENTATION */}
            <AnimatePresence>
                {isBookingOpen && (
                    <>
                        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100]" onClick={() => setIsBookingOpen(false)} />
                        <motion.div initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 20 }} className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-md z-[101] p-4">
                            <div className="bg-white rounded-3xl shadow-2xl overflow-hidden relative border border-gray-100">
                                <button onClick={() => setIsBookingOpen(false)} className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center rounded-full bg-gray-100 hover:bg-gray-200 text-gray-500 transition-colors">
                                    ✕
                                </button>
                                
                                {!isBookingSuccess ? (
                                    <form onSubmit={submitBooking}>
                                        <div className="p-8 pb-6 border-b border-gray-100 bg-gray-50/50">
                                            <span className="text-[10px] font-bold uppercase tracking-widest text-[var(--color-ed-blue-primary)] mb-3 block">Free, no obligation</span>
                                            <h3 className="text-2xl font-bold text-gray-900 mb-2">Book your 1:1 call</h3>
                                            <p className="text-sm text-gray-500 leading-relaxed">15 minutes with a counsellor who's guided 100s of students through this exact decision.</p>
                                        </div>
                                        <div className="p-8 space-y-5">
                                            <div className="space-y-1.5">
                                                <label className="text-xs font-bold uppercase tracking-wider text-gray-500">Full name</label>
                                                <input required placeholder="Your name" className="flex h-12 w-full rounded-xl border border-gray-200 bg-gray-50 px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-ed-blue-primary)] focus-visible:border-[var(--color-ed-blue-primary)] transition-all" />
                                            </div>
                                            <div className="space-y-1.5">
                                                <label className="text-xs font-bold uppercase tracking-wider text-gray-500">Phone</label>
                                                <input required type="tel" placeholder="98XXX XXXXX" value={bookingPhone} onChange={(e) => setBookingPhone(e.target.value)} className="flex h-12 w-full rounded-xl border border-gray-200 bg-gray-50 px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-ed-blue-primary)] transition-all" />
                                            </div>
                                            <div className="space-y-1.5">
                                                <label className="text-xs font-bold uppercase tracking-wider text-gray-500">Course</label>
                                                <select className="flex h-12 w-full rounded-xl border border-gray-200 bg-gray-50 px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-ed-blue-primary)] transition-all" value={bookingCourse} onChange={e => setBookingCourse(e.target.value)}>
                                                    <option>Not sure yet — need guidance</option>
                                                    {courses.map(c => <option key={c.id} value={c.title}>{c.title}</option>)}
                                                </select>
                                            </div>
                                            
                                            <button type="submit" className="w-full h-14 rounded-xl bg-[var(--color-ed-blue-primary)] hover:bg-[#372a8e] text-white font-bold text-lg shadow-lg mt-6 transition-all hover:-translate-y-1">
                                                Confirm my slot
                                            </button>
                                        </div>
                                    </form>
                                ) : (
                                    <div className="p-12 text-center flex flex-col items-center justify-center">
                                        <div className="w-20 h-20 rounded-full bg-green-50 flex items-center justify-center mb-6">
                                            <CheckCircle2 className="w-10 h-10 text-green-500" />
                                        </div>
                                        <h3 className="text-3xl font-bold text-gray-900 mb-4">Slot booked!</h3>
                                        <p className="text-gray-500 leading-relaxed text-lg">
                                            Your eduwala counsellor will call you {bookingPhone ? \`on \${bookingPhone} \` : ''} shortly to talk through <strong className="font-bold text-gray-900">{bookingCourse}</strong>.
                                        </p>
                                        <button onClick={() => setIsBookingOpen(false)} className="mt-8 rounded-xl h-12 px-8 border-2 border-gray-100 hover:bg-gray-50 font-bold text-gray-600 transition-all">Close</button>
                                    </div>
                                )}
                            </div>
                        </motion.div>
                    </>
                )}
            </AnimatePresence>
        </div>
    );
}
`;

fs.writeFileSync(outFile, component);
console.log("Successfully mapped to Tailwind page.tsx");
