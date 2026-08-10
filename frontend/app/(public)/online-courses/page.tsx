"use client";
import React, { useEffect, useState, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import publicService from "@/services/public.service";
import institutionService from "@/services/institution.service";
import { resolveImageUrl } from "@/utils/image";
import {
  CheckCircle2, X, ChevronLeft, ChevronRight, Check, Plus,
  BookOpen, Briefcase, Clock, Monitor, GraduationCap, RefreshCw,
  ArrowRight, Star, Shield, Zap, Users, TrendingUp, Award, PlayCircle
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function OnlineCoursesPage() {
  const [courses, setCourses] = useState<any[]>([]);
  const [institutions, setInstitutions] = useState<any[]>([]);
  const [activeFaq, setActiveFaq] = useState<number | null>(null);
  const [activeFilter, setActiveFilter] = useState("All");
  const coursesTrackRef = useRef<HTMLDivElement>(null);
  const [isBookingOpen, setIsBookingOpen] = useState(false);
  const [isBookingSuccess, setIsBookingSuccess] = useState(false);
  const [bookingCourse, setBookingCourse] = useState("Not sure yet — need guidance");
  const [bookingPhone, setBookingPhone] = useState("");
  const [bookingName, setBookingName] = useState("");
  const [bookingCity, setBookingCity] = useState("");
  const [bookingTime, setBookingTime] = useState("Anytime");
  const [brandLogo, setBrandLogo] = useState<string | null>(null);

  useEffect(() => {
    const fetchLogo = async () => {
      try {
        const data = await publicService.getLandingSettings();
        if (data.LANDING_LOGO_URL) setBrandLogo(data.LANDING_LOGO_URL);
      } catch (error) {
        console.error("Failed to fetch brand logo", error);
      }
    };
    fetchLogo();

    const fetchCourses = async () => {
      try {
        const data = await publicService.getAllCourses();
        const transformed = data
          .filter((c: any) => c.title !== "General Inquiry / Institutional Programs")
          .map((c: any) => {
            const catLower = c.category?.toLowerCase() || "";
            let domain = "Management";
            if (catLower.includes("tech") || catLower.includes("computer") || catLower.includes("science")) domain = "Technology";
            if (catLower.includes("com") || catLower.includes("finance")) domain = "Commerce";
            if (catLower.includes("art") || catLower.includes("hum")) domain = "Arts & Humanities";
            return { ...c, domain, level: c.level || "Post Graduate (PG)" };
          });
        setCourses(transformed);
      } catch (error) { console.error("Failed to fetch courses", error); }
    };
    fetchCourses();

    const fetchInstitutions = async () => {
      try {
        const data = await institutionService.getPublicInstitutions();
        setInstitutions(data.filter((inst: any) => inst.id));
      } catch (error) { console.error("Failed to fetch institutions", error); }
    };
    fetchInstitutions();

    const handleOpenBooking = (e: any) => {
      setBookingCourse(e.detail || "Not sure yet — need guidance");
      setIsBookingSuccess(false);
      setIsBookingOpen(true);
    };
    window.addEventListener("open-booking", handleOpenBooking);
    return () => window.removeEventListener("open-booking", handleOpenBooking);
  }, []);

  const submitBooking = (e: any) => { e.preventDefault(); setIsBookingSuccess(true); };

  const handleCarouselScroll = (direction: "left" | "right") => {
    if (coursesTrackRef.current) {
      coursesTrackRef.current.scrollBy({ left: direction === "left" ? -400 : 400, behavior: "smooth" });
    }
  };

  const toggleFaq = (index: number) => setActiveFaq(activeFaq === index ? null : index);

  const openBookingModal = (courseName?: string) => {
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("open-booking", { detail: courseName }));
    }
  };

  const fallbackCourses = [
    { id: 1, domain: "Management", title: "Dual MBA Online", description: "Two specialisations, one degree — for people who can't decide on just one." },
    { id: 2, domain: "Technology", title: "Online MCA", description: "For coders who want the degree to catch up with the skills they already have." },
    { id: 3, domain: "Commerce", title: "Online M.Com", description: "Deep dive into finance and accounts — built for CA/CS aspirants and working professionals." },
    { id: 4, domain: "Arts & Humanities", title: "Online MA", description: "Psychology, English, Public Admin and more — for people who read the room and the syllabus." },
    { id: 5, domain: "Management", title: "Online BBA", description: "A first degree in business, minus the campus fees — built to lead straight into an MBA." },
    { id: 6, domain: "Technology", title: "Online BCA", description: "Your first step into software — logic, languages and systems, taught from scratch." },
    { id: 7, domain: "Commerce", title: "Online B.Com", description: "Foundation in accounting, taxation and economics — the launchpad for every finance career." },
    { id: 8, domain: "Management", title: "Online MBA (HR)", description: "People strategy, talent acquisition and org behaviour — build the teams that build companies." },
  ];

  const displayCourses = courses.length > 0 ? courses : fallbackCourses;
  const domainFilters = ["All", ...Array.from(new Set(displayCourses.map((c: any) => c.domain)))];
  const filteredCourses = activeFilter === "All" ? displayCourses : displayCourses.filter((c: any) => c.domain === activeFilter);

  const displayUniversities = institutions.map((i) => ({
    id: i.id,
    name: i.instituteName || "University",
    initials: (i.instituteName || "UN").substring(0, 2).toUpperCase(),
    logo: i.logo ? resolveImageUrl(i.logo) : null,
  }));

  const placeholderUniversities = [
    { id: 1, initials: "MUJ", name: "Manipal University Jaipur" },
    { id: 2, initials: "JAIN", name: "JAIN (Deemed-to-be University)" },
    { id: 3, initials: "DPU", name: "Dr. D. Y. Patil Vidyapeeth" },
    { id: 4, initials: "LPU", name: "Lovely Professional University" },
    { id: 5, initials: "AMITY", name: "Amity University Online" },
    { id: 6, initials: "SMU", name: "Sikkim Manipal University" },
    { id: 7, initials: "UPES", name: "UPES Online" },
    { id: 8, initials: "VIG", name: "Vignan Online" },
    { id: 9, initials: "SHU", name: "Shoolini University" },
    { id: 10, initials: "SASTRA", name: "SASTRA Deemed University" },
    { id: 11, initials: "KU", name: "Kurukshetra University" },
    { id: 12, initials: "AMR", name: "Amrita Vishwa Vidyapeetham" },
    { id: 13, initials: "GLA", name: "GLA University" },
    { id: 14, initials: "DMIMS", name: "Datta Meghe Institute" },
    { id: 15, initials: "HITS", name: "Hindustan Institute" },
    { id: 16, initials: "OPJU", name: "O.P. Jindal Global" },
    { id: 17, initials: "CU", name: "Chandigarh University" },
    { id: 18, initials: "UU", name: "Uttaranchal University" },
    { id: 19, initials: "SVSU", name: "Swami Vivekanand Subharti" },
    { id: 20, initials: "MGR", name: "Dr. M.G.R. Educational" },
  ];
  const uniData = displayUniversities.length > 0 ? displayUniversities : placeholderUniversities;

  const faqs = [
    { q: "Are online degrees from eduwala's universities valid in India?", a: "Yes — every university listed on eduwala holds UGC-Entitlement for its online programmes, which makes the degree valid for jobs, higher education and most government exams, on par with a regular degree." },
    { q: "Can an online degree actually help me get a job or promotion?", a: "It can — recognised online degrees are accepted by most employers today, and several universities on eduwala run dedicated placement drives for their online batches." },
    { q: "How do I choose between two similar courses?", a: "That's exactly what our counsellors are here for. We'll look at your background, your budget, and where you want to be in 3 years, and compare the syllabus and placement records side-by-side to find the right fit." },
    { q: "Is an online degree easier than on-campus?", a: "The curriculum and exams are identical to the on-campus version. You get the flexibility to study on your own time, but you still have to put in the work to pass." },
    { q: "Do you guarantee placements?", a: "We don't sell false promises. We guarantee access to university placement cells, resume building support, and interview prep. We also show you the real historical placement data before you enrol so you know what to expect." },
    { q: "Where can I verify a university's credentials?", a: "You can verify a university's UGC-Entitlement directly on the official UGC website (deb.ugc.ac.in). We also provide direct links to the approval letters for every university we list." },
  ];

  const hallmarks = [
    { icon: <Shield size={24} />, label: "UGC-entitled only", desc: "Every listed university carries valid UGC-Entitlement for online programmes — checked before it goes live." },
    { icon: <GraduationCap size={24} />, label: "Same value as regular", desc: "The degree you earn online is recognised exactly like an on-campus one — for jobs, higher study, and government exams." },
    { icon: <Briefcase size={24} />, label: "Industry-mapped", desc: "Specialisations are built with hiring trends in mind, not just what's easy for a university to run." },
    { icon: <Clock size={24} />, label: "Your own study clock", desc: "Classes are recorded or scheduled around working hours — built for people balancing a job or a business." },
    { icon: <Monitor size={24} />, label: "Proctored online exams", desc: "No travelling for exam day. Every listed programme conducts secure, proctored exams online." },
    { icon: <RefreshCw size={24} />, label: "Curriculum, kept current", desc: "Syllabus is reviewed on a yearly cycle so what you study still matters by the time you graduate." },
  ];

  const whyCards = [
    { num: "01", label: "Compare", accent: "#4635B1", icon: <TrendingUp size={24} />, title: "See it side by side", desc: "Fees, faculty, exam pattern and placement record for 100+ universities, compared in one screen — not twenty open tabs." },
    { num: "02", label: "Counsel", accent: "#2FDD92", icon: <Users size={24} />, title: "Talk to someone who's done this", desc: "Counsellors with 5+ years in online education, on call — no script, no pressure to close you." },
    { num: "03", label: "Community", accent: "#D97706", icon: <Star size={24} />, title: "Learn from students already in it", desc: "A growing circle of enrolled students and alumni who'll tell you what the brochure won't." },
    { num: "04", label: "Career", accent: "#9333EA", icon: <Award size={24} />, title: "Support after you enrol, too", desc: "Resume help, interview prep and internship leads once you're in — the job hunt doesn't wait for graduation day." },
  ];

  const postAdmission = [
    { token: "A1", title: "Enrolment & documents", desc: "Offer letters, ID verification and form-filing, handled for you — so admission doesn't stall on paperwork." },
    { token: "A2", title: "Fee & scholarship desk", desc: "EMI setup, scholarship applications and fee-refund follow-ups — one desk instead of three departments." },
    { token: "A3", title: "Academic mentor line", desc: "A direct line for doubt-resolution and LMS onboarding in month one, when most students quietly fall behind." },
    { token: "A4", title: "Exam & deadline tracker", desc: "Reminders for assignments, internals and proctoring setup — nothing slips because a portal email got buried." },
    { token: "A5", title: "Placement cell access", desc: "Resume reviews, mock interviews and internship leads — opened up the moment you're a confirmed student." },
    { token: "A6", title: "Grievance redressal", desc: "One point of contact if the university drops the ball — we follow up until it's actually resolved, not just logged." },
  ];

  const domainIconMap: Record<string, React.ReactNode> = {
    Management: <Briefcase size={24} strokeWidth={1.5} />,
    Technology: <Monitor size={24} strokeWidth={1.5} />,
    Commerce: <TrendingUp size={24} strokeWidth={1.5} />,
    "Arts & Humanities": <BookOpen size={24} strokeWidth={1.5} />,
    Arts: <BookOpen size={24} strokeWidth={1.5} />,
    Foundation: <GraduationCap size={24} strokeWidth={1.5} />,
  };

  const domainColorMap: Record<string, { bg: string; text: string; border: string }> = {
    Management: { bg: "bg-[#ECEAF9]", text: "text-[#4635B1]", border: "border-[#4635B1]/10" },
    Technology: { bg: "bg-[#EAFCF4]", text: "text-[#1a9e68]", border: "border-[#1a9e68]/10" },
    Commerce: { bg: "bg-[#FEF3C7]", text: "text-[#D97706]", border: "border-[#D97706]/10" },
    "Arts & Humanities": { bg: "bg-[#F3E8FF]", text: "text-[#9333EA]", border: "border-[#9333EA]/10" },
    Arts: { bg: "bg-[#F3E8FF]", text: "text-[#9333EA]", border: "border-[#9333EA]/10" },
    Foundation: { bg: "bg-[#FEE2E2]", text: "text-[#DC2626]", border: "border-[#DC2626]/10" },
  };

  return (
    <div className="bg-background min-h-screen text-foreground font-sans relative w-full overflow-x-hidden selection:bg-[#4635B1]/20 selection:text-[#4635B1]">
      <style dangerouslySetInnerHTML={{ __html: `
        /* Hide the parent-layout navbar/footer/mobile-nav/sticky-cta */
        nav,
        nav.sticky,
        header,
        footer,
        .mobile-bottom-nav,
        [class*="MobileBottomNav"],
        footer.bg-white.border-t,
        div[class*="fixed bottom"] { display: none !important; }

        @keyframes marquee-vertical {
          from { transform: translateY(0); }
          to { transform: translateY(-50%); }
        }
        @keyframes marquee-vertical-reverse {
          from { transform: translateY(-50%); }
          to { transform: translateY(0); }
        }
        @keyframes marquee-horizontal {
          from { transform: translateX(0); }
          to { transform: translateX(-50%); }
        }
        .animate-marquee-vertical { animation: marquee-vertical 45s linear infinite; }
        .animate-marquee-vertical-reverse { animation: marquee-vertical-reverse 45s linear infinite; }
        .animate-marquee-horizontal { animation: marquee-horizontal 20s linear infinite; }
        .hero-mesh {
          background-image:
            radial-gradient(at 0% 0%, rgba(70, 53, 177, 0.12) 0px, transparent 50%),
            radial-gradient(at 100% 0%, rgba(47, 221, 146, 0.12) 0px, transparent 50%),
            radial-gradient(at 100% 100%, rgba(70, 53, 177, 0.06) 0px, transparent 50%),
            radial-gradient(at 0% 100%, rgba(47, 221, 146, 0.06) 0px, transparent 50%);
        }
        .bricolage { font-family: 'Bricolage Grotesque', sans-serif; }
      ` }} />

      {/* ─── CUSTOM HEADER ─── */}
      <div className="fixed top-0 left-0 right-0 z-[9999] bg-white border-b border-gray-100 shadow-sm" style={{ display: "block !important" }}>
        <div className="max-w-[1280px] mx-auto flex items-center justify-between px-4 sm:px-6 lg:px-8 py-3 lg:py-4">
          <Link href="/" className="flex items-center flex-shrink-0">
            <div className="relative h-8 w-28 sm:h-9 sm:w-32">
              <Image
                src={resolveImageUrl(brandLogo, "/logo.png")}
                alt="EduWala Logo"
                fill
                sizes="128px"
                className="object-contain object-left"
                priority
              />
            </div>
          </Link>
          <button
            type="button"
            onClick={() => openBookingModal()}
            className="cursor-pointer btn-primary rounded-full px-4 sm:px-6 py-2 sm:py-2.5 text-xs sm:text-sm font-bold flex items-center gap-2 shadow-sm"
          >
            Talk to counsellor <ArrowRight size={14} className="sm:w-4 sm:h-4" />
          </button>
        </div>
      </div>

      {/* ─── HERO ─── */}
      <section id="top" className="relative pt-28 pb-20 sm:pt-32 sm:pb-24 md:pt-40 md:pb-36 overflow-hidden w-full bg-white hero-mesh">
        <div className="absolute top-20 right-[10%] w-[200px] h-[200px] sm:w-[400px] sm:h-[400px] rounded-full bg-[#4635B1]/8 blur-[80px] sm:blur-[100px] pointer-events-none" />
        <div className="absolute bottom-[-10%] left-[-5%] w-[180px] h-[180px] sm:w-[300px] sm:h-[300px] rounded-full bg-[#2FDD92]/8 blur-[80px] sm:blur-[100px] pointer-events-none" />

        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 relative z-10 grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            className="text-center lg:text-left w-full relative z-20"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.2, duration: 0.5 }}
              className="inline-flex items-center gap-2 px-3 py-1.5 sm:px-4 sm:py-2 bg-white/70 backdrop-blur-md border border-[#4635B1]/15 rounded-full text-[10px] sm:text-xs font-mono font-bold uppercase tracking-widest mb-5 sm:mb-8 text-[#4635B1] shadow-lg shadow-[#4635B1]/5"
            >
              <span className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-[#2FDD92] animate-pulse" />
              India&apos;s honest education marketplace
            </motion.div>

            <h1 className="bricolage text-[2.25rem] sm:text-4xl md:text-5xl lg:text-[4.5rem] font-extrabold tracking-tight mb-4 sm:mb-6 leading-[1.12] text-slate-900">
              Compare 100+ online universities.{" "}
              <br className="hidden sm:block" />
              Pick with your{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#4635B1] to-[#2FDD92]">
                eyes open.
              </span>
            </h1>

            <p className="text-sm sm:text-base md:text-lg lg:text-xl text-slate-600 leading-relaxed mb-6 sm:mb-8 max-w-2xl mx-auto lg:mx-0 font-light">
              Every bazaar has a wala who knows every shop inside out. We&apos;re that wala for online degrees — plain-language comparisons, verified placement data, and zero sales pressure.
            </p>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center lg:justify-start gap-3 sm:gap-4 mb-6 sm:mb-8">
              <button
                type="button"
                onClick={() => openBookingModal()}
                className="cursor-pointer group relative overflow-hidden rounded-2xl bg-slate-900 px-6 sm:px-8 py-3 sm:py-4 text-white transition-all hover:scale-105 active:scale-95 shadow-2xl shadow-slate-900/20"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-[#4635B1] to-[#2FDD92] opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
                <div className="relative flex items-center justify-center gap-2 font-semibold text-sm sm:text-base">
                  Book 1:1 Counselling <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
                </div>
              </button>
              <a
                href="#why"
                className="group rounded-2xl bg-white/60 backdrop-blur-sm border border-slate-200 px-6 sm:px-8 py-3 sm:py-4 text-center flex items-center justify-center gap-2 font-semibold text-sm sm:text-base text-slate-800 hover:bg-white hover:shadow-lg transition-all"
              >
                <PlayCircle size={18} className="text-[#4635B1] group-hover:scale-110 transition-transform" />
                See how it works
              </a>
            </div>

            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-2 sm:gap-3">
              {[
                { icon: <Shield size={13} />, text: "UGC-Entitled" },
                { icon: <Users size={13} />, text: "1L+ Students" },
                { icon: <Star size={13} />, text: "Zero Sales Pressure" },
              ].map((pill, i) => (
                <motion.span
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4 + i * 0.1 }}
                  key={pill.text}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-50/80 backdrop-blur-sm border border-slate-200/60 rounded-full text-[10px] sm:text-[11px] font-semibold text-slate-600 shadow-sm whitespace-nowrap"
                >
                  <span className="text-[#2FDD92]">{pill.icon}</span>
                  {pill.text}
                </motion.span>
              ))}
            </div>

            {/* Mobile-only university marquee */}
            <div className="mt-10 lg:hidden w-full overflow-hidden relative">
              <div className="absolute inset-y-0 left-0 w-12 bg-gradient-to-r from-white to-transparent z-10" />
              <div className="absolute inset-y-0 right-0 w-12 bg-gradient-to-l from-white to-transparent z-10" />
              <div className="flex gap-4 animate-marquee-horizontal w-max">
                {[...uniData.slice(0, 8), ...uniData.slice(0, 8)].map((uni: any, i) => (
                  <div key={`m-uni-${i}`} className="w-14 h-14 sm:w-16 sm:h-16 bg-white border border-slate-100 shadow-sm rounded-xl flex items-center justify-center p-1.5 sm:p-2 flex-shrink-0">
                    {uni.logo ? (
                      <Image src={uni.logo} alt={uni.name} width={40} height={40} className="object-contain" />
                    ) : (
                      <span className="text-[10px] sm:text-xs font-bold text-[#4635B1]">{uni.initials}</span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </motion.div>

          {/* Desktop-only vertical marquee */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1, delay: 0.2 }}
            className="relative hidden lg:block w-full max-w-[500px] lg:ml-auto h-[540px] overflow-hidden"
          >
            <div className="absolute inset-0 bg-gradient-to-b from-white via-transparent to-white z-20 pointer-events-none" />
            <div className="absolute inset-0 bg-gradient-to-r from-white/80 via-transparent to-white/80 z-20 pointer-events-none" />

            <div className="grid grid-cols-3 gap-4 h-[200%] -translate-y-[15%] rotate-[-6deg]">
              {[
                { slice: uniData.slice(0, 7), cls: "animate-marquee-vertical" },
                { slice: uniData.slice(5, 12), cls: "animate-marquee-vertical-reverse" },
                { slice: uniData.slice(10, 17), cls: "animate-marquee-vertical" },
              ].map(({ slice, cls }, colIdx) => (
                <div key={colIdx} className={`flex flex-col gap-4 ${cls} z-10`}>
                  {[...slice, ...slice, ...slice].map((uni: any, i) => (
                    <div key={`c${colIdx}-${i}`} className="bg-white/90 backdrop-blur-sm p-4 flex flex-col items-center justify-center text-center rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-all duration-300">
                      <div className="w-12 h-12 rounded-xl bg-slate-50 flex items-center justify-center font-mono font-bold text-base mb-2 relative overflow-hidden border border-slate-100">
                        {uni.logo ? (
                          <Image src={uni.logo} alt={uni.name} fill className="object-contain p-1.5" />
                        ) : (
                          <span className="bg-gradient-to-br from-[#4635B1] to-[#2FDD92] bg-clip-text text-transparent text-sm">{uni.initials}</span>
                        )}
                      </div>
                      <span className="font-semibold text-[10px] text-slate-700 leading-tight">{uni.name}</span>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* ─── STAT STRIP ─── */}
      <section className="relative -mt-8 sm:-mt-10 mb-14 sm:mb-20 z-30 px-4 sm:px-6 lg:px-8 max-w-[1280px] mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.6 }}
          className="bg-white/80 backdrop-blur-xl border border-slate-200/80 shadow-xl rounded-2xl sm:rounded-3xl p-5 sm:p-8 lg:p-10"
        >
          <div className="grid grid-cols-3 gap-4 sm:gap-8 divide-x divide-slate-200/60">
            {[
              { num: "1,00,000+", label: "Students guided", icon: <Users size={20} className="text-[#4635B1]" /> },
              { num: "500+", label: "Counsellors", icon: <Star size={20} className="text-[#D97706]" /> },
              { num: "100+", label: "Universities", icon: <Shield size={20} className="text-[#2FDD92]" /> },
            ].map((stat) => (
              <div key={stat.label} className="flex flex-col items-center gap-1 sm:gap-2">
                <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-slate-50 flex items-center justify-center shadow-sm border border-slate-100 mb-1">{stat.icon}</div>
                <div className="bricolage text-lg sm:text-3xl lg:text-4xl font-extrabold text-slate-900 tracking-tight">{stat.num}</div>
                <div className="text-slate-500 font-mono text-[8px] sm:text-[10px] uppercase tracking-widest font-bold text-center">{stat.label}</div>
              </div>
            ))}
          </div>
        </motion.div>
      </section>

      {/* ─── HALLMARKS ─── */}
      <section id="hallmarks" className="py-14 sm:py-20 md:py-28 bg-slate-50 relative overflow-hidden">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.5 }}
            className="text-center max-w-3xl mx-auto mb-10 sm:mb-16 md:mb-20"
          >
            <span className="inline-block px-3 py-1.5 sm:px-4 sm:py-2 bg-[#ECEAF9] border border-[#4635B1]/10 text-[#4635B1] rounded-full text-[10px] sm:text-xs font-mono font-bold uppercase tracking-widest mb-4 sm:mb-6">
              Quality Assurance
            </span>
            <h2 className="bricolage text-2xl sm:text-3xl md:text-4xl lg:text-5xl xl:text-6xl font-bold text-slate-900 tracking-tight mb-3 sm:mb-5 leading-tight">
              The <span className="text-[#4635B1]">Eduwala</span> Standard
            </h2>
            <p className="text-slate-600 text-sm sm:text-base md:text-lg xl:text-xl font-light">Nothing on eduwala is listed just because a university paid for placement. It clears this checklist first.</p>
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
            {hallmarks.map((h, i) => (
              <motion.div
                key={h.label}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-50px" }}
                transition={{ duration: 0.5, delay: i * 0.08 }}
                className={`group relative bg-white rounded-2xl sm:rounded-3xl p-5 sm:p-7 border border-slate-200 overflow-hidden hover:shadow-lg hover:border-[#4635B1]/20 transition-all duration-300 flex flex-col
                  ${i === 0 ? "sm:col-span-2 lg:col-span-2 bg-gradient-to-br from-[#ECEAF9]/40 to-white" : ""}
                  ${i === 3 ? "lg:col-span-2 bg-gradient-to-br from-[#EAFCF4]/50 to-white" : ""}`}
              >
                <div className={`w-10 h-10 sm:w-12 sm:h-12 rounded-xl flex items-center justify-center mb-4 sm:mb-5 shadow-sm
                  ${i % 2 === 0 ? "bg-[#4635B1] text-white" : "bg-[#2FDD92] text-white"}
                  group-hover:-translate-y-0.5 transition-transform duration-300`}>
                  {h.icon}
                </div>
                <h3 className="text-base sm:text-lg font-bold text-slate-900 mb-1.5 sm:mb-2 group-hover:text-[#4635B1] transition-colors">{h.label}</h3>
                <p className="text-slate-600 text-xs sm:text-sm leading-relaxed font-light">{h.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── COURSES CAROUSEL ─── */}
      <section id="courses" className="py-14 sm:py-20 md:py-28 bg-white overflow-hidden relative">
        <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-slate-200 to-transparent" />
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="flex flex-col md:flex-row md:items-end justify-between mb-8 sm:mb-10 gap-4 sm:gap-6"
          >
            <div className="max-w-2xl w-full">
              <span className="inline-block px-3 py-1.5 sm:px-4 sm:py-2 bg-[#EAFCF4] border border-[#2FDD92]/20 text-[#1a9e68] rounded-full text-[10px] sm:text-xs font-mono font-bold uppercase tracking-widest mb-4 sm:mb-5">
                Find your match
              </span>
              <h2 className="bricolage text-2xl sm:text-3xl md:text-4xl lg:text-5xl xl:text-6xl font-bold text-slate-900 tracking-tight">
                Courses worth comparing first
              </h2>
            </div>
            <div className="hidden md:flex items-center gap-2">
              <button type="button" onClick={() => handleCarouselScroll("left")} className="cursor-pointer w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-slate-50 border border-slate-200 flex items-center justify-center hover:border-[#4635B1] hover:text-[#4635B1] hover:bg-[#ECEAF9] transition-all" aria-label="Scroll left">
                <ChevronLeft size={20} />
              </button>
              <button type="button" onClick={() => handleCarouselScroll("right")} className="cursor-pointer w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-slate-50 border border-slate-200 flex items-center justify-center hover:border-[#4635B1] hover:text-[#4635B1] hover:bg-[#ECEAF9] transition-all" aria-label="Scroll right">
                <ChevronRight size={20} />
              </button>
            </div>
          </motion.div>

          <div className="flex gap-2 sm:gap-3 mb-6 sm:mb-8 overflow-x-auto pb-2 no-scrollbar">
            {domainFilters.map((filter) => (
              <button
                type="button"
                key={filter}
                onClick={() => setActiveFilter(filter)}
                className={`cursor-pointer flex-shrink-0 px-3 sm:px-5 py-1.5 sm:py-2 rounded-full text-[11px] sm:text-sm font-semibold transition-all duration-300 border ${
                  activeFilter === filter
                    ? "bg-slate-900 text-white border-slate-900 shadow-sm"
                    : "bg-white text-slate-600 border-slate-200 hover:border-[#4635B1]/40 hover:text-[#4635B1]"
                }`}
              >
                {filter}
              </button>
            ))}
          </div>

          <div className="flex overflow-x-auto gap-4 sm:gap-5 pb-8 snap-x snap-mandatory no-scrollbar -mx-4 px-4 sm:mx-0 sm:px-0" ref={coursesTrackRef}>
            {filteredCourses.map((course, idx) => {
              const theme = domainColorMap[course.domain] || { bg: "bg-slate-100", text: "text-slate-600", border: "border-slate-200" };
              return (
                <motion.div
                  key={course.id || idx}
                  initial={{ opacity: 0, x: 40 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, margin: "-50px" }}
                  transition={{ delay: idx * 0.08, duration: 0.4 }}
                  className="min-w-[260px] max-w-[260px] sm:min-w-[300px] sm:max-w-[300px] md:min-w-[340px] md:max-w-[340px] flex-shrink-0 snap-start flex flex-col group cursor-pointer bg-white rounded-2xl sm:rounded-3xl p-5 sm:p-7 border border-slate-200 hover:border-[#4635B1]/20 hover:shadow-lg transition-all duration-300 relative overflow-hidden"
                  onClick={() => openBookingModal(course.title)}
                >
                  <div className="flex justify-between items-start mb-5 sm:mb-6 relative z-10">
                    <div className={`w-10 h-10 sm:w-12 sm:h-12 rounded-xl flex items-center justify-center ${theme.bg} ${theme.text} group-hover:scale-110 transition-transform duration-300 shadow-sm border ${theme.border}`}>
                      {domainIconMap[course.domain] || <BookOpen size={20} />}
                    </div>
                    <span className={`px-2 sm:px-2.5 py-1 rounded-md text-[9px] sm:text-[10px] font-mono font-bold uppercase tracking-widest ${theme.bg} ${theme.text} border ${theme.border}`}>
                      {course.domain}
                    </span>
                  </div>

                  <h3 className="bricolage text-lg sm:text-xl font-bold text-slate-900 mb-2 sm:mb-3 group-hover:text-[#4635B1] transition-colors relative z-10">{course.title}</h3>

                  <p className="text-slate-600 text-xs sm:text-sm flex-1 mb-5 sm:mb-6 line-clamp-3 leading-relaxed font-light relative z-10">
                    {course.description || "Master core concepts and advanced skills. Build your career with industry-mapped curriculum."}
                  </p>

                  <div className="flex items-center justify-between pt-4 border-t border-slate-100 mt-auto relative z-10">
                    <span className="text-slate-900 font-semibold text-xs sm:text-sm group-hover:text-[#4635B1] transition-colors flex items-center gap-1.5">
                      View details <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
                    </span>
                    <span className="text-[9px] sm:text-[10px] font-bold text-[#1a9e68] bg-[#EAFCF4] px-2 py-0.5 rounded-full uppercase tracking-wider border border-[#2FDD92]/20">Free</span>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ─── WHY EDUWALA ─── */}
      <section id="why" className="py-14 sm:py-20 md:py-28 bg-slate-900 text-white relative overflow-hidden">
        <div className="absolute top-[-20%] left-[-10%] w-[40%] h-[40%] rounded-full bg-[#4635B1]/25 blur-[100px] pointer-events-none" />
        <div className="absolute bottom-[-20%] right-[-10%] w-[40%] h-[40%] rounded-full bg-[#2FDD92]/15 blur-[100px] pointer-events-none" />

        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center max-w-3xl mx-auto mb-10 sm:mb-16"
          >
            <span className="inline-block px-3 py-1.5 sm:px-4 sm:py-2 bg-white/10 text-white/90 border border-white/20 rounded-full text-[10px] sm:text-xs font-mono font-bold uppercase tracking-widest mb-4 sm:mb-6 backdrop-blur-md">
              The eduwala way
            </span>
            <h2 className="bricolage text-2xl sm:text-3xl md:text-4xl lg:text-5xl xl:text-6xl font-bold tracking-tight mb-3 sm:mb-5">Why students choose eduwala over a Google search</h2>
            <p className="text-white/60 text-sm sm:text-base md:text-lg xl:text-xl font-light">Four things a search engine won&apos;t do for you.</p>
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
            {whyCards.map((card, i) => (
              <motion.div
                key={card.num}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-50px" }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
                className="relative rounded-2xl sm:rounded-3xl p-5 sm:p-7 bg-white/5 border border-white/10 overflow-hidden group hover:bg-white/10 transition-all duration-300 backdrop-blur-sm flex flex-col"
              >
                <div className="absolute top-4 right-4 text-5xl sm:text-6xl font-black text-white/[0.03] font-mono select-none">{card.num}</div>

                <div className="flex items-center gap-3 mb-5 sm:mb-6">
                  <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-white/10 flex items-center justify-center backdrop-blur-md border border-white/10 group-hover:scale-110 transition-transform duration-300" style={{ color: card.accent }}>{card.icon}</div>
                  <span className="px-3 py-1.5 bg-white/5 backdrop-blur-md border border-white/10 rounded-full text-[10px] sm:text-[11px] font-mono font-bold uppercase tracking-widest text-white/80">{card.label}</span>
                </div>

                <h3 className="bricolage text-lg sm:text-xl md:text-2xl font-bold mb-2 sm:mb-3">{card.title}</h3>
                <p className="text-white/60 text-xs sm:text-sm md:text-base leading-relaxed font-light">{card.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── POST-ADMISSION ─── */}
      <section id="post-admission" className="py-14 sm:py-20 md:py-28 bg-slate-50 relative">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center max-w-3xl mx-auto mb-10 sm:mb-16"
          >
            <span className="inline-block px-3 py-1.5 sm:px-4 sm:py-2 bg-[#EAFCF4] border border-[#2FDD92]/20 text-[#1a9e68] rounded-full text-[10px] sm:text-xs font-mono font-bold uppercase tracking-widest mb-4 sm:mb-6">
              Beyond enrolment
            </span>
            <h2 className="bricolage text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold text-slate-900 tracking-tight mb-3 sm:mb-5">Post-admission services by eduwala</h2>
            <p className="text-slate-600 text-sm sm:text-base md:text-lg font-light">The wala&apos;s job isn&apos;t done the day you enrol. Every admitted student gets a service counter.</p>
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5 mb-10 sm:mb-14">
            {postAdmission.map((item, i) => (
              <motion.div
                key={item.token}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-50px" }}
                transition={{ delay: i * 0.05, duration: 0.5 }}
                className="bg-white rounded-2xl sm:rounded-3xl p-5 sm:p-7 border border-slate-200 hover:shadow-lg hover:border-[#2FDD92]/40 transition-all duration-300 group"
              >
                <div className="flex items-center justify-between mb-5 sm:mb-6">
                  <span className="px-3 py-1.5 bg-slate-50 text-slate-600 border border-slate-200 rounded-lg text-[10px] sm:text-xs font-mono font-bold uppercase tracking-widest group-hover:bg-[#EAFCF4] group-hover:text-[#1a9e68] group-hover:border-[#2FDD92]/30 transition-colors">
                    TOKEN {item.token}
                  </span>
                  <div className="w-8 h-8 rounded-full bg-[#EAFCF4] text-[#1a9e68] flex items-center justify-center group-hover:bg-[#2FDD92] group-hover:text-white transition-all duration-300 border border-[#2FDD92]/20 group-hover:border-[#2FDD92]">
                    <Check size={14} strokeWidth={3} />
                  </div>
                </div>
                <h3 className="bricolage text-base sm:text-lg font-bold text-slate-900 mb-1.5 sm:mb-2 group-hover:text-[#1a9e68] transition-colors">{item.title}</h3>
                <p className="text-slate-600 text-xs sm:text-sm leading-relaxed font-light">{item.desc}</p>
              </motion.div>
            ))}
          </div>

          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="relative rounded-2xl sm:rounded-3xl overflow-hidden"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-[#4635B1] to-slate-900" />
            <div className="relative p-6 sm:p-10 md:p-12 flex flex-col md:flex-row items-center justify-between gap-5 sm:gap-8 text-white text-center md:text-left">
              <div className="max-w-xl">
                <h3 className="bricolage text-xl sm:text-2xl font-bold mb-1.5 sm:mb-2 text-white">Already enrolled through eduwala?</h3>
                <p className="text-[#ECEAF9]/80 text-sm sm:text-base font-light">Your relationship manager is one call away.</p>
              </div>
              <button type="button" onClick={() => openBookingModal("Post-admission Support")} className="cursor-pointer bg-white text-[#4635B1] px-5 sm:px-7 py-3 sm:py-3.5 rounded-xl sm:rounded-2xl font-bold w-full md:w-auto whitespace-nowrap flex items-center gap-2 justify-center hover:bg-[#ECEAF9] hover:scale-105 transition-all shadow-lg text-sm sm:text-base">
                Talk to my RM <ArrowRight size={16} />
              </button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ─── FAQ + CTA ─── */}
      <section id="faq" className="py-14 sm:py-20 md:py-28 bg-white relative overflow-hidden">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-20 items-start">

            {/* CTA */}
            <div className="lg:col-span-5 lg:sticky lg:top-28 text-center lg:text-left">
              <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
                <span className="inline-block px-3 py-1.5 sm:px-4 sm:py-2 bg-[#ECEAF9] border border-[#4635B1]/10 text-[#4635B1] rounded-full text-[10px] sm:text-xs font-mono font-bold uppercase tracking-widest mb-4 sm:mb-5">
                  Career Clarity
                </span>
                <h2 className="bricolage text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold text-slate-900 tracking-tight mb-3 sm:mb-5 leading-tight">
                  Ready to find <br className="hidden lg:block" />the right degree?
                </h2>
                <p className="text-slate-600 text-sm sm:text-base md:text-lg font-light mb-6 sm:mb-8 leading-relaxed">
                  15 minutes with a counsellor who&apos;s guided hundreds of students through this exact decision. Free, unbiased, and tailored to your career goals.
                </p>
                <button
                  type="button"
                  onClick={() => openBookingModal()}
                  className="cursor-pointer bg-slate-900 text-white px-6 sm:px-8 py-3 sm:py-4 rounded-xl sm:rounded-2xl font-bold w-full sm:w-auto flex items-center gap-2 justify-center hover:bg-slate-800 hover:scale-105 transition-all shadow-xl shadow-slate-900/15 text-sm sm:text-base"
                >
                  Book 1:1 Counselling <ArrowRight size={16} />
                </button>
              </motion.div>
            </div>

            {/* FAQ */}
            <div className="lg:col-span-7">
              <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
                <h3 className="bricolage text-xl sm:text-2xl font-bold text-slate-900 mb-5 sm:mb-7 text-center lg:text-left">Frequently asked questions</h3>
                <div className="space-y-3">
                  {faqs.map((faq, idx) => (
                    <motion.div
                      key={idx}
                      initial={{ opacity: 0, y: 10 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      transition={{ delay: idx * 0.06 }}
                      className={`bg-white border rounded-xl sm:rounded-2xl overflow-hidden transition-all duration-300 ${activeFaq === idx ? "border-[#4635B1] shadow-md" : "border-slate-200 hover:border-[#4635B1]/40"}`}
                    >
                      <button
                        type="button"
                        className="cursor-pointer w-full text-left p-4 sm:p-5 md:p-6 font-bold text-sm sm:text-base flex items-center justify-between bg-white text-slate-900 focus:outline-none"
                        onClick={() => toggleFaq(idx)}
                      >
                        <span className="pr-4 leading-snug">{faq.q}</span>
                        <div className={`flex-shrink-0 w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center transition-all duration-300 border ${activeFaq === idx ? "bg-[#4635B1] border-[#4635B1] text-white" : "bg-slate-50 border-slate-200 text-slate-500"}`}>
                          <Plus size={16} className={`transition-transform duration-300 ${activeFaq === idx ? "rotate-45" : ""}`} />
                        </div>
                      </button>
                      <AnimatePresence>
                        {activeFaq === idx && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: "auto", opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.25 }}
                            className="overflow-hidden"
                          >
                            <div className="px-4 sm:px-5 md:px-6 pb-4 sm:pb-5 text-slate-600 leading-relaxed text-xs sm:text-sm md:text-base font-light border-t border-slate-100 pt-3">
                              {faq.a}
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            </div>

          </div>
        </div>
      </section>

      {/* ─── BOOKING MODAL ─── */}
      <AnimatePresence>
        {isBookingOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-[110] flex items-center justify-center p-4 sm:p-6"
            onClick={() => setIsBookingOpen(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.92, y: 24 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.92, y: 24 }}
              transition={{ type: "spring", stiffness: 350, damping: 30 }}
              className="w-full max-w-lg bg-white rounded-2xl sm:rounded-3xl shadow-2xl overflow-hidden relative border border-slate-100 max-h-[90vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={() => setIsBookingOpen(false)}
                className="cursor-pointer absolute top-3 right-3 sm:top-4 sm:right-4 w-8 h-8 flex items-center justify-center rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 transition-colors z-10"
              >
                <X size={16} />
              </button>

              {!isBookingSuccess ? (
                <form onSubmit={submitBooking}>
                  <div className="p-5 sm:p-7 pb-4 bg-gradient-to-br from-[#ECEAF9] to-white border-b border-slate-100">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-white border border-[#4635B1]/10 rounded-full text-[9px] sm:text-[10px] font-mono font-bold uppercase tracking-widest text-[#4635B1] mb-3 shadow-sm">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#2FDD92] animate-pulse" />
                      Free, no obligation
                    </span>
                    <h3 className="bricolage text-xl sm:text-2xl font-bold text-slate-900 mb-1">Book your 1:1 call</h3>
                    <p className="text-xs sm:text-sm text-slate-500 font-light">15 minutes with an expert counsellor.</p>
                  </div>

                  <div className="p-5 sm:p-7 space-y-4">
                    <div className="space-y-1.5 flex flex-col">
                      <label className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-slate-500">Full name</label>
                      <input required value={bookingName} onChange={(e) => setBookingName(e.target.value)} placeholder="E.g. Rahul Sharma" className="h-11 sm:h-12 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 text-sm text-slate-900 focus-visible:outline-none focus-visible:border-[#4635B1] focus-visible:ring-2 focus-visible:ring-[#4635B1]/10 transition-all font-medium" />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1.5 flex flex-col">
                        <label className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-slate-500">Phone</label>
                        <input required type="tel" placeholder="+91 98XXX XXXXX" value={bookingPhone} onChange={(e) => setBookingPhone(e.target.value)} className="h-11 sm:h-12 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 text-sm text-slate-900 focus-visible:outline-none focus-visible:border-[#4635B1] focus-visible:ring-2 focus-visible:ring-[#4635B1]/10 transition-all font-medium" />
                      </div>
                      <div className="space-y-1.5 flex flex-col">
                        <label className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-slate-500">City <span className="font-normal text-slate-400 normal-case">(opt.)</span></label>
                        <input placeholder="E.g. Lucknow" value={bookingCity} onChange={(e) => setBookingCity(e.target.value)} className="h-11 sm:h-12 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 text-sm text-slate-900 focus-visible:outline-none focus-visible:border-[#4635B1] focus-visible:ring-2 focus-visible:ring-[#4635B1]/10 transition-all font-medium" />
                      </div>
                    </div>

                    <div className="space-y-1.5 flex flex-col">
                      <label className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-slate-500">Course Interest</label>
                      <select className="h-11 sm:h-12 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 text-sm text-slate-900 focus-visible:outline-none focus-visible:border-[#4635B1] focus-visible:ring-2 focus-visible:ring-[#4635B1]/10 transition-all font-medium appearance-none cursor-pointer" value={bookingCourse} onChange={(e) => setBookingCourse(e.target.value)}>
                        <option>Not sure yet — need guidance</option>
                        <option>Post-admission Support</option>
                        {displayCourses.map((c) => <option key={c.id} value={c.title}>{c.title}</option>)}
                      </select>
                    </div>

                    <div className="space-y-1.5 flex flex-col">
                      <label className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-slate-500">Preferred call time</label>
                      <div className="grid grid-cols-2 gap-2">
                        {["Anytime", "Morning", "Afternoon", "Evening"].map((time) => (
                          <div
                            key={time}
                            onClick={() => setBookingTime(time)}
                            className={`h-9 sm:h-10 rounded-lg flex items-center justify-center cursor-pointer border transition-all text-xs sm:text-sm font-semibold
                              ${bookingTime === time ? "bg-[#4635B1] border-[#4635B1] text-white shadow-sm" : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50"}`}
                          >
                            {time}
                          </div>
                        ))}
                      </div>
                    </div>

                    <button type="submit" className="cursor-pointer w-full mt-2 bg-slate-900 hover:bg-slate-800 text-white h-11 sm:h-12 rounded-xl font-bold text-sm sm:text-base flex items-center justify-center gap-2 transition-all hover:scale-[1.02] shadow-lg shadow-slate-900/10">
                      Confirm my slot <ArrowRight size={16} />
                    </button>

                    <p className="text-center text-[9px] sm:text-[10px] text-slate-400 mt-2">By booking, you agree to receive a call/WhatsApp from our expert.</p>
                  </div>
                </form>
              ) : (
                <div className="p-8 sm:p-10 text-center flex flex-col items-center justify-center py-14 sm:py-20">
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: "spring", stiffness: 200, damping: 20 }}
                    className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-[#EAFCF4] text-[#1a9e68] flex items-center justify-center mb-5 sm:mb-6 border-4 border-[#2FDD92]/20"
                  >
                    <CheckCircle2 size={36} strokeWidth={2.5} />
                  </motion.div>
                  <h3 className="bricolage text-xl sm:text-2xl font-bold text-slate-900 mb-2 sm:mb-3">Slot Confirmed!</h3>
                  <p className="text-slate-500 text-sm sm:text-base font-light mb-5 sm:mb-6 max-w-sm mx-auto">
                    Thanks, <span className="font-semibold text-slate-700">{bookingName}</span>. One of our experts will call you at your preferred time.
                  </p>
                  <button type="button" onClick={() => setIsBookingOpen(false)} className="cursor-pointer bg-slate-100 hover:bg-slate-200 text-slate-700 px-6 py-2.5 rounded-lg font-bold transition-colors text-sm">
                    Close window
                  </button>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
