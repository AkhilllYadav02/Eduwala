"use client";

import { MonitorPlay, TrendingUp, Bot, Map, Zap } from "lucide-react";
import { useGsapFadeUp, useGsapStagger } from "@/hooks/useGsapAnimation";
import Link from "next/link";
import { Button } from "@/components/ui/button";

const features = [
  {
    icon: MonitorPlay,
    title: "Category-wise Courses",
    desc: "Structured video lessons across multiple domains to help you master concepts step by step.",
    iconBg: "bg-indigo-100",
    iconColor: "text-indigo-500",
    accent: "bg-indigo-500",
  },
  {
    icon: TrendingUp,
    title: "Track Your Progress",
    desc: "Monitor your strengths and weaknesses with real-time analytics and improve continuously.",
    iconBg: "bg-emerald-100",
    iconColor: "text-emerald-500",
    accent: "bg-emerald-500",
  },
  {
    icon: Bot,
    title: "AI-Powered Assessments",
    desc: "Evaluate your skills, get personalized recommendations, and focus on what matters most.",
    iconBg: "bg-sky-100",
    iconColor: "text-sky-500",
    accent: "bg-sky-500",
  },
  {
    icon: Map,
    title: "Career Roadmaps",
    desc: "Step-by-step career roadmaps designed by experts to help you achieve your dream goals.",
    iconBg: "bg-orange-100",
    iconColor: "text-orange-400",
    accent: "bg-orange-400",
  },
];

const stats = [
  {
    icon: "🏆",
    iconBg: "bg-purple-500",
    number: "5+",
    label: "YEARS OF EXPERIENCE",
    labelColor: "text-emerald-400",
    desc: "Delivering quality education and career guidance.",
  },
  {
    icon: "👥",
    iconBg: "bg-teal-600",
    number: "500+",
    label: "STUDENTS GUIDED",
    labelColor: "text-emerald-400",
    desc: "Helped learners achieve their career goals.",
  },
  {
    icon: "📘",
    iconBg: "bg-sky-500",
    number: "10+",
    label: "LEARNING MODULES",
    labelColor: "text-emerald-400",
    desc: "Comprehensive modules across in-demand skills.",
  },
  {
    icon: "💼",
    iconBg: "bg-amber-600",
    number: "50+",
    label: "EXPERT PROFESSIONALS",
    labelColor: "text-orange-400",
    desc: "Industry experts and mentors here to support you.",
  },
];

export function ValueProposition() {
  const headerRef = useGsapFadeUp();
  const cardsRef = useGsapStagger(0.15);

  return (
    <>
      {/* ── Section 1: Why EduWala? feature cards ── */}
      <section className="py-14 bg-gray-50 relative overflow-hidden">
        <div className="container text-center">
          <div ref={headerRef}>
            {/* Badge */}
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-600 text-[10px] font-bold uppercase tracking-widest mb-5">
              <span className="text-base">🛡️</span>
              WHY EDUWALA?
            </div>
            <h2 className="text-3xl md:text-4xl font-extrabold text-indigo-900 tracking-tight mb-4">
              The Ultimate Toolkit for Career Growth
            </h2>
            <p className="text-gray-500 max-w-xl mx-auto mb-12 text-base leading-relaxed">
              Everything you need to build in-demand skills, earn certifications,
              and grow your career with AI and expert guidance.
            </p>
          </div>

          {/* 4-column feature cards */}
          <div
            ref={cardsRef}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5"
          >
            {features.map((f, idx) => (
              <div
                key={idx}
                className="flex flex-col items-center px-6 pt-8 pb-6 rounded-2xl bg-white border border-gray-100 shadow-sm hover:shadow-md transition-shadow duration-300 group relative overflow-hidden"
              >
                {/* Icon circle */}
                <div
                  className={`h-16 w-16 rounded-full ${f.iconBg} flex items-center justify-center mb-5 group-hover:scale-105 transition-transform duration-300`}
                >
                  <f.icon className={`h-7 w-7 ${f.iconColor}`} />
                </div>

                <h3 className="text-base font-extrabold text-gray-900 mb-3 text-center">
                  {f.title}
                </h3>
                <p className="text-sm text-gray-500 leading-relaxed text-center flex-1">
                  {f.desc}
                </p>

                {/* Bottom accent bar */}
                <div className={`mt-5 h-1 w-10 rounded-full ${f.accent}`} />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Section 2: Dark navy stats banner ── */}
      <section className="bg-indigo-900 py-14 mx-4 md:mx-8 rounded-3xl my-6 relative overflow-hidden">
        {/* Subtle radial glow */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_60%_at_50%_120%,rgba(99,102,241,0.25),transparent)] pointer-events-none" />

        <div className="container relative">
          <div className="grid grid-cols-1 lg:grid-cols-[auto_1fr] gap-12 items-center">
            {/* Left: text + CTA */}
            <div className="max-w-sm">
              <div className="inline-flex items-center gap-2 text-emerald-400 text-[10px] font-bold uppercase tracking-widest mb-4">
                <Zap className="h-3.5 w-3.5 fill-emerald-400" />
                ACHIEVE MORE
              </div>
              <h3 className="text-2xl md:text-3xl font-extrabold text-white leading-tight mb-4">
                Achieve Your Dreams with EduWala
              </h3>
              <p className="text-indigo-200 text-sm leading-relaxed mb-8">
                Turn your ambitions into achievements with EduWala through
                AI-driven learning, personalized paths, and expert-led courses
                that build real-world, career-ready skills.
              </p>
              <Link href="/courses">
                <Button className="rounded-xl bg-white text-indigo-700 hover:bg-indigo-50 font-bold px-6 h-12 text-sm flex items-center gap-2 shadow-lg">
                  Explore Courses →
                </Button>
              </Link>
            </div>

            {/* Right: stats grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              {stats.map((s, idx) => (
                <div key={idx} className="flex flex-col items-center text-center">
                  {/* Icon circle */}
                  <div
                    className={`h-14 w-14 rounded-full ${s.iconBg} flex items-center justify-center mb-4 text-xl`}
                  >
                    {s.icon}
                  </div>
                  {/* Number */}
                  <div className="text-4xl font-extrabold text-white mb-1">
                    {s.number}
                  </div>
                  {/* Label */}
                  <div
                    className={`text-[10px] font-bold uppercase tracking-widest mb-2 ${s.labelColor}`}
                  >
                    {s.label}
                  </div>
                  {/* Description */}
                  <p className="text-indigo-200 text-xs leading-relaxed">
                    {s.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}