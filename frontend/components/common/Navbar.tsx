'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import {
  Sheet,
  SheetContent,
  SheetTrigger,
  SheetTitle,
  SheetClose,
} from '@/components/ui/sheet';
import { usePathname, useRouter } from 'next/navigation';
import { cn } from '@/lib/utils';
import {
  Menu,
  LayoutDashboard,
  LogOut,
  Search,
  ChevronDown,
  ArrowRight,
  Cpu,
  BarChart2,
  GraduationCap,
  Plane,
} from 'lucide-react';
import { Input } from '@/components/ui/input';
import Image from 'next/image';
import { useSession, signOut } from 'next-auth/react';
import { useState, useEffect } from 'react';
import publicService from '@/services/public.service';
import { resolveImageUrl } from '@/utils/image';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

// Nav items with optional dropdown flag
const navItems = [
  { label: 'Courses', href: '/courses', hasDropdown: true },
  // { label: 'Career Guidance', href: '/career-guidance', hasDropdown: true },
  // { label: 'Study Abroad', href: '/study-abroad', hasDropdown: true },
  { label: 'Blog', href: '/blog', hasDropdown: false },
  { label: 'Institutions', href: '/institutions', hasDropdown: true },
];

// Quick search category chips shown below the search bar
// const quickCategories = [
//   { label: 'AI & ML', icon: Cpu, color: 'text-indigo-500' },
//   { label: 'Data Science', icon: BarChart2, color: 'text-blue-500' },
//   { label: 'MBA', icon: GraduationCap, color: 'text-green-500' },
//   { label: 'Study Abroad', icon: Plane, color: 'text-orange-400' },
// ];

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session, status } = useSession();
  const [scrolled, setScrolled] = useState(false);
  const [logoUrl, setLogoUrl] = useState<string | null>(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('navbar_logo_url') || null;
    }
    return null;
  });
  const [searchQuery, setSearchQuery] = useState('');
  const [showMobileSearch, setShowMobileSearch] = useState(false);

  const isAuthPage =
    pathname?.startsWith('/login') ||
    pathname?.startsWith('/register') ||
    pathname?.startsWith('/institution/login') ||
    pathname?.startsWith('/institution/register');

  const handleSearch = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/courses?search=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  const handleQuickCategory = (label: string) => {
    router.push(`/courses?search=${encodeURIComponent(label)}`);
  };

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);

    const fetchLogo = async () => {
      try {
        const data = await publicService.getLandingSettings();
        if (data.LANDING_LOGO_URL) setLogoUrl(data.LANDING_LOGO_URL);
      } catch (error) {
        console.error('Navbar: Failed to fetch logo', error);
      }
    };
    fetchLogo();

    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  if (isAuthPage) return null;

  return (
    <nav
      className={cn(
        'sticky top-0 z-50 w-full transition-all duration-500 bg-white',
        scrolled
          ? 'border-b border-gray-100 shadow-sm'
          : 'border-b border-gray-100',
      )}
    >
      <div className="container px-4 md:px-6">
        {/* Main navbar row */}
        <div className="flex items-center gap-4 py-3">
          {/* Logo + tagline */}
          <Link href="/" className="flex flex-col items-start flex-shrink-0 mr-2 group">
            <div className="relative h-9 w-32">
              <Image
                src={resolveImageUrl(logoUrl, '/logo.png')}
                alt="EduWala Logo"
                fill
                sizes="128px"
                className="object-contain object-left"
                priority
                unoptimized={logoUrl?.endsWith('.svg')}
              />
            </div>
            <span className="text-[10px] text-gray-400 font-medium tracking-wide mt-0.5 ml-0.5">
              Your Path to Success
            </span>
          </Link>

          {/* Search bar — always visible on desktop */}
          <div className="hidden md:block flex-shrink-0 w-72 lg:w-80">
            <form onSubmit={handleSearch} className="relative group">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search courses, careers, universities..."
                className="pl-10 pr-4 h-11 w-full bg-gray-50 border border-gray-200 focus:bg-white focus:ring-2 focus:ring-indigo-100 focus:border-indigo-300 transition-all rounded-full text-sm"
              />
            </form>
          </div>

          {/* Desktop Nav Links */}
          <div className="hidden md:flex items-center gap-1 flex-1 justify-center">
            {navItems.map((item) => {
              const isActive = pathname === item.href || pathname?.startsWith(item.href + '/');
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    'flex items-center gap-0.5 px-3 py-2 rounded-lg text-sm font-semibold transition-colors whitespace-nowrap',
                    isActive
                      ? 'text-indigo-600'
                      : 'text-gray-700 hover:text-indigo-600 hover:bg-indigo-50/50',
                  )}
                >
                  {item.label}
                  {item.hasDropdown && (
                    <ChevronDown className="h-3.5 w-3.5 text-gray-400 ml-0.5" />
                  )}
                </Link>
              );
            })}
          </div>

          {/* Desktop Auth */}
          <div className="hidden md:flex items-center gap-2 flex-shrink-0">
            {status === 'loading' ? (
              <div className="h-10 w-24 bg-gray-100 animate-pulse rounded-full" />
            ) : session ? (
              <div className="flex items-center gap-3">
                <Link
                  href="/dashboard"
                >
                  <Button
                    size="sm"
                    className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-full px-5 h-10 flex items-center gap-2"
                  >
                    <LayoutDashboard className="h-4 w-4" /> Dashboard
                  </Button>
                </Link>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => signOut()}
                  className="text-gray-400 hover:text-red-500 rounded-full"
                >
                  <LogOut className="h-4 w-4" />
                </Button>
              </div>
            ) : (
              <>
                <Link href="/login">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-gray-700 font-semibold text-sm hover:text-indigo-600 hover:bg-indigo-50 rounded-full px-5 h-10"
                  >
                    Login
                  </Button>
                </Link>
                <Link href="/register">
                  <Button
                    size="sm"
                    className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-full px-5 h-10 flex items-center gap-1.5"
                  >
                    Get Started <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
              </>
            )}
          </div>

          {/* Mobile hamburger & search */}
          <div className="md:hidden ml-auto flex items-center gap-1">
            <Button
              variant="ghost"
              size="icon"
              aria-label="Search"
              className="text-gray-700 hover:bg-gray-100 rounded-xl"
              onClick={() => setShowMobileSearch(!showMobileSearch)}
            >
              <Search className="h-5 w-5" />
            </Button>
            <Sheet>
              <SheetTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label="Menu"
                  className="text-gray-700 hover:bg-gray-100 rounded-xl"
                >
                  <Menu className="h-6 w-6" />
                </Button>
              </SheetTrigger>
              <SheetContent
                side="right"
                aria-describedby={undefined}
                className="flex flex-col gap-0 pt-0 px-0 rounded-l-3xl border-none shadow-2xl overflow-y-auto"
              >
                <SheetTitle className="sr-only">Mobile Menu</SheetTitle>

                {/* Mobile header */}
                <div className="px-6 pt-8 pb-6 border-b border-gray-100">
                  <SheetClose asChild>
                    <Link href="/" className="flex flex-col items-start mb-5">
                      <div className="relative h-9 w-32">
                        <Image
                          src={resolveImageUrl(logoUrl, '/logo.png')}
                          alt="EduWala Logo"
                          fill
                          sizes="128px"
                          className="object-contain object-left"
                          unoptimized={logoUrl?.endsWith('.svg')}
                        />
                      </div>
                      <span className="text-[10px] text-gray-400 font-medium tracking-wide mt-0.5">
                        Your Path to Success
                      </span>
                    </Link>
                  </SheetClose>

                  {/* Mobile search */}
                  <form onSubmit={handleSearch} className="relative">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <Input
                      type="search"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search courses, careers..."
                      className="pl-10 pr-4 h-11 w-full bg-gray-50 border border-gray-200 rounded-full text-sm"
                    />
                  </form>

                  {/* Quick category chips — mobile */}
                  {/* <div className="flex flex-wrap gap-2 mt-3">
                    {quickCategories.map(({ label, icon: Icon, color }) => (
                      <button
                        key={label}
                        onClick={() => handleQuickCategory(label)}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-gray-50 border border-gray-200 text-xs font-semibold text-gray-600 hover:border-indigo-300 hover:text-indigo-600 transition-colors"
                      >
                        <Icon className={cn('h-3 w-3', color)} />
                        {label}
                      </button>
                    ))}
                  </div> */}
                </div>

                {/* Mobile nav links */}
                <div className="flex flex-col px-3 py-4 gap-1">
                  {navItems.map((item) => {
                    const isActive = pathname === item.href;
                    return (
                      <SheetClose asChild key={item.href}>
                        <Link
                          href={item.href}
                          className={cn(
                            'flex items-center justify-between px-4 py-3.5 rounded-xl font-semibold text-base transition-colors',
                            isActive
                              ? 'bg-indigo-50 text-indigo-600'
                              : 'text-gray-700 hover:bg-gray-50 hover:text-indigo-600',
                          )}
                        >
                          {item.label}
                          {item.hasDropdown && (
                            <ChevronDown className="h-4 w-4 text-gray-400" />
                          )}
                        </Link>
                      </SheetClose>
                    );
                  })}
                </div>

                {/* Mobile auth buttons */}
                <div className="mt-auto px-6 pb-8 pt-4 border-t border-gray-100 flex flex-col gap-3">
                  {session ? (
                    <>
                      <SheetClose asChild>
                        <Link
                          href="/dashboard"
                        >
                          <Button className="w-full rounded-xl bg-indigo-600 hover:bg-indigo-700 h-12 font-semibold text-base flex items-center gap-2">
                            <LayoutDashboard className="h-5 w-5" /> Dashboard
                          </Button>
                        </Link>
                      </SheetClose>
                      <Button
                        variant="outline"
                        className="w-full rounded-xl border-gray-200 text-red-500 font-semibold text-base h-12"
                        onClick={() => signOut()}
                      >
                        <LogOut className="h-4 w-4 mr-2" /> Sign Out
                      </Button>
                    </>
                  ) : (
                    <>
                      <SheetClose asChild>
                        <Link href="/register">
                          <Button className="w-full rounded-xl bg-indigo-600 hover:bg-indigo-700 h-12 font-bold text-base flex items-center justify-center gap-2">
                            Get Started <ArrowRight className="h-4 w-4" />
                          </Button>
                        </Link>
                      </SheetClose>
                      <SheetClose asChild>
                        <Link href="/login">
                          <Button
                            variant="outline"
                            className="w-full rounded-xl border-gray-200 text-gray-700 font-semibold text-base h-12"
                          >
                            Login
                          </Button>
                        </Link>
                      </SheetClose>
                    </>
                  )}
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>

        {/* Mobile Search Bar Dropdown */}
        {showMobileSearch && (
          <div className="md:hidden pb-3">
            <form onSubmit={(e) => { handleSearch(e); setShowMobileSearch(false); }} className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search courses, careers..."
                className="pl-10 pr-4 h-11 w-full bg-gray-50 border border-gray-200 focus:bg-white focus:ring-2 focus:ring-indigo-100 focus:border-indigo-300 transition-all rounded-full text-sm"
                autoFocus
              />
            </form>
          </div>
        )}

        {/* Quick category chips row — desktop, below main navbar */}
        {/* <div className="hidden md:flex items-center gap-2 pb-2.5">
          {quickCategories.map(({ label, icon: Icon, color }) => (
            <button
              key={label}
              onClick={() => handleQuickCategory(label)}
              className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-gray-200 text-xs font-semibold text-gray-600 hover:border-indigo-300 hover:text-indigo-600 transition-colors shadow-sm"
            >
              <Icon className={cn('h-3 w-3', color)} />
              {label}
            </button>
          ))}
        </div> */}
      </div>
    </nav>
  );
}