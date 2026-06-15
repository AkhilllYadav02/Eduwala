'use client';

import { Button } from '@/components/ui/button';
import Image from 'next/image';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { fadeInUp, staggerContainer, fadeIn } from '@/lib/animations';
import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { Search, Users, BookOpen, Briefcase, Star, X } from 'lucide-react';
import publicService from '@/services/public.service';
import contactService from '@/services/contact.service';
import { useRouter } from 'next/navigation';
import { Input } from '@/components/ui/input';

const POPULAR_SEARCHES = [
  'Data Scientist',
  'UI/UX Designer',
  'MBA',
  'AI Engineer',
  'Digital Marketing',
];

// const STATS = [
//   { icon: Users,    value: '50,000+', label: 'Students Guided' },
//   { icon: BookOpen, value: '1,200+',  label: 'Courses Available' },
//   { icon: Briefcase,value: '500+',    label: 'Career Paths' },
//   { icon: Star,     value: '95%',     label: 'Satisfaction Rate' },
// ];

const CAREER_MATCHES = [
  {
    title: 'Data Scientist',
    badge: 'High Growth',
    badgeColor: 'text-green-600',
    salary: '₹8L – ₹18L',
    bgColor: 'bg-indigo-100',
    icon: (
      <svg className="h-6 w-6 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
      </svg>
    ),
  },
  {
    title: 'Product Manager',
    badge: 'High Demand',
    badgeColor: 'text-green-600',
    salary: '₹12L – ₹24L',
    bgColor: 'bg-green-100',
    icon: (
      <svg className="h-6 w-6 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
      </svg>
    ),
  },
  {
    title: 'UI / UX Designer',
    badge: 'Creative Field',
    badgeColor: 'text-orange-500',
    salary: '₹6L – ₹14L',
    bgColor: 'bg-orange-100',
    icon: (
      <svg className="h-6 w-6 text-orange-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
      </svg>
    ),
  },
];

export function HeroSection({ initialSettings }: { initialSettings?: any }) {
  const router = useRouter();
  const [isMounted, setIsMounted] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [showCareerForm, setShowCareerForm] = useState(false);
  const [formData, setFormData] = useState({ name: '', email: '', phone: '' });

  useEffect(() => {
    setIsMounted(true);
    if (initialSettings?.LANDING_LOGO_URL) return;
    const fetchSettings = async () => {
      try {
        await publicService.getLandingSettings();
      } catch (error) {
        console.error('Hero: Failed to fetch settings', error);
      }
    };
    fetchSettings();
  }, [initialSettings?.LANDING_LOGO_URL]);

  return (
    <section className="relative pt-10 pb-0 overflow-hidden bg-[#f4f4fb]">
      {/* Soft background blobs */}
      <motion.div
        variants={fadeIn}
        initial="initial"
        animate="animate"
        className="absolute top-0 left-0 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] rounded-full bg-primary/8 blur-3xl pointer-events-none"
      />
      <motion.div
        variants={fadeIn}
        initial="initial"
        animate="animate"
        className="absolute bottom-0 right-1/3 w-[500px] h-[500px] rounded-full bg-primary/5 blur-3xl pointer-events-none"
      />

      <motion.div
        variants={staggerContainer}
        initial="hidden"
        animate="show"
        className="container relative z-10 grid gap-8 lg:grid-cols-2 lg:items-start"
      >
        {/* ── LEFT COLUMN ── */}
        <div className="space-y-5 pt-6 pb-10 text-left max-w-xl">
          {/* Heading */}
          <motion.div variants={fadeInUp}>
            <h1 className="text-5xl font-black tracking-tight md:text-6xl leading-[1.1] text-gray-900">
              Career Confusion
              <br />
              <span className="text-primary">Ends Here</span>
            </h1>
            {/* Wavy underline SVG */}
            <svg
              className="mt-2 ml-1"
              width="120"
              height="12"
              viewBox="0 0 120 12"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M2 9 C20 3, 40 13, 60 7 C80 1, 100 11, 118 5"
                stroke="#6C63FF"
                strokeWidth="2.5"
                strokeLinecap="round"
                fill="none"
              />
            </svg>
          </motion.div>

          {/* Subtitle */}
          <motion.p
            variants={fadeInUp}
            className="text-gray-500 text-base md:text-lg leading-relaxed"
          >
            Discover the right career path, top courses
            <br />
            and opportunities that match your interests,
            <br />
            skills and goals.
          </motion.p>

          {/* CTA Buttons */}
          <motion.div
            variants={fadeInUp}
            className="flex flex-col sm:flex-row gap-3"
          >
            <motion.div
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              animate={{
                boxShadow: [
                  '0 0 0 0px rgba(99,80,230,0.5)',
                  '0 0 0 10px rgba(99,80,230,0)',
                ],
              }}
              transition={{
                boxShadow: { repeat: Infinity, duration: 1.8, ease: 'easeOut' },
                scale: { type: 'spring', stiffness: 300, damping: 20 },
              }}
              className="rounded-xl"
            >
              <Button onClick={() => setShowCareerForm(true)} className="rounded-xl px-7 h-13 bg-primary hover:bg-primary/90 text-white font-bold text-sm shadow-lg shadow-primary/30 flex items-center gap-2 relative overflow-hidden group">
                <Search size={16} className="relative z-10" />
                <span className="relative z-10">Click to Career Guidance</span>
                <svg className="relative z-10 ml-1 h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                </svg>
                <span className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 bg-gradient-to-r from-transparent via-white/20 to-transparent" />
              </Button>
            </motion.div>

            <Link href="/courses">
              <Button
                variant="outline"
                className="rounded-xl px-7 h-13 font-bold text-sm border-2 border-gray-200 bg-white hover:border-primary/20 hover:bg-primary/5 text-gray-700 hover:text-primary flex items-center gap-2 transition-all shadow-sm"
              >
                <BookOpen size={16} />
                Explore Courses
              </Button>
            </Link>
          </motion.div>

          {/* Search Bar */}
          {isMounted && (
            <motion.div variants={fadeInUp} className="space-y-2 max-w-lg">
              <div className="relative group">
                <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none">
                  <Search
                    size={18}
                    className="text-gray-400 group-focus-within:text-primary transition-colors"
                  />
                </div>
                <Input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && searchQuery.trim()) {
                      router.push(`/courses?search=${encodeURIComponent(searchQuery.trim())}`);
                    }
                  }}
                  placeholder="Search Careers, courses or skills..."
                  className="w-full h-13 pl-11 pr-28 rounded-2xl bg-white border border-gray-200 focus:border-primary/40 focus:ring-4 focus:ring-primary/8 shadow-sm text-sm text-gray-600 placeholder:text-gray-400 transition-all"
                />
                <Button
                  onClick={() => {
                    if (searchQuery.trim()) {
                      router.push(`/courses?search=${encodeURIComponent(searchQuery.trim())}`);
                    }
                  }}
                  className="absolute right-2 top-2 bottom-2 px-5 rounded-xl bg-primary hover:bg-primary/90 text-white font-bold text-sm transition-all"
                >
                  Search
                </Button>
              </div>

              {/* Popular Searches */}
              <div className="flex flex-wrap items-center gap-x-1.5 gap-y-1">
                <span className="text-xs text-gray-400 font-medium">
                  Popular Searches:
                </span>
                {POPULAR_SEARCHES.map((term, i) => (
                  <span key={term} className="flex items-center gap-x-1.5">
                    <button
                      onClick={() =>
                        router.push(`/courses?search=${encodeURIComponent(term)}`)
                      }
                      className="text-xs text-primary font-semibold hover:underline"
                    >
                      {term}
                    </button>
                    {i < POPULAR_SEARCHES.length - 1 && (
                      <span className="text-gray-300 text-xs">|</span>
                    )}
                  </span>
                ))}
              </div>
            </motion.div>
          )}

          {/* Stats Row */}
          

          {/* Partners Strip */}
          <motion.div variants={fadeInUp} className="pt-2">
            <p className="text-xs text-gray-400 mb-3">
              Trusted by leading organizations
            </p>
            <div className="bg-white rounded-2xl border border-gray-100 py-4 px-4 shadow-sm overflow-hidden">
              <div
                dangerouslySetInnerHTML={{
                  __html: `
                    <marquee behavior="scroll" direction="left" scrollamount="2">
                      <div style="display:flex;gap:2.5rem;align-items:center;">
                        <img src="/partners/GLA-University-Online-logo.webp"                         alt="GLA University"    style="height:40px;width:auto;object-fit:contain;opacity:0.85;" />
                        <img src="/partners/bimtech-logo-with-upgrad.webp"                           alt="upGrad"            style="height:40px;width:auto;object-fit:contain;opacity:0.85;" />
                        <img src="/partners/dy-patil-vidyapeeth-university-online.webp"              alt="DPU Online"        style="height:40px;width:auto;object-fit:contain;opacity:0.85;" />
                        <img src="/partners/datta-meghe-institute-of-higher-education-online-logo.webp" alt="Datta Meghe"   style="height:40px;width:auto;object-fit:contain;opacity:0.85;" />
                        <img src="/partners/deakin-business-school-logo-with-upgrad.webp"            alt="Deakin"            style="height:40px;width:auto;object-fit:contain;opacity:0.85;" />
                        <img src="/partners/chandigarh-online-university-logo.webp"                  alt="Chandigarh Uni"    style="height:40px;width:auto;object-fit:contain;opacity:0.85;" />
                        <img src="/partners/manipal-online-university-logo.webp"                     alt="Manipal Online"    style="height:40px;width:auto;object-fit:contain;opacity:0.85;" />
                        <img src="/partners/Jain-University-logo.webp"                               alt="Jain University"   style="height:40px;width:auto;object-fit:contain;opacity:0.85;" />
                        <img src="/partners/ignou-logo.webp"                                         alt="IGNOU"             style="height:40px;width:auto;object-fit:contain;opacity:0.85;" />
                        <img src="/partners/UPES-University-logo.webp"                               alt="UPES"              style="height:40px;width:auto;object-fit:contain;opacity:0.85;" />
                        <img src="/partners/Symbiosis-SCDL-logo.webp"                                alt="Symbiosis SCDL"    style="height:40px;width:auto;object-fit:contain;opacity:0.85;" />
                      </div>
                    </marquee>
                  `,
                }}
              />
            </div>
          </motion.div>
        </div>

        {/* ── RIGHT COLUMN ── */}
        <div className="relative hidden lg:flex flex-col items-center pt-6 min-h-[620px]">
          {/* Career Matches Card — top right */}
          {/* <motion.div
            variants={fadeInUp}
            className="absolute top-0 right-0 w-[420px] bg-white rounded-3xl shadow-2xl p-6 z-20"
          > */}
            {/* <div className="flex items-center justify-between mb-5">
              <h3 className="text-base font-bold text-gray-900">
                Top Career Matches For You
              </h3>
              <Link href="/careers" className="text-xs text-primary font-semibold hover:underline flex items-center gap-1">
                View All Careers
                <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                </svg>
              </Link>
            </div> */}

            {/* <div className="divide-y divide-gray-50">
              {CAREER_MATCHES.map((career) => (
                <div
                  key={career.title}
                  className="flex items-center gap-4 py-4 first:pt-0 last:pb-0 cursor-pointer hover:bg-gray-50/60 rounded-xl px-2 -mx-2 transition-colors"
                >
                  <div className={`flex-shrink-0 h-12 w-12 rounded-xl ${career.bgColor} flex items-center justify-center`}>
                    {career.icon}
                  </div>
                  <div className="flex-1">
                    <p className="font-bold text-sm text-gray-900">{career.title}</p>
                    <p className={`text-xs font-semibold mt-0.5 ${career.badgeColor}`}>{career.badge}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-black text-primary">{career.salary}</p>
                    <p className="text-xs text-gray-400 mt-0.5">Avg. Salary</p>
                  </div>
                </div>
              ))}
            </div> */}
          {/* </motion.div> */}

          {/* Large purple blob behind students */}
          <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[480px] h-[480px] rounded-full bg-primary/10 blur-0" style={{ borderRadius: '60% 40% 70% 30% / 50% 60% 40% 60%' }} />

          {/* Students image — large, bleeding bottom */}
          <motion.div
            variants={fadeInUp}
            className="absolute bottom-0 left-0 right-0 flex justify-center z-10"
            style={{ height: '520px' }}
          >
            <div className="relative w-full h-full">
              <Image
                src="/assets/eduwala_hero.png"
                alt="Happy Students"
                fill
                className="object-contain object-bottom"
                loading="eager"
                priority
                sizes="50vw"
              />
            </div>
          </motion.div>
        </div>
      </motion.div>

      {/* Career Guidance Booking Modal */}
      {showCareerForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-8"
          >
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-gray-900">Book Career Guidance</h2>
              <button
                onClick={() => setShowCareerForm(false)}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <X size={24} />
              </button>
            </div>

            <form
              onSubmit={async (e) => {
                e.preventDefault();
                try {
                  await contactService.submitMessage({
                    name: formData.name,
                    email: formData.email,
                    subject: 'Career Guidance Request',
                    message: `Phone: ${formData.phone}`,
                  });
                  toast.success('Your request has been submitted successfully!');
                } catch (error) {
                  console.error('Failed to submit career guidance form', error);
                  toast.error('There was an error submitting your request. Please try again later.');
                } finally {
                  setShowCareerForm(false);
                  setFormData({ name: '', email: '', phone: '' });
                }
              }}
              className="space-y-4"
            >
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Full Name
                </label>
                <Input
                  type="text"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  placeholder="Enter your name"
                  required
                  className="w-full h-11 rounded-lg border border-gray-200"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Email Address
                </label>
                <Input
                  type="email"
                  value={formData.email}
                  onChange={(e) =>
                    setFormData({ ...formData, email: e.target.value })
                  }
                  placeholder="Enter your email"
                  required
                  className="w-full h-11 rounded-lg border border-gray-200"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Phone Number
                </label>
                <Input
                  type="tel"
                  value={formData.phone}
                  onChange={(e) =>
                    setFormData({ ...formData, phone: e.target.value })
                  }
                  placeholder="Enter your phone number"
                  required
                  className="w-full h-11 rounded-lg border border-gray-200"
                />
              </div>

              <div className="flex gap-3 pt-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setShowCareerForm(false)}
                  className="flex-1 h-11 rounded-lg border-2 border-gray-200"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  className="flex-1 h-11 rounded-lg bg-primary hover:bg-primary/90 text-white font-bold"
                >
                  Book Now
                </Button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </section>
  );
}