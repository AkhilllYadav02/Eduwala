'use client';

import { Button } from '@/components/ui/button';
import Image from 'next/image';
import { type FormEvent, useState } from 'react';
import { ArrowRight, Mail, Shield, Users, Target, Map, LifeBuoy, BookOpen, Star, UserCheck, CheckCircle2 } from 'lucide-react';
import publicService from '@/services/public.service';

const features = [
  {
    icon: <Users className="w-5 h-5 text-emerald-400" />,
    title: "1-on-1 Counselling",
    desc: "Talk to expert career counsellors",
  },
  {
    icon: <Target className="w-5 h-5 text-emerald-400" />,
    title: "Course Recommendations",
    desc: "Find courses that fit your goals",
  },
  {
    icon: <Map className="w-5 h-5 text-emerald-400" />,
    title: "Career Roadmap",
    desc: "Get a clear plan for your future",
  },
  {
    icon: <LifeBuoy className="w-5 h-5 text-emerald-400" />,
    title: "Ongoing Support",
    desc: "We're here at every step",
  },
];

const stats = [
  {
    icon: <Users className="w-7 h-7 text-emerald-400" />,
    value: "500+",
    label: "Students Guided",
  },
  {
    icon: <BookOpen className="w-7 h-7 text-emerald-400" />,
    value: "3 Core",
    label: "Courses Available",
  },
  {
    icon: <Star className="w-7 h-7 text-emerald-400" />,
    value: "95%",
    label: "Satisfaction Rate",
  },
  {
    icon: <UserCheck className="w-7 h-7 text-emerald-400" />,
    value: "40+",
    label: "Expert Counsellors",
  },
];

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
      setMessage({ type: 'success', text: 'Thank you! Your request has been received.' });
      setContact('');
    } catch (error: any) {
      if (error.response?.status === 409) {
        setMessage({ type: 'success', text: 'You are already registered. We will be in touch!' });
      } else {
        setMessage({ type: 'error', text: 'An error occurred. Please try again later.' });
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="py-16 md:py-24 bg-slate-50 border-t border-slate-200">
      <div className="container max-w-6xl mx-auto px-4">
        <div className="rounded-xl shadow-2xl border border-white/10 overflow-hidden text-white" style={{ background: 'linear-gradient(135deg, #172554 0%, #1e3a8a 50%, #312e81 100%)' }}>
          <div className="grid grid-cols-1 lg:grid-cols-2">

            {/* ── Left ── */}
            <div className="px-8 py-12 md:px-14 md:py-16 flex flex-col justify-center space-y-8">
              
              <div className="space-y-4">
                {/* Eyebrow badge */}
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/20 text-white text-xs font-normal uppercase tracking-wider">
                  <Target className="w-3.5 h-3.5" />
                  Take the Next Step
                </div>

                {/* Headline */}
                <h2 className="text-3xl md:text-5xl font-normal text-white leading-[1.15] tracking-tight">
                  Ready to Find the <br />
                  Right <span className="text-emerald-400">Career Path?</span>
                </h2>

                {/* Subtext */}
                <p className="text-white/80 text-base leading-relaxed max-w-md font-medium">
                  Get personalized career guidance, expert advice, and course
                  recommendations tailored to your unique professional goals.
                </p>
              </div>

              {/* Feature grid */}
              <div className="grid grid-cols-2 gap-6">
                {features.map((f, i) => (
                  <div key={i} className="flex items-start gap-4">
                    <div className="w-10 h-10 rounded-xl bg-white/10 border border-white/20 flex items-center justify-center flex-shrink-0">
                      {f.icon}
                    </div>
                    <div>
                      <p className="text-sm font-normal text-white">{f.title}</p>
                      <p className="text-xs text-white/80 mt-1 font-medium leading-relaxed">{f.desc}</p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Input + CTA */}
              <div className="space-y-4 max-w-md pt-4">
                <form
                  onSubmit={handleSubscribe}
                  className="flex flex-col sm:flex-row gap-3"
                >
                  <div className="relative flex-1">
                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input
                      type="text"
                      placeholder="Enter email or mobile no."
                      value={contact}
                      onChange={e => setContact(e.target.value)}
                      disabled={loading}
                      className="w-full h-12 pl-11 pr-4 bg-white border border-slate-300 rounded-xl outline-none text-sm text-slate-700 placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 transition-all font-medium"
                    />
                  </div>
                  <Button
                    type="submit"
                    disabled={loading}
                    className="h-12 px-8 bg-indigo-600 hover:bg-indigo-700 text-white font-normal rounded-xl transition-all shadow-md hover:shadow-lg flex items-center justify-center gap-2 w-full sm:w-auto"
                  >
                    {loading ? 'Processing...' : 'Get Started'}
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                </form>

                {message ? (
                  <p className={`text-sm font-normal ${message.type === 'success' ? 'text-emerald-400' : 'text-rose-400'}`}>
                    {message.text}
                  </p>
                ) : (
                  <div className="flex items-center gap-2 text-white/80 text-xs font-medium">
                    <Shield className="w-4 h-4 text-emerald-400" />
                    Your information is secure and confidential.
                  </div>
                )}
              </div>

              {/* Social proof */}
              <div className="flex items-center justify-between flex-wrap gap-4 pt-6 border-t border-white/10 mt-2">
                <div className="flex items-center gap-3">
                  <div className="flex items-center justify-center w-10 h-10 rounded-full bg-white/10 text-white font-normal text-xs border border-white/20">
                    500+
                  </div>
                  <div>
                    <p className="text-sm font-normal text-white">Students Guided</p>
                    <p className="text-xs text-white/80 font-medium">Joined our career programs</p>
                  </div>
                </div>

                <div className="flex items-center gap-2 bg-emerald-500/20 text-emerald-300 px-4 py-2 rounded-lg border border-emerald-500/30 text-xs font-normal">
                  <CheckCircle2 className="w-4 h-4" />
                  100% Free Consultation
                </div>
              </div>
            </div>

            {/* ── Right: image + stats overlay ── */}
            <div className="relative hidden lg:block bg-slate-100">
              <div className="absolute inset-0">
                <Image
                  src="/assets/newsletter-students.png"
                  alt="Students studying"
                  fill
                  className="object-cover"
                />
                {/* Subtle overlay to make image blend better in a professional setting */}
                <div className="absolute inset-0 bg-indigo-900/30 mix-blend-multiply" />
              </div>

              {/* Stats bar pinned at bottom */}
              <div className="absolute bottom-0 left-0 right-0 bg-slate-900/40 backdrop-blur-md border-t border-white/10">
                <div className="grid grid-cols-4 divide-x divide-white/10">
                  {stats.map((s, i) => (
                    <div key={i} className="flex flex-col items-center py-6 gap-2">
                      <div className="p-2 bg-white/10 rounded-lg border border-white/5">
                        {s.icon}
                      </div>
                      <p className="text-lg font-normal text-white leading-none mt-1">{s.value}</p>
                      <p className="text-[10px] font-normal text-white/70 uppercase tracking-wider text-center">{s.label}</p>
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
