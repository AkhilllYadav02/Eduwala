'use client';

import Link from 'next/link';
import Image from 'next/image';
import logo from '@/public/logo.png';
import { Linkedin, Instagram, Youtube, Twitter, Mail, Phone, MapPin, ChevronRight, CheckCircle } from 'lucide-react';
import { FormEvent, useState } from 'react';
import publicService from '@/services/public.service';

const socials = [
  { icon: Linkedin, href: 'https://linkedin.com/company/eduwala', label: 'LinkedIn' },
  { icon: Instagram, href: 'https://www.instagram.com/eduw.ala/', label: 'Instagram' },
  { icon: Youtube, href: 'https://youtube.com/@eduwala', label: 'YouTube' },
  { icon: Twitter, href: 'https://twitter.com/eduwala', label: 'Twitter' },
];

const stats = [
  {
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
        <path d="M22 10v6M2 10l10-5 10 5-10 5z" stroke="#4f46e5" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M6 12v5c3 3 9 3 12 0v-5" stroke="#4f46e5" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
    value: '3 Core',
    label: 'Courses',
  },
  {
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
        <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" stroke="#4f46e5" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="9" cy="7" r="4" stroke="#4f46e5" strokeWidth="2" />
        <path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" stroke="#4f46e5" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
    value: '200+',
    label: 'Students Guided',
  },
  {
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
        <circle cx="12" cy="12" r="10" stroke="#4f46e5" strokeWidth="2" />
        <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" stroke="#4f46e5" strokeWidth="2" />
        <path d="M2 12h20" stroke="#4f46e5" strokeWidth="2" />
      </svg>
    ),
    value: 'Career Support',
    label: 'Support',
    highlight: true,
  },
];

const platformLinks = [
  { label: 'Course Catalog', href: '/courses' },
  { label: 'Free Tools', href: '/tools' },
  { label: 'Study Roadmaps', href: '/roadmaps' },
  { label: 'Skill Tests', href: '/skill-tests' },
  { label: 'Scholarships', href: '/scholarships' },
  { label: 'Study Abroad', href: '/studyroadway' },
];

const servicesLinks = [
  { label: 'Career Counseling', href: '/counselling' },
  { label: 'Resume Review', href: '/resume' },
  { label: 'Mock Interviews', href: '/mock-interviews' },
  { label: 'College Shortlisting', href: '/college-shortlisting' },
  { label: 'Profile Evaluation', href: '/profile-evaluation' },
  { label: 'Mentor Connect', href: '/mentors' },
];

const companyLinks = [
  { label: 'About Us', href: '/about' },
  { label: 'Careers', href: '/careers' },
  { label: 'Our Mentors', href: '/mentors' },
  { label: 'Contact Us', href: '/contact' },
  { label: 'Press & Media', href: '/press' },
];

const resourcesLinks = [
  { label: 'Blog', href: '/blog' },
  { label: 'Guides & Articles', href: '/guides' },
  { label: 'Events & Webinars', href: '/events' },
  { label: 'FAQ', href: '/faq' },
  { label: 'Terms of Service', href: '/terms' },
  { label: 'Privacy Policy', href: '/privacy' },
];

const popularCourses = [
  'Data Science',
  'Cyber Security',
  'AI & Machine Learning',
  'Digital Marketing',
  'Project Management',
  'Business Analytics',
];

const trustedItems = [
  {
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
        <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" stroke="#4f46e5" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="9" cy="7" r="4" stroke="#4f46e5" strokeWidth="2" />
        <path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" stroke="#4f46e5" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
    title: 'Students Across India',
    sub: '200+ learners guided',
  },
  {
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" stroke="#4f46e5" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="12" cy="7" r="4" stroke="#4f46e5" strokeWidth="2" />
      </svg>
    ),
    title: 'Industry Counsellors',
    sub: '50+ Expert Counsellors',
  },
  {
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
        <circle cx="12" cy="8" r="6" stroke="#4f46e5" strokeWidth="2" />
        <path d="M15.477 12.89L17 22l-5-3-5 3 1.523-9.11" stroke="#4f46e5" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
    title: 'Certified Counselors',
    sub: 'Experienced career experts',
  },
];

function NavLinkItem({ label, href }: { label: string; href: string }) {
  return (
    <li>
      <Link href={href} className="flex items-center gap-2 text-sm text-gray-500 hover:text-indigo-600 transition-colors group">
        <ChevronRight className="w-3.5 h-3.5 text-gray-300 group-hover:text-indigo-400 flex-shrink-0" />
        {label}
      </Link>
    </li>
  );
}

export function Footer() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const handleNewsletterSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!email || !/^\S+@\S+\.\S+$/.test(email)) {
      setMessage({ type: 'error', text: 'Please enter a valid email address.' });
      return;
    }
    setLoading(true);
    setMessage(null);
    try {
      await publicService.subscribeToNewsletter(email);
      setMessage({ type: 'success', text: 'Subscribed! Thank you.' });
      setEmail('');
    } catch (error: any) {
      if (error?.response?.status === 409) {
        setMessage({ type: 'success', text: 'You are already subscribed!' });
      } else {
        setMessage({ type: 'error', text: 'Could not subscribe. Please try again.' });
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <footer className="bg-white border-t border-gray-100">

      {/* ── TOP: Brand + 4 link columns ── */}
      <div className="container max-w-7xl mx-auto px-4 md:px-8 py-14">
        <div className="grid grid-cols-2 md:grid-cols-6 gap-x-4 gap-y-10 md:gap-10">

          {/* Brand */}
          <div className="col-span-2 md:col-span-2 flex flex-col gap-5">
            <Link href="/" className="flex items-center">
              <div className="relative h-9 w-32">
                <Image src={logo} alt="EduWala Logo" fill className="object-contain object-left" />
              </div>
            </Link>
            <p className="text-sm text-gray-500 leading-relaxed max-w-xs">
              AI-powered career guidance helping students choose the right course, college, and career path.
            </p>

            <div className="space-y-3">
              {stats.map((s, i) => (
                <div key={i} className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-indigo-50 flex items-center justify-center flex-shrink-0">
                    {s.icon}
                  </div>
                  <div>
                    <p className={`text-sm font-normal leading-tight ${s.highlight ? 'text-indigo-600' : 'text-indigo-600'}`}>{s.value}</p>
                    <p className="text-xs text-gray-400">{s.label}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex gap-2">
              {socials.map(({ icon: Icon, href, label }) => (
                <a
                  key={label}
                  href={href}
                  aria-label={label}
                  className="w-9 h-9 rounded-lg border border-gray-200 flex items-center justify-center hover:bg-indigo-600 hover:border-indigo-600 group transition-all"
                >
                  <Icon className="w-4 h-4 text-gray-500 group-hover:text-white transition-colors" />
                </a>
              ))}
            </div>
          </div>

          {/* Platform */}
          <div>
            <h3 className="text-[11px] font-normal text-indigo-600 uppercase tracking-widest mb-5">Platform</h3>
            <ul className="space-y-2.5">{platformLinks.map(l => <NavLinkItem key={l.href} {...l} />)}</ul>
          </div>

          {/* Services */}
          <div>
            <h3 className="text-[11px] font-normal text-indigo-600 uppercase tracking-widest mb-5">Services</h3>
            <ul className="space-y-2.5">{servicesLinks.map(l => <NavLinkItem key={l.href} {...l} />)}</ul>
          </div>

          {/* Company */}
          <div>
            <h3 className="text-[11px] font-normal text-indigo-600 uppercase tracking-widest mb-5">Company</h3>
            <ul className="space-y-2.5">{companyLinks.map(l => <NavLinkItem key={l.href} {...l} />)}</ul>
          </div>

          {/* Resources */}
          <div>
            <h3 className="text-[11px] font-normal text-indigo-600 uppercase tracking-widest mb-5">Resources</h3>
            <ul className="space-y-2.5">{resourcesLinks.map(l => <NavLinkItem key={l.href} {...l} />)}</ul>
          </div>

        </div>
      </div>

      {/* ── MIDDLE: Newsletter · Contact · Popular Courses · Trusted By ── */}
      <div className="border-t border-gray-100">
        <div className="container max-w-7xl mx-auto px-4 md:px-8 py-10">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-0 divide-y md:divide-y-0 md:divide-x divide-gray-100">

            {/* Newsletter */}
            <div className="pb-8 md:pb-0 md:pr-8">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-xl bg-indigo-50 flex items-center justify-center flex-shrink-0">
                  <Mail className="w-5 h-5 text-indigo-500" />
                </div>
                <h4 className="text-[11px] font-normal text-indigo-600 uppercase tracking-widest leading-tight">Get Career Insights Weekly</h4>
              </div>
              <p className="text-sm text-gray-500 mb-4 leading-relaxed">
                Receive the latest updates on career trends, scholarships, study abroad opportunities, and industry insights.
              </p>
              <form onSubmit={handleNewsletterSubmit} className="space-y-2">
                <div className="flex gap-2">
                  <input
                    type="email"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    disabled={loading}
                    placeholder="Your email address"
                    className="flex-1 bg-white border border-gray-200 rounded-lg px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-indigo-200 transition-all placeholder:text-gray-400 min-w-0"
                  />
                  <button
                    type="submit"
                    disabled={loading}
                    className="px-4 py-2.5 text-white text-sm font-normal rounded-lg transition-opacity hover:opacity-90 disabled:opacity-50 whitespace-nowrap flex-shrink-0"
                    style={{ background: '#4f46e5' }}
                  >
                    {loading ? '...' : 'Subscribe'}
                  </button>
                </div>
                {message ? (
                  <p className={`text-xs ${message.type === 'success' ? 'text-green-600' : 'text-red-500'}`}>{message.text}</p>
                ) : (
                  <div className="flex items-center gap-1.5 text-gray-400 text-xs">
                    <CheckCircle className="w-3.5 h-3.5 text-green-500 flex-shrink-0" />
                    No spam. Unsubscribe anytime.
                  </div>
                )}
              </form>
            </div>

            {/* Contact Us */}
            <div className="py-8 md:py-0 md:px-8">
              <div className="flex items-center gap-3 mb-5">
                <div className="w-10 h-10 rounded-xl bg-indigo-50 flex items-center justify-center flex-shrink-0">
                  <Phone className="w-5 h-5 text-indigo-500" />
                </div>
                <h4 className="text-[11px] font-normal text-indigo-600 uppercase tracking-widest">Contact Us</h4>
              </div>
              <ul className="space-y-4">
                <li className="flex items-start gap-3">
                  <Mail className="w-4 h-4 text-gray-400 mt-0.5 flex-shrink-0" />
                  <a href="mailto:support@eduwala.in" className="text-sm text-gray-600 hover:text-indigo-600 transition-colors">support@eduwala.in</a>
                </li>
                <li className="flex items-start gap-3">
                  <Phone className="w-4 h-4 text-gray-400 mt-0.5 flex-shrink-0" />
                  <a href="tel:+918299659968" className="text-sm text-gray-600 hover:text-indigo-600 transition-colors">+91 82996 59968</a>
                </li>
                <li className="flex items-start gap-3">
                  <MapPin className="w-4 h-4 text-gray-400 mt-0.5 flex-shrink-0" />
                  <span className="text-sm text-gray-600">Lucknow, Uttar Pradesh,<br />India</span>
                </li>
              </ul>
              <p className="text-xs text-gray-400 mt-5 border-t border-gray-100 pt-4">Mon - Sat: 9:30 AM - 6:30 PM</p>
            </div>

            {/* Popular Courses */}
            <div className="py-8 md:py-0 md:px-8">
              <div className="flex items-center gap-3 mb-5">
                <div className="w-10 h-10 rounded-xl bg-indigo-50 flex items-center justify-center flex-shrink-0">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" stroke="#4f46e5" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </div>
                <h4 className="text-[11px] font-normal text-indigo-600 uppercase tracking-widest">Popular Courses</h4>
              </div>
              <ul className="space-y-2.5">
                {popularCourses.map(course => (
                  <li key={course}>
                    <Link href="/courses" className="flex items-center gap-2 text-sm text-gray-500 hover:text-indigo-600 transition-colors group">
                      <ChevronRight className="w-3.5 h-3.5 text-gray-300 group-hover:text-indigo-400 flex-shrink-0" />
                      {course}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Trusted By */}
            <div className="pt-8 md:pt-0 md:pl-8">
              <div className="flex items-center gap-3 mb-5">
                <div className="w-10 h-10 rounded-xl bg-indigo-50 flex items-center justify-center flex-shrink-0">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" stroke="#4f46e5" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    <path d="M9 12l2 2 4-4" stroke="#4f46e5" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </div>
                <h4 className="text-[11px] font-normal text-indigo-600 uppercase tracking-widest">Trusted By</h4>
              </div>
              <div className="space-y-3">
                {trustedItems.map((t, i) => (
                  <div key={i} className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-indigo-50 flex items-center justify-center flex-shrink-0">
                      {t.icon}
                    </div>
                    <div>
                      <p className="text-sm font-normal text-gray-800">{t.title}</p>
                      <p className="text-xs text-gray-400">{t.sub}</p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Rating badge */}
              <div className="mt-4 flex items-center gap-3 bg-amber-50 border border-amber-100 rounded-xl px-4 py-3">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
                  <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" fill="#facc15" stroke="#facc15" strokeWidth="1.5" />
                </svg>
                <div>
                  <div className="flex items-center gap-1">
                    <span className="font-normal text-gray-800 text-sm">4.8/5</span>
                    <div className="flex">
                      {[1, 2, 3, 4, 5].map(i => (
                        <svg key={i} width="13" height="13" viewBox="0 0 24 24" fill="none">
                          <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" fill="#facc15" stroke="#facc15" strokeWidth="1.5" />
                        </svg>
                      ))}
                    </div>
                  </div>
                  <p className="text-xs text-gray-400">Rated by our students</p>
                </div>
              </div>
            </div>

          </div>
        </div>
      </div>

      {/* ── BOTTOM BAR ── */}
      <div style={{ background: '#0f172a' }}>
        <div className="container max-w-7xl mx-auto px-4 md:px-8 py-4 flex flex-col md:flex-row items-center justify-between gap-4 text-center md:text-left">
          <p className="text-xs text-gray-400">© {new Date().getFullYear()} EduWala. All rights reserved.</p>
          <div className="flex items-center gap-3 text-xs text-gray-400 flex-wrap justify-center">
            <Link href="/privacy" className="hover:text-white transition-colors">Privacy Policy</Link>
            <span className="text-gray-600">|</span>
            <Link href="/terms" className="hover:text-white transition-colors">Terms of Service</Link>
            <span className="text-gray-600">|</span>
            <Link href="/cookies" className="hover:text-white transition-colors">Cookie Policy</Link>
            <span className="text-gray-600">|</span>
            <Link href="/sitemap" className="hover:text-white transition-colors">Sitemap</Link>
          </div>
          <p className="text-xs text-gray-400 flex items-center gap-1">
            Made with <span className="text-red-400">❤</span> for learners worldwide
          </p>
        </div>
      </div>

    </footer>
  );
}
