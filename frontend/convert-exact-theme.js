const fs = require('fs');

const htmlFile = 'd:\\eduwala-full\\online-courses.html';
const outFile = 'd:\\eduwala-full\\Eduwala\\frontend\\app\\online-courses\\page.tsx';

let html = fs.readFileSync(htmlFile, 'utf8');

// Extract body
const bodyMatch = html.match(/<body[^>]*>([\s\S]*)<\/body>/i);
if (!bodyMatch) {
    console.error("No body found");
    process.exit(1);
}
let bodyHTML = bodyMatch[1];

// Extract styles
const styleMatch = html.match(/<style>([\s\S]*?)<\/style>/i);
let styleCSS = styleMatch ? styleMatch[1] : '';

// Convert HTML to JSX
let jsx = bodyHTML;

// 1. class -> className
jsx = jsx.replace(/class=/g, 'className=');
jsx = jsx.replace(/for=/g, 'htmlFor=');

// 2. Self closing tags
const selfClosingTags = ['img', 'br', 'hr', 'input', 'meta', 'link'];
selfClosingTags.forEach(tag => {
    const regex = new RegExp(`<${tag}([^>]*?)(?<!/)>`, 'gi');
    jsx = jsx.replace(regex, `<${tag}$1 />`);
});

// 3. SVG attributes
jsx = jsx.replace(/stroke-width=/g, 'strokeWidth=');
jsx = jsx.replace(/stroke-linecap=/g, 'strokeLinecap=');
jsx = jsx.replace(/stroke-linejoin=/g, 'strokeLinejoin=');
jsx = jsx.replace(/clip-rule=/g, 'clipRule=');
jsx = jsx.replace(/fill-rule=/g, 'fillRule=');
jsx = jsx.replace(/xmlns:xlink=/g, 'xmlnsXlink=');
jsx = jsx.replace(/viewbox=/gi, 'viewBox=');

// 4. Inline styles conversion (basic)
jsx = jsx.replace(/style="([^"]+)"/g, (match, p1) => {
    const rules = p1.split(';').filter(Boolean);
    const styleObj = {};
    rules.forEach(rule => {
        const [key, value] = rule.split(':').map(s => s.trim());
        if (key && value) {
            const camelKey = key.replace(/-([a-z])/g, g => g[1].toUpperCase());
            styleObj[camelKey] = value;
        }
    });
    return `style={${JSON.stringify(styleObj)}}`;
});

// 5. Remove scripts, nav, and footer
jsx = jsx.replace(/<script[\s\S]*?<\/script>/gi, '');
jsx = jsx.replace(/<nav[^>]*>[\s\S]*?<\/nav>/gi, '');
jsx = jsx.replace(/<footer[^>]*>[\s\S]*?<\/footer>/gi, '');

// 6. Convert HTML comments to JSX comments
jsx = jsx.replace(/<!--([\s\S]*?)-->/g, '{/*$1*/}');

// APPLY THEME OVERRIDES TO THE EXTRACTED CSS
// We replace the vanilla colors with project theme colors
styleCSS = styleCSS.replace(/--green-dark:\s*#[0-9A-Fa-f]+;/g, '--green-dark: var(--color-ed-blue-primary);'); // Main accent -> Blue
styleCSS = styleCSS.replace(/--green-darker:\s*#[0-9A-Fa-f]+;/g, '--green-darker: #281E66;'); // Darker Blue
styleCSS = styleCSS.replace(/--green-mid:\s*#[0-9A-Fa-f]+;/g, '--green-mid: var(--color-ed-blue-light);'); // Light blue for cards
styleCSS = styleCSS.replace(/--marigold:\s*#[0-9A-Fa-f]+;/g, '--marigold: var(--color-ed-green-growth);'); // Highlight -> Growth green
styleCSS = styleCSS.replace(/--marigold-dark:\s*#[0-9A-Fa-f]+;/g, '--marigold-dark: #3AC776;');
styleCSS = styleCSS.replace(/--brick:\s*#[0-9A-Fa-f]+;/g, '--brick: #F43F5E;'); // Keep red/brick for hot elements
styleCSS = styleCSS.replace(/--brick-dark:\s*#[0-9A-Fa-f]+;/g, '--brick-dark: #BE123C;');

// Force hero background to transparent so mesh can show through
styleCSS += `
.hero {
    background: transparent !important;
    position: relative;
    z-index: 10;
}
.hero-copy {
    text-shadow: 0 2px 10px rgba(0,0,0,0.2);
}
.btn.js-open-booking {
    box-shadow: 0 4px 14px rgba(70,53,177,0.4);
}
`;

// Dynamic Courses Track Mapping
const coursesTrackMatch = jsx.match(/(<div className="courses-track" id="coursesTrack">)[\s\S]*?(<\/div>\s*<\/section>)/);
if (coursesTrackMatch) {
    const dynamicCoursesTrack = `
        <div className="courses-track" id="coursesTrack">
            {courses.length === 0 ? (
                <div style={{width: '100%', padding: '40px 0', textAlign: 'center', color: 'var(--ink)'}}>Loading courses...</div>
            ) : (
                courses.map(course => (
                    <div key={course.id} className="board course-card">
                        <div className="course-illustration">
                            <svg width="46" height="46" viewBox="0 0 24 24" fill="none"><rect x="3" y="4" width="18" height="12" rx="1.5" stroke="currentColor" strokeWidth="1.6"/><path d="M8 20h8M12 16v4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/></svg>
                        </div>
                        <div className="course-body">
                            <span className="course-tag">
                                {course.domain} • {course.level.includes("PG") ? "PG" : "UG"}
                            </span>
                            <h3>{course.title}</h3>
                            <p style={{display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden'}}>{course.description || "Master core concepts and advanced skills. Build your career with industry-mapped curriculum."}</p>
                            <button onClick={(e) => { e.preventDefault(); if(typeof window !== "undefined") window.dispatchEvent(new CustomEvent("open-booking", { detail: course.title })) }} className="course-cta js-open-booking">
                                Compare Universities →
                            </button>
                        </div>
                    </div>
                ))
            )}
        ${coursesTrackMatch[2]}
    `;
    jsx = jsx.replace(coursesTrackMatch[0], dynamicCoursesTrack);
}

// Remove the raw booking overlay from HTML string
jsx = jsx.replace(/<div className="modal-overlay[^>]*id="bookingOverlay"[^>]*>[\s\S]*?<\/div>\s*<\/div>/gi, '');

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
        <div className="vanilla-theme-wrapper" style={{position: 'relative', overflowX: 'hidden'}}>
            {/* EXACT CSS RETAINED, BUT COLORS SWAPPED TO MATCH PROJECT THEME */}
            <style dangerouslySetInnerHTML={{ __html: \`
                .vanilla-theme-wrapper {
                    ${styleCSS.replace(/`/g, '\\`')}
                }
                .vanilla-theme-wrapper {
                    font-family: var(--font-body);
                    color: var(--ink);
                    background: var(--paper);
                    -webkit-font-smoothing: antialiased;
                    min-height: 100vh;
                }
                .vanilla-theme-wrapper img, .vanilla-theme-wrapper svg {
                    display: block;
                    max-width: 100%;
                }
                .vanilla-theme-wrapper a {
                    color: inherit;
                    text-decoration: none;
                }
                .vanilla-theme-wrapper ul {
                    margin: 0;
                    padding: 0;
                    list-style: none;
                }
                .vanilla-theme-wrapper button {
                    font-family: inherit;
                    cursor: pointer;
                }
                .vanilla-theme-wrapper h1, .vanilla-theme-wrapper h2, .vanilla-theme-wrapper h3, .vanilla-theme-wrapper h4 {
                    font-family: var(--font-display);
                    margin: 0;
                    line-height: 1.12;
                }
                .vanilla-theme-wrapper p {
                    margin: 0;
                }
            \` }} />
            
            {/* NEXT.JS MESH BACKGROUND (Positioned specifically behind the hero) */}
            <div className="absolute top-0 left-0 w-full h-[700px] overflow-hidden pointer-events-none z-0">
                <div className="absolute inset-0 bg-gradient-to-br from-[#172554] via-[#1e3a8a] to-[#312e81]" />
                <div className="absolute inset-0 mesh-bg opacity-70" />
            </div>

            {/* Header Navbar */}
            <nav className="absolute top-0 w-full z-50 px-4 sm:px-8 py-6" style={{maxWidth: '1180px', left: '50%', transform: 'translateX(-50%)'}}>
                <div className="flex items-center justify-between">
                    {/* Logo */}
                    <div className="flex items-center gap-2">
                        <a href="#top" style={{fontSize: '24px', fontWeight: 800, color: 'white', textDecoration: 'none'}}>
                            edu<span style={{color: 'var(--color-ed-green-growth)'}}>wala</span>
                        </a>
                        <span style={{marginLeft: '8px', padding: '4px 12px', background: 'rgba(255,255,255,0.1)', backdropFilter: 'blur(10px)', borderRadius: '20px', fontSize: '10px', fontWeight: 800, color: 'white', textTransform: 'uppercase', letterSpacing: '1px', border: '1px solid rgba(255,255,255,0.2)'}} className="hidden sm:inline-block">
                            #SahiWalaSahiCourse
                        </span>
                    </div>
                    
                    {/* CTA */}
                    <button 
                        type="button" 
                        onClick={(e) => { e.preventDefault(); if(typeof window !== "undefined") window.dispatchEvent(new Event("open-booking")) }}
                        style={{padding: '10px 24px', borderRadius: '12px', background: 'white', color: 'var(--color-ed-blue-primary)', fontWeight: 800, fontSize: '14px', border: 'none', cursor: 'pointer', boxShadow: '0 4px 14px rgba(0,0,0,0.1)'}}
                    >
                        Book 1:1 Counselling
                    </button>
                </div>
            </nav>

            <div style={{position: 'relative', zIndex: 10}}>
                ${jsx}
            </div>

            {/* REACT MODAL IMPLEMENTATION */}
            <AnimatePresence>
                {isBookingOpen && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
                        <motion.div initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 20 }} className="w-full max-w-md relative">
                            <div className="bg-white rounded-3xl shadow-2xl overflow-hidden relative">
                                <button onClick={() => setIsBookingOpen(false)} className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center rounded-full bg-gray-100 hover:bg-gray-200 text-gray-500 transition-colors border-none cursor-pointer">
                                    ✕
                                </button>
                                
                                {!isBookingSuccess ? (
                                    <form onSubmit={submitBooking}>
                                        <div className="p-6 pb-4 border-b border-gray-100 bg-gray-50/50">
                                            <span className="text-[10px] font-bold uppercase tracking-widest text-[var(--color-ed-blue-primary)] mb-2 block">Free, no obligation</span>
                                            <h3 className="text-2xl font-bold text-gray-900 mb-2">Book your 1:1 counselling call</h3>
                                            <p className="text-sm text-gray-500">15 minutes with a counsellor who's guided 100s of students through this exact decision.</p>
                                        </div>
                                        <div className="p-6 space-y-4">
                                            <div className="space-y-1.5 flex flex-col">
                                                <label className="text-xs font-semibold uppercase tracking-wider text-gray-500">Full name</label>
                                                <input required placeholder="Your name" className="flex h-12 w-full rounded-xl border border-gray-200 bg-gray-50 px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-[var(--color-ed-blue-primary)] focus-visible:border-[var(--color-ed-blue-primary)]" />
                                            </div>
                                            <div className="grid grid-cols-2 gap-4">
                                                <div className="space-y-1.5 flex flex-col">
                                                    <label className="text-xs font-semibold uppercase tracking-wider text-gray-500">Phone</label>
                                                    <input required type="tel" placeholder="98XXX XXXXX" value={bookingPhone} onChange={(e) => setBookingPhone(e.target.value)} className="flex h-12 w-full rounded-xl border border-gray-200 bg-gray-50 px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-[var(--color-ed-blue-primary)]" />
                                                </div>
                                                <div className="space-y-1.5 flex flex-col">
                                                    <label className="text-xs font-semibold uppercase tracking-wider text-gray-500">City</label>
                                                    <input placeholder="Lucknow" className="flex h-12 w-full rounded-xl border border-gray-200 bg-gray-50 px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-[var(--color-ed-blue-primary)]" />
                                                </div>
                                            </div>
                                            <div className="space-y-1.5 flex flex-col">
                                                <label className="text-xs font-semibold uppercase tracking-wider text-gray-500">Course</label>
                                                <select className="flex h-12 w-full rounded-xl border border-gray-200 bg-gray-50 px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-[var(--color-ed-blue-primary)]" value={bookingCourse} onChange={e => setBookingCourse(e.target.value)}>
                                                    <option>Not sure yet — need guidance</option>
                                                    {courses.map(c => <option key={c.id} value={c.title}>{c.title}</option>)}
                                                </select>
                                            </div>
                                            
                                            <button type="submit" className="w-full h-12 rounded-xl bg-[var(--color-ed-blue-primary)] hover:bg-[#372a8e] text-white font-bold text-md shadow-lg mt-4 transition-colors border-none cursor-pointer">
                                                Confirm my slot
                                            </button>
                                            <p className="text-center text-xs text-gray-400 mt-4 leading-relaxed">
                                                No spam, no surprise calls from 10 universities.<br/>Just the one counsellor you booked.
                                            </p>
                                        </div>
                                    </form>
                                ) : (
                                    <div className="p-10 text-center flex flex-col items-center justify-center">
                                        <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mb-6">
                                            <CheckCircle2 className="w-8 h-8 text-green-600" />
                                        </div>
                                        <h3 className="text-2xl font-bold text-gray-900 mb-3">Slot booked!</h3>
                                        <p className="text-gray-500 leading-relaxed max-w-sm mx-auto">
                                            Your eduwala counsellor will call you {bookingPhone ? \`on \${bookingPhone} \` : ''} shortly to talk through <strong className="font-semibold text-gray-700">{bookingCourse}</strong>. Keep your phone handy.
                                        </p>
                                        <button onClick={() => setIsBookingOpen(false)} className="mt-8 rounded-xl h-12 px-8 border border-gray-200 hover:bg-gray-50 font-medium bg-white cursor-pointer">Close Window</button>
                                    </div>
                                )}
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
`;

fs.writeFileSync(outFile, component);
console.log("Successfully rebuilt page.tsx retaining exact layout and formatting with theme colors.");
