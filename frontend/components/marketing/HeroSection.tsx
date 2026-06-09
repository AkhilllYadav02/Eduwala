'use client';

import { Button } from '@/components/ui/button';
import Image from 'next/image';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { fadeInUp, staggerContainer, fadeIn } from '@/lib/animations';
import { useState, useEffect } from 'react';
import { Search, Zap, Users, Target, Compass } from 'lucide-react';
import publicService from '@/services/public.service';
import { useRouter } from 'next/navigation';
import { Input } from '@/components/ui/input';

export function HeroSection({ initialSettings }: { initialSettings?: any }) {
  const router = useRouter();
  const [isMounted, setIsMounted] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [settings, setSettings] = useState({
    heading: 'Career Confusion Ends Here',
    text: `Confused about your future? EduWala uses AI to analyze your skills, interests, and goals to provide personalized career guidance. Get expert counseling and confidently choose the right career path.`,
  });

  useEffect(() => {
    setIsMounted(true);
    // If we already have initial settings and it's not a fresh mount, we can skip
    if (initialSettings?.LANDING_LOGO_URL) return;

    const fetchSettings = async () => {
      try {
        const data = await publicService.getLandingSettings();
        // Logo and other settings still come from DB, but heading/text are code-driven
      } catch (error) {
        console.error('Hero: Failed to fetch settings', error);
      }
    };
    fetchSettings();
  }, [initialSettings?.LANDING_LOGO_URL]);

  return (
    <section className="relative pt-12 pb-16 md:pt-16 md:pb-20 overflow-hidden bg-background">
      {/* Background Blobs */}
      <motion.div
        variants={fadeIn}
        initial="initial"
        animate="animate"
        className="absolute top-0 left-0 -translate-x-1/2 -translate-y-1/2 w-[300px] h-[300px] rounded-full bg-primary/10 blur-3xl"
      />
      <motion.div
        variants={fadeIn}
        initial="initial"
        animate="animate"
        className="absolute top-0 right-0 translate-x-1/4 -translate-y-1/4 w-[400px] h-[400px] rounded-full bg-accent/10 blur-3xl"
      />

      <motion.div
        variants={staggerContainer}
        initial="hidden"
        animate="show"
        className="container relative z-10 grid gap-8 lg:grid-cols-2 lg:items-center"
      >
        <div className="space-y-6 text-center sm:text-left max-w-2xl mx-auto sm:mx-0">
          <motion.h1
            variants={fadeInUp}
            className="text-3xl font-black tracking-tight md:text-4xl text-primary leading-tight"
          >
            {settings.heading}
          </motion.h1>
          <motion.p
            variants={fadeInUp}
            className="max-w-xl mx-auto sm:mx-0 text-muted-foreground text-lg md:text-xl leading-relaxed"
            style={{ whiteSpace: 'pre-line' }}
          >
            {settings.text}
          </motion.p>

          {/* Search Bar */}
          {isMounted && (
            <motion.div
              variants={fadeInUp}
              className="relative max-w-lg mx-auto sm:mx-0 pt-2 pb-4"
            >
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (searchQuery.trim()) {
                    router.push(
                      `/courses?search=${encodeURIComponent(searchQuery.trim())}`,
                    );
                  }
                }}
                className="relative group"
              >
                <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none">
                  <Search
                    size={20}
                    className="text-muted-foreground group-focus-within:text-primary transition-colors"
                  />
                </div>
                <Input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search careers, courses, or skills..."
                  className="w-full h-14 pl-12 pr-32 rounded-2xl bg-white border-2 border-gray-100 focus:border-primary/20 focus:ring-4 focus:ring-primary/5 shadow-xl shadow-[rgba(0,0,0,0.05)] text-base font-medium transition-all"
                />
                <Button
                  type="submit"
                  className="absolute right-2 top-2 bottom-2 px-6 rounded-xl bg-primary hover:bg-primary/90 text-white font-bold text-sm shadow-lg shadow-primary/20 transition-all hover:scale-[1.02] active:scale-95"
                >
                  Search
                </Button>
              </form>
            </motion.div>
          )}

          <motion.div
            variants={fadeInUp}
            className="hidden sm:flex flex-row gap-4 justify-center sm:justify-start"
          >
            {/* Mock test button hidden temporarily
                        <Link href="/mock-test">
                            <Button className="w-full sm:w-auto rounded-lg px-6 h-12 bg-accent hover:bg-accent-hover text-white font-bold text-sm shadow-xl shadow-[rgba(0,208,132,0.35)] transition-all">
                                Start Free Assessment
                            </Button>
                        </Link>
                        */}
            <motion.div
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.97 }}
              animate={{
                boxShadow: [
                  '0 0 0 0px rgba(70,53,177,0.55)',
                  '0 0 0 9px rgba(70,53,177,0)',
                ],
              }}
              transition={{
                boxShadow: { repeat: Infinity, duration: 1.7, ease: 'easeOut' },
                scale: { type: 'spring', stiffness: 300, damping: 20 },
              }}
              className="rounded-lg"
            >
              <Link href="/courses">
                <Button className="w-full sm:w-auto rounded-lg px-6 h-12 font-bold text-sm bg-primary text-white shadow-lg shadow-primary/30 relative overflow-hidden group">
                  <span className="relative z-10">Explore Career Courses</span>
                  <span className="relative z-10 ml-2 bg-white/20 text-white px-2 py-0.5 rounded-md text-xs font-black tracking-wide">
                    ₹149
                  </span>
                  {/* shimmer sweep on hover */}
                  <span className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 bg-gradient-to-r from-transparent via-white/20 to-transparent" />
                </Button>
              </Link>
            </motion.div>
            {/* <Link href="/contact">
              <Button
                variant="ghost"
                className="w-full sm:w-auto rounded-lg px-6 h-12 font-bold text-primary border border-primary/30 hover:bg-primary/10 hover:text-primary-foreground transition-all text-sm flex items-center gap-2"
              >
                Talk to an Expert
              </Button>
            </Link> */}
          </motion.div>

          {/* Partners Logo Marquee - Just Below Button */}
          <motion.div
            variants={fadeInUp}
            className="w-full max-w-2xl mx-auto sm:mx-0 pt-6"
          >
            <p className="text-xs text-muted-foreground mb-3 text-center sm:text-left">
              Trusted by leading organizations
            </p>
            <div className="relative overflow-hidden rounded-lg border border-primary/10 bg-primary/1 py-4 px-4">
              <div 
                dangerouslySetInnerHTML={{
                  __html: `
                    <marquee behavior="scroll" direction="left" scrollamount="2" style="display: flex; gap: 2rem;">
                      <div style="display: flex; gap: 2rem; align-items: center;">
                        <img src="/partners/amrita-online-ahead-logo.webp" alt="Amrita Online Ahead" style="width: 96px; height: 48px; object-fit: contain;" />
                        <img src="/partners/atlas-skilltech-university-logo.webp" alt="Atlas Skilltech University" style="width: 96px; height: 48px; object-fit: contain;" />
                        <img src="/partners/bimtech-logo-with-upgrad.webp" alt="BIMtech Logo with Upgrad" style="width: 96px; height: 48px; object-fit: contain;" />
                        <img src="/partners/chandigarh-online-university-logo.webp" alt="Chandigarh University" style="width: 96px; height: 48px; object-fit: contain;" />
                        <img src="/partners/datta-meghe-institute-of-higher-education-online-logo.webp" alt="Datta Meghe Institute of Higher Education Online Logo" style="width: 96px; height: 48px; object-fit: contain;" />
                        <img src="/partners/deakin-business-school-logo-with-upgrad.webp" alt="Deakin Business School Logo with Upgrad" style="width: 96px; height: 48px; object-fit: contain;" />
                        <img src="/partners/dy-patil-vidyapeeth-university-online.webp" alt="Dy Patil Vidyapeeth University Online" style="width: 96px; height: 48px; object-fit: contain;" />
                        <img src="/partners/GLA-University-Online-logo.webp" alt="GLA University Online Logo" style="width: 96px; height: 48px; object-fit: contain;" />
                        <img src="/partners/graphics-era-online-logo.webp" alt="Graphics Era Online Logo" style="width: 96px; height: 48px; object-fit: contain;" />
                        <img src="/partners/ignou-logo.webp" alt="Ignou Logo" style="width: 96px; height: 48px; object-fit: contain;" />
                        <img src="/partners/iim-raipur.webp" alt="IIM Raipur" style="width: 96px; height: 48px; object-fit: contain;" />
                        <img src="/partners/Jain-University-logo.webp" alt="Jain University Logo" style="width: 96px; height: 48px; object-fit: contain;" />
                      </div>
                    </marquee>
                    <marquee behavior="scroll" direction="right" scrollamount="2" style="display: flex; gap: 2rem;">
                      <div style="display: flex; gap: 2rem; align-items: center;">
                        <img src="/partners/Lovely-Professional-University-Online-logo.webp" alt="Lovely-Professional-University-Online-logo.webp" style="width: 96px; height: 48px; object-fit: contain;" />
                        <img src="/partners/Maharishi-Markandeshwar-Deemed-to-be-University-logo.webp" alt="Maharishi-Markandeshwar-Deemed-to-be-University-logo.webp" style="width: 96px; height: 48px; object-fit: contain;" />
                        <img src="/partners/manipal-online-university-logo.webp" alt="manipal-online-university-logo.webp" style="width: 96px; height: 48px; object-fit: contain;" />
                        <img src="/partners/online-chitkara-university-logo.webp" alt="online-chitkara-university-logo.webp" style="width: 96px; height: 48px; object-fit: contain;" />
                        <img src="/partners/parul-university-logo.webp" alt="parul-university-logo.webp" style="width: 96px; height: 48px; object-fit: contain;" />
                        <img src="/partners/sastra-online-university-with-tcs-logo.webp" alt="sastra-online-university-with-tcs-logo.webp" style="width: 96px; height: 48px; object-fit: contain;" />
                        <img src="/partners/shoolini-university-online-logo.webp" alt="shoolini-university-online-logo.webp" style="width: 96px; height: 48px; object-fit: contain;" />
                        <img src="/partners/svg-university-logo.webp" alt="svg-university-logo.webp" style="width: 96px; height: 48px; object-fit: contain;" />
                        <img src="/partners/Symbiosis-SCDL-logo.webp" alt="Symbiosis-SCDL-logo.webp" style="width: 96px; height: 48px; object-fit: contain;" />
                        <img src="/partners/UPES-University-logo.webp" alt="UPES-University-logo.webp" style="width: 96px; height: 48px; object-fit: contain;" />
                        <img src="/partners/uttaranchal-online-university-logo.webp" alt="uttaranchal-online-university-logo.webp" style="width: 96px; height: 48px; object-fit: contain;" />
                        <img src="/partners/Vignans-Foundation-For-Science-Technology-And-Research-logo.webp" alt="Vignans-Foundation-For-Science-Technology-And-Research-logo.webp" style="width: 96px; height: 48px; object-fit: contain;" />
                      </div>
                    </marquee>
                  `
                }}
              />
            </div>
          </motion.div>

          <motion.div
            variants={fadeInUp}
            className="flex flex-wrap items-center justify-center sm:justify-start gap-4 pt-4"
          >
            <div className="flex -space-x-3">
              {[
                '/assets/avatars/user-1.jpg',
                '/assets/avatars/user-2.jpg',
                '/assets/avatars/user-3.jpg',
                '/assets/avatars/user-4.jpg',
              ].map((src, i) => (
                <div
                  key={i}
                  className="h-8 w-8 rounded-full border-2 border-white overflow-hidden relative shadow-sm"
                  style={{ backgroundColor: 'var(--color-muted)' }}
                >
                  <Image
                    src={src}
                    alt={`User ${i + 1}`}
                    fill
                    sizes="32px"
                    className="object-cover"
                  />
                </div>
              ))}
            </div>
            <div className="text-xs font-medium text-primary">
              <span className="font-bold">Launching May 15, 2026</span>
            </div>
          </motion.div>
        </div>

        <motion.div
          variants={fadeInUp}
          className="relative mx-auto lg:ml-auto w-full max-w-md lg:max-w-lg"
        >
          <div className="relative">
            {/* Main background card */}
            <div
              className="relative w-full aspect-square md:aspect-[4/5] rounded-[32px] border border-[rgba(70,53,177,0.15)] overflow-hidden"
              style={{ backgroundColor: 'var(--color-ed-blue-light)' }}
            >
              {/* Blue organic shape */}
              <div className="absolute inset-0 flex items-center justify-center">
                <div
                  className="w-[78%] h-[88%] rounded-[46px] -rotate-[15deg] shadow-[0_30px_80px_rgba(0,0,0,0.25)]"
                  style={{
                    background:
                      'linear-gradient(135deg, var(--color-ed-blue-primary), var(--color-ed-accent-vibrant))',
                  }}
                ></div>
              </div>

              {/* Student image */}
              <div className="absolute inset-0 z-10 flex items-center justify-center">
                <div className="relative w-[85%] h-[85%] -translate-y-[5%]">
                  <Image
                    src="/assets/eduwala_her.jpeg"
                    alt="Student"
                    fill
                    className="object-contain"
                    loading="eager"
                    priority
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                  />
                </div>
              </div>
            </div>

            {/* Floating UI Elements */}

            {/* Lightning Icon */}
            <div
              className="absolute -top-5 -right-5 h-14 w-14 rounded-xl flex items-center justify-center z-20 shadow-[0_25px_70px_rgba(0,0,0,0.25)]"
              style={{ backgroundColor: 'var(--color-ed-green-light)' }}
            >
              <svg
                className="h-7 w-7 text-[var(--color-ed-green-growth)]"
                fill="currentColor"
                viewBox="0 0 24 24"
              >
                <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />
              </svg>
            </div>

            {/* Book Icon */}
            <div
              className="absolute top-1/2 -left-5 transform -translate-y-1/2 h-14 w-14 rounded-xl flex items-center justify-center z-20 shadow-[0_20px_60px_rgba(0,0,0,0.25)]"
              style={{ backgroundColor: 'var(--color-ed-blue-light)' }}
            >
              <svg
                className="h-7 w-7 text-[var(--color-ed-blue-primary)]"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"
                />
              </svg>
            </div>

            {/* Users Badge */}
            {/* <div
              className="absolute top-20 -right-5 rounded-xl flex items-center gap-4 border border-white/20 shadow-2xl z-20 px-3 py-2"
              style={{ backgroundColor: 'rgba(255, 255, 255, 0.96)' }}
            >
              <div
                className="flex-shrink-0 h-10 w-10 rounded-lg flex items-center justify-center text-sm font-bold"
                style={{
                  backgroundColor: 'var(--color-ed-green-light)',
                  color: 'var(--color-ed-green-growth)',
                }}
              >
                5K+
              </div>
              <div className="space-y-1">
                <p className="text-[10px] uppercase tracking-wider text-muted-foreground">
                  Users
                </p>
                <p className="text-sm font-bold text-primary">Happy Students</p>
              </div>
            </div> */}

            {/* Tutors Badge */}
            {/* <div
              className="absolute bottom-20 -left-5 rounded-xl flex items-center gap-4 border border-white/20 shadow-2xl z-20 px-3 py-2"
              style={{ backgroundColor: 'rgba(255, 255, 255, 0.96)' }}
            >
              <div
                className="flex-shrink-0 h-10 w-10 rounded-lg flex items-center justify-center text-sm font-bold"
                style={{
                  backgroundColor: 'var(--color-ed-blue-light)',
                  color: 'var(--color-ed-blue-primary)',
                }}
              >
                10+
              </div>
              <div className="space-y-1">
                <p className="text-[10px] uppercase tracking-wider text-muted-foreground">
                  Experts
                </p>
                <p className="text-sm font-bold text-primary">Career Mentors</p>
              </div>
            </div> */}
          </div>
        </motion.div>
      </motion.div>

      
      
    </section>
  );
}