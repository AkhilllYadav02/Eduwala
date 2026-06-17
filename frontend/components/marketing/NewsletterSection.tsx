'use client';

import { Button } from '@/components/ui/button';
import Image from 'next/image';
import { type FormEvent, useState } from 'react';
import { ArrowRight, Mail, Shield } from 'lucide-react';
import publicService from '@/services/public.service';

const features = [
  {
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
        <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" stroke="#6366f1" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
        <circle cx="9" cy="7" r="4" stroke="#6366f1" strokeWidth="2"/>
      </svg>
    ),
    iconBg: "#ede9fe",
    title: "One-on-One Counselling",
    desc: "Talk to expert career counsellors",
  },
  {
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
        <rect x="3" y="3" width="18" height="18" rx="2" stroke="#22c55e" strokeWidth="2"/>
        <path d="M3 9h18M9 21V9" stroke="#22c55e" strokeWidth="2" strokeLinecap="round"/>
      </svg>
    ),
    iconBg: "#dcfce7",
    title: "Course Recommendations",
    desc: "Find courses that fit your goals",
  },
  {
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
        <circle cx="12" cy="12" r="9" stroke="#6366f1" strokeWidth="2"/>
        <path d="M12 8v4l3 3" stroke="#6366f1" strokeWidth="2" strokeLinecap="round"/>
      </svg>
    ),
    iconBg: "#ede9fe",
    title: "Career Roadmap",
    desc: "Get a clear plan for your future",
  },
  {
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
        <path d="M3 18v-6a9 9 0 0 1 18 0v6" stroke="#f59e0b" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
        <path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3v5zM3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3v5z" stroke="#f59e0b" strokeWidth="2"/>
      </svg>
    ),
    iconBg: "#fef3c7",
    title: "Ongoing Support",
    desc: "We're here at every step",
  },
];

const stats = [
  {
    icon: (
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
        <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" stroke="#6366f1" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
        <circle cx="9" cy="7" r="4" stroke="#6366f1" strokeWidth="2"/>
        <path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" stroke="#6366f1" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
    ),
    value: "500+",
    label: "Students Guided",
  },
  {
    icon: (
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
        <path d="M22 10v6M2 10l10-5 10 5-10 5z" stroke="#22c55e" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
        <path d="M6 12v5c3 3 9 3 12 0v-5" stroke="#22c55e" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
    ),
    value: "3 Core",
    label: "Courses Available",
  },
  {
    icon: (
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
        <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" fill="#facc15" stroke="#facc15" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
    ),
    value: "95%",
    label: "Satisfaction Rate",
  },
  {
    icon: (
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" stroke="#6366f1" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
        <path d="M9 12l2 2 4-4" stroke="#6366f1" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
    ),
    value: "40+ Expert",
    label: "Counsellors",
  },
];

// Placeholder avatar circles
// const avatars = [
//   "https://i.pravatar.cc/32?img=1",
//   "https://i.pravatar.cc/32?img=2",
//   "https://i.pravatar.cc/32?img=3",
//   "https://i.pravatar.cc/32?img=4",
//   "https://i.pravatar.cc/32?img=5",
// ];

export function NewsletterSection() {
  const [contact, setContact] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const handleSubscribe = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!contact.trim()) {
      setMessage({ type: 'error', text: 'Please enter your email or mobile number.' });
      return;
    }
    setLoading(true);
    setMessage(null);
    try {
      await publicService.subscribeToNewsletter(contact);
      setMessage({ type: 'success', text: 'You are now our member. Thank you for subscribing!' });
      setContact('');
    } catch (error: any) {
      if (error.response?.status === 409) {
        setMessage({ type: 'success', text: 'You are already our member. Thank you for staying with us!' });
      } else {
        setMessage({ type: 'error', text: 'We could not complete your subscription right now. Please try again.' });
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="py-10 md:py-14 overflow-hidden" style={{ background: "#f0f0f9" }}>
      <div className="container max-w-6xl mx-auto px-4">
        <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-2">

            {/* ── Left ── */}
            <div className="px-8 py-10 md:px-12 md:py-12 flex flex-col justify-center space-y-6">

              {/* Eyebrow badge */}
              <div className="inline-flex items-center gap-2 self-start px-3 py-1.5 rounded-full border border-green-200 bg-green-50 text-green-600 text-[11px] font-bold uppercase tracking-wider">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                  <circle cx="12" cy="12" r="10" stroke="#22c55e" strokeWidth="2"/>
                  <path d="M8 12l3 3 5-5" stroke="#22c55e" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
                Take the Next Step
              </div>

              {/* Headline */}
              <h2 className="text-3xl md:text-4xl font-extrabold text-gray-900 leading-tight tracking-tight">
                Ready to Find the<br />
                Right{' '}
                <span style={{ color: '#22c55e' }}>Career Path?</span>
              </h2>

              {/* Subtext */}
              <p className="text-gray-500 text-sm leading-relaxed max-w-md">
                Get personalized career guidance, expert advice, and course
                recommendations tailored just for you.
              </p>

              {/* Feature grid */}
              <div className="grid grid-cols-2 gap-3">
                {features.map((f, i) => (
                  <div key={i} className="flex items-start gap-3">
                    <div
                      className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
                      style={{ background: f.iconBg }}
                    >
                      {f.icon}
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-gray-800">{f.title}</p>
                      <p className="text-xs text-gray-400 mt-0.5">{f.desc}</p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Input + CTA */}
              <div className="space-y-2 max-w-md">
                <form
                  onSubmit={handleSubscribe}
                  className="flex items-center bg-gray-50 border border-gray-200 rounded-xl overflow-hidden focus-within:border-indigo-300 focus-within:ring-2 focus-within:ring-indigo-100 transition-all"
                >
                  <Mail className="w-4 h-4 text-gray-400 ml-4 flex-shrink-0" />
                  <input
                    type="text"
                    placeholder="Enter your email or mobile number"
                    value={contact}
                    onChange={e => setContact(e.target.value)}
                    disabled={loading}
                    className="flex-1 bg-transparent border-none outline-none text-sm text-gray-700 placeholder:text-gray-400 px-3 py-3.5"
                  />
                  <button
                    type="submit"
                    disabled={loading}
                    className="flex items-center gap-2 px-5 py-3.5 text-white text-sm font-bold rounded-xl m-1 transition-all hover:opacity-90 active:scale-[0.98]"
                    style={{ background: "#4f46e5" }}
                  >
                    {loading ? 'Booking...' : 'Book Free Consultation'}
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </form>

                {message ? (
                  <p className={`text-xs font-medium ${message.type === 'success' ? 'text-green-600' : 'text-red-500'}`}>
                    {message.text}
                  </p>
                ) : (
                  <div className="flex items-center gap-1.5 text-gray-400 text-xs">
                    <Shield className="w-3.5 h-3.5" />
                    Your data is safe with us. We hate spam too!
                  </div>
                )}
              </div>

              {/* Social proof: avatars + "It's 100% Free!" */}
              <div className="flex items-center justify-between flex-wrap gap-4">
                <div className="flex items-center gap-3">
                  <div className="flex -space-x-2">
                    {/* {avatars.map((src, i) => (
                      <img
                        key={i}
                        src={src}
                        alt="student"
                        className="w-8 h-8 rounded-full border-2 border-white object-cover"
                      />
                    ))} */}
                    <div
                      className="w-8 h-8 rounded-full border-2 border-white flex items-center justify-center text-[10px] font-bold text-white"
                      style={{ background: "#4f46e5" }}
                    >
                      10K+
                    </div>
                  </div>
                  <div>
                    <p className="text-sm font-bold text-gray-800">200+ students</p>
                    <p className="text-xs text-gray-400">have already found their perfect path</p>
                  </div>
                </div>

                {/* Handwritten-style "It's 100% Free!" */}
                <div className="relative flex items-center">
                  <svg width="60" height="40" viewBox="0 0 60 40" className="text-indigo-400 absolute -left-12 top-0" fill="none">
                    <path d="M50 35 Q30 10 10 20" stroke="#6366f1" strokeWidth="1.5" strokeDasharray="4 2" fill="none" markerEnd="url(#arrow)"/>
                    <defs>
                      <marker id="arrow" markerWidth="6" markerHeight="6" refX="3" refY="3" orient="auto">
                        <path d="M0,0 L6,3 L0,6" stroke="#6366f1" strokeWidth="1" fill="none"/>
                      </marker>
                    </defs>
                  </svg>
                  <span
                    className="text-base font-bold"
                    style={{ color: "#4f46e5", fontFamily: "cursive" }}
                  >
                    It&apos;s 100% Free!
                  </span>
                </div>
              </div>
            </div>

            {/* ── Right: image + stats overlay ── */}
            <div className="relative hidden lg:block">
              <div className="h-full w-full">
                <Image
                  src="/assets/newsletter-students.png"
                  alt="Students studying"
                  width={700}
                  height={600}
                  className="w-full h-full object-cover"
                  style={{ minHeight: 420 }}
                />
              </div>

              {/* Stats bar pinned at bottom */}
              <div className="absolute bottom-0 left-0 right-0 bg-white/95 backdrop-blur-sm border-t border-gray-100">
                <div className="grid grid-cols-4 divide-x divide-gray-100">
                  {stats.map((s, i) => (
                    <div key={i} className="flex flex-col items-center py-4 gap-1">
                      {s.icon}
                      <p className="text-base font-extrabold text-gray-900 leading-tight">{s.value}</p>
                      <p className="text-[11px] text-gray-400">{s.label}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

          </div>
        </div>
      </div>
    </section>
  );
}