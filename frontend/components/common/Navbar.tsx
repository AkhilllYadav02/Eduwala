"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger, SheetTitle, SheetClose } from "@/components/ui/sheet";
import { usePathname, useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import { Menu, LayoutDashboard, LogOut, Search, ChevronDown, Building } from "lucide-react";
import { Input } from "@/components/ui/input";
import Image from "next/image";
import { useSession, signOut } from "next-auth/react";
import { useState, useEffect } from "react";
import publicService from "@/services/public.service";
import { resolveImageUrl } from "@/utils/image";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const navItems = [
    { label: "Courses", href: "/courses" },
    { label: "Mock Tests", href: "/mock-test" },
    { label: "Blog", href: "/blog" },
];

const NavLinks = ({ isMobile = false, pathname }: { isMobile?: boolean; pathname: string | null }) => (
    <>
        {navItems.map((item) => {
            const isActive = pathname === item.href;
            const LinkComponent = (
                <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                        "transition-all duration-300 py-2 md:py-0 font-semibold text-[15px] whitespace-nowrap",
                        isActive
                            ? "text-accent"
                            : "text-primary hover:text-accent",
                        isMobile && "text-lg font-bold" // Larger font for mobile
                    )}
                >
                    {item.label}
                    {isActive && !isMobile && (
                        <span className="block h-0.5 w-full bg-accent rounded-full mt-0.5" />
                    )}
                </Link>
            );

            // Wrap in SheetClose only for mobile
            if (isMobile) {
                return (
                    <SheetClose asChild key={item.href}>
                        {LinkComponent}
                    </SheetClose>
                );
            }
            return LinkComponent;
        })}
    </>
);

export function Navbar() {
    const pathname = usePathname();
    const router = useRouter();
    const { data: session, status } = useSession();
    const [scrolled, setScrolled] = useState(false);
    const [logoUrl, setLogoUrl] = useState<string | null>(null);
    const [searchQuery, setSearchQuery] = useState("");

    const isAuthPage = 
        pathname?.startsWith("/login") || 
        pathname?.startsWith("/register") ||
        pathname?.startsWith("/institution/login") ||
        pathname?.startsWith("/institution/register");

    const handleSearch = (e?: React.FormEvent) => {
        e?.preventDefault();
        if (searchQuery.trim()) {
            router.push(`/courses?search=${encodeURIComponent(searchQuery.trim())}`);
        }
    };

    // Scroll listener for sticky effect logic
    useEffect(() => {
        const handleScroll = () => {
            setScrolled(window.scrollY > 20);
        };
        window.addEventListener("scroll", handleScroll);

        const fetchLogo = async () => {
            try {
                const data = await publicService.getLandingSettings();
                if (data.LANDING_LOGO_URL) {
                    setLogoUrl(data.LANDING_LOGO_URL);
                }
            } catch (error) {
                console.error("Navbar: Failed to fetch logo", error);
            }
        };
        fetchLogo();

        return () => window.removeEventListener("scroll", handleScroll);
    }, []);

    if (isAuthPage) return null;

    return (
        <nav className={cn(
            "sticky top-0 z-50 w-full transition-all duration-500",
            scrolled
                ? "bg-[rgba(255,255,255,0.9)] backdrop-blur-xl border-b border-gray-100 shadow-sm py-1"
                : "bg-[rgba(255,255,255,0.5)] backdrop-blur-md border-b border-transparent py-2"
        )}>
            <div className="container flex items-center px-4 md:px-6 justify-between">
                <Link href="/" className="flex items-center gap-2 font-black text-2xl mr-6 text-primary hover:scale-[1.05] transition-transform group">
                    <div className="relative h-10 w-32 flex items-center justify-start">
                        <Image
                            src={resolveImageUrl(logoUrl, '/logo.png')}
                            alt="EduWala Logo"
                            fill
                            sizes="(max-width: 768px) 100vw, 50vw"
                            className="object-contain"
                            priority
                            unoptimized={logoUrl?.endsWith('.svg')}
                        />
                    </div>
                </Link>



                {/* Desktop Nav */}
                <div className="hidden md:flex gap-8 items-center flex-1 justify-center">
                    {pathname === "/" && (
                        <form onSubmit={handleSearch} className="relative w-full max-w-md group">
                            <Search
                                className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 group-focus-within:text-primary transition-colors cursor-pointer"
                                onClick={() => handleSearch()}
                            />
                            <Input
                                type="search"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder="Search courses, tests, and more..."
                                className="pl-10 pr-4 h-11 w-full bg-[rgba(249,250,251,0.5)] border-gray-100 focus:bg-white focus:ring-2 focus:ring-[rgba(70,53,177,0.1)] transition-all rounded-xl"
                            />
                        </form>
                    )}
                    <NavLinks pathname={pathname} />
                </div>

                {/* Desktop Auth Logic */}
                <div className="hidden md:flex items-center gap-6">
                    {status === "loading" ? (
                        <div className="h-10 w-24 bg-gray-100 animate-pulse rounded-sm" />
                    ) : session ? (
                        <div className="flex items-center gap-4">
                            <Link href={session.user.role === 'INSTITUTION' ? "/institution/dashboard" : "/dashboard"}>
                                <Button size="sm" className="bg-primary hover:opacity-90 text-white font-semibold text-[15px] rounded-sm px-6 h-11 flex items-center gap-2 shadow-lg shadow-[rgba(70,53,177,0.1)]">
                                    <LayoutDashboard className="h-4 w-4" /> Dashboard
                                </Button>
                            </Link>
                            <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => signOut()}
                                className="text-gray-400 hover:text-destructive font-bold px-3 transition-colors"
                            >
                                <LogOut className="h-5 w-5" />
                            </Button>
                        </div>
                    ) : (
                        <>
                            <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                    <Button variant="ghost" size="sm" className="text-primary font-black text-[15px] hover:text-accent hover:bg-accent/5 rounded-full px-5 transition-all flex items-center gap-1.5 group">
                                        For Institutions <ChevronDown size={14} className="mt-0.5 group-hover:rotate-180 transition-transform duration-300" />
                                    </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end" className="bg-white border-gray-100 shadow-2xl rounded-2xl p-2 min-w-[240px] animate-in fade-in zoom-in-95 duration-200">
                                    <DropdownMenuItem asChild className="focus:bg-primary/5 focus:text-primary cursor-pointer rounded-[1.2rem] p-4 mb-2 transition-all">
                                        <Link href="/institution/login" className="flex items-center gap-4 w-full">
                                            <div className="bg-primary/10 p-3 rounded-xl text-primary shadow-sm shadow-primary/5">
                                                <LayoutDashboard size={22} />
                                            </div>
                                            <div className="flex flex-col">
                                                <span className="font-black text-[16px] tracking-tight">Partner Portal</span>
                                                <span className="text-[11px] text-muted-foreground font-semibold tracking-wide">Manage your academic programs</span>
                                            </div>
                                        </Link>
                                    </DropdownMenuItem>
                                    <DropdownMenuItem asChild className="focus:bg-accent/5 focus:text-accent cursor-pointer rounded-[1.2rem] p-4 transition-all">
                                        <Link href="/institution/register" className="flex items-center gap-4 w-full">
                                            <div className="bg-accent/10 p-3 rounded-xl text-accent shadow-sm shadow-accent/5">
                                                <Building size={22} />
                                            </div>
                                            <div className="flex flex-col">
                                                <span className="font-black text-[16px] tracking-tight">Join Network</span>
                                                <span className="text-[11px] text-muted-foreground font-semibold tracking-wide">Empower students globally</span>
                                            </div>
                                        </Link>
                                    </DropdownMenuItem>
                                </DropdownMenuContent>
                            </DropdownMenu>
                            <Link href="/login">
                                <Button variant="ghost" size="sm" className="text-primary font-black text-[15px] hover:text-accent hover:bg-accent/5 rounded-full px-6 transition-all">
                                    Student Login
                                </Button>
                            </Link>
                        </>
                    )}
                </div>

                {/* Mobile Menu */}
                <div className="md:hidden">
                    <Sheet>
                        <SheetTrigger asChild>
                            <Button variant="ghost" size="icon" aria-label="Menu" className="text-primary hover:bg-gray-50 rounded-sm">
                                <Menu className="h-6 w-6" />
                            </Button>
                        </SheetTrigger>
                        <SheetContent side="right" aria-describedby={undefined} className="flex flex-col gap-8 pt-12 rounded-l-3xl border-none shadow-2xl">
                            <SheetTitle className="sr-only">Mobile Menu</SheetTitle>
                            <SheetClose asChild>
                                <Link href="/" className="flex items-center gap-2 font-black text-2xl mb-4 text-primary">
                                    <div className="relative h-10 w-32 flex items-center justify-start">
                                        <Image
                                            src={resolveImageUrl(logoUrl, '/logo.png')}
                                            alt="EduWala Logo"
                                            fill
                                            sizes="(max-width: 768px) 100vw, 50vw"
                                            className="object-contain"
                                            unoptimized={logoUrl?.endsWith('.svg')}
                                        />
                                    </div>
                                </Link>
                            </SheetClose>



                            {pathname === "/" && (
                                <form onSubmit={handleSearch} className="relative w-full group">
                                    <Search
                                        className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 group-focus-within:text-primary transition-colors"
                                        onClick={() => handleSearch()}
                                    />
                                    <Input
                                        type="search"
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                        placeholder="Search..."
                                        className="pl-10 pr-4 h-11 w-full bg-[rgba(249,250,251,0.5)] border-gray-100 focus:bg-white focus:ring-2 focus:ring-[rgba(70,53,177,0.1)] transition-all rounded-xl"
                                    />
                                </form>
                            )}

                            <div className="flex flex-col gap-6">
                                <NavLinks isMobile pathname={pathname} />
                            </div>

                            {pathname === "/" && (
                                <div className="flex flex-col gap-3 mt-2 pb-4 border-b border-gray-100">
                                    <SheetClose asChild>
                                        <Link href="/mock-test">
                                            <Button className="w-full rounded-xl bg-accent hover:bg-accent-hover text-white font-bold text-sm shadow-xl shadow-[rgba(0,208,132,0.35)] h-14">
                                                Start Free AI Mock Test
                                            </Button>
                                        </Link>
                                    </SheetClose>
                                    <SheetClose asChild>
                                        <Link href="/courses">
                                            <Button variant="outline" className="w-full rounded-xl h-14 font-bold border-2 border-primary text-primary hover:bg-primary/10 transition-all text-sm">
                                                Explore Courses
                                            </Button>
                                        </Link>
                                    </SheetClose>
                                </div>
                            )}

                            <div className="flex flex-col gap-4 mt-auto">
                                {session ? (
                                    <>
                                        <SheetClose asChild>
                                            <Link href={session.user.role === 'INSTITUTION' ? "/institution/dashboard" : "/dashboard"} className="w-full">
                                                <Button className="w-full rounded-sm bg-primary hover:opacity-90 h-14 font-semibold text-lg shadow-lg flex items-center gap-2">
                                                    <LayoutDashboard className="h-5 w-5" /> Dashboard
                                                </Button>
                                            </Link>
                                        </SheetClose>
                                        <SheetClose asChild>
                                            <Button
                                                variant="outline"
                                                className="w-full rounded-sm border-gray-100 text-destructive font-semibold text-lg h-14"
                                                onClick={() => signOut()}
                                            >
                                                <LogOut className="h-5 w-5 mr-2" /> Sign Out
                                            </Button>
                                        </SheetClose>
                                    </>
                                ) : (
                                    <>
                                        <SheetClose asChild>
                                            <Link href="/login" className="w-full">
                                                <Button variant="outline" className="w-full rounded-sm border-gray-100 text-primary font-semibold text-lg h-14">
                                                    Student Login
                                                </Button>
                                            </Link>
                                        </SheetClose>
                                        <div className="pt-8 border-t border-gray-100 mt-2">
                                            <p className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em] mb-6 ml-2">For Institutions</p>
                                            <div className="grid grid-cols-2 gap-4 pb-8">
                                                <SheetClose asChild>
                                                    <Link href="/institution/login">
                                                        <Button variant="outline" className="w-full rounded-2xl border-primary/20 text-primary font-black h-16 text-md shadow-sm active:scale-95 transition-transform">
                                                            Login
                                                        </Button>
                                                    </Link>
                                                </SheetClose>
                                                <SheetClose asChild>
                                                    <Link href="/institution/register">
                                                        <Button className="w-full rounded-2xl bg-primary hover:bg-primary/95 text-white font-black h-16 text-md shadow-xl shadow-primary/20 active:scale-95 transition-transform">
                                                            Partner
                                                        </Button>
                                                    </Link>
                                                </SheetClose>
                                            </div>
                                        </div>
                                    </>
                                )}
                            </div>
                        </SheetContent>
                    </Sheet>
                </div>
            </div>
        </nav>
    );
}