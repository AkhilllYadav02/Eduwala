"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger, SheetTitle, SheetClose } from "@/components/ui/sheet";
import { usePathname, useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import { Menu, LayoutDashboard, LogOut, Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import Image from "next/image";
import { useSession, signOut } from "next-auth/react";
import { useState, useEffect } from "react";
import publicService from "@/services/public.service";
import { resolveImageUrl } from "@/utils/image";

const navItems = [
    { label: "Courses", href: "/courses" },
    { label: "Mock Tests", href: "/mock-test" },
    { label: "Study Abroad", href: "/global-education" },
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
                        "transition-all duration-300 py-2 md:py-0 font-semibold text-[15px]",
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

    const isAuthPage = pathname?.startsWith("/login") || pathname?.startsWith("/register");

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
                ? "bg-white/90 backdrop-blur-xl border-b border-gray-100 shadow-sm py-1"
                : "bg-white/50 backdrop-blur-md border-b border-transparent py-2"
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
                            unoptimized={logoUrl?.endsWith('.svg') || logoUrl?.startsWith('/uploads/')}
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
                                className="pl-10 pr-4 h-11 w-full bg-gray-50/50 border-gray-100 focus:bg-white focus:ring-2 focus:ring-primary/10 transition-all rounded-xl"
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
                            <Link href="/dashboard">
                                <Button size="sm" className="bg-primary hover:bg-primary/90 text-white font-semibold text-[15px] rounded-sm px-6 h-11 flex items-center gap-2 shadow-lg shadow-primary/10">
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
                            <Link href="/login">
                                <Button variant="ghost" size="sm" className="text-primary font-semibold text-[15px] hover:text-accent hover:bg-accent/10 rounded-sm px-6 transition-colors">
                                    Student Login
                                </Button>
                            </Link>
                            <Link href="/register">
                                <Button size="sm" className="bg-primary hover:bg-primary/90 text-white font-semibold text-[15px] rounded-sm px-8 h-11 shadow-lg shadow-primary/10 transition-all hover:scale-[1.02] active:scale-[0.98]">
                                    Get Started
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
                            <Link href="/" className="flex items-center gap-2 font-black text-2xl mb-4 text-primary">
                                <div className="relative h-10 w-32 flex items-center justify-start">
                                    <Image
                                        src={resolveImageUrl(logoUrl, '/logo.png')}
                                        alt="EduWala Logo"
                                        fill
                                        sizes="(max-width: 768px) 100vw, 50vw"
                                        className="object-contain"
                                        unoptimized={logoUrl?.endsWith('.svg') || logoUrl?.startsWith('/uploads/')}
                                    />
                                </div>
                            </Link>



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
                                        className="pl-10 pr-4 h-11 w-full bg-gray-50/50 border-gray-100 focus:bg-white focus:ring-2 focus:ring-primary/10 transition-all rounded-xl"
                                    />
                                </form>
                            )}

                            <div className="flex flex-col gap-6">
                                <NavLinks isMobile pathname={pathname} />
                            </div>
                            <div className="flex flex-col gap-4 mt-auto">
                                {session ? (
                                    <>
                                        <SheetClose asChild>
                                            <Link href="/dashboard" className="w-full">
                                                <Button className="w-full rounded-sm bg-primary hover:bg-primary/90 h-14 font-semibold text-lg shadow-lg flex items-center gap-2">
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
                                        <SheetClose asChild>
                                            <Link href="/register" className="w-full">
                                                <Button className="w-full rounded-sm bg-primary hover:bg-primary/90 h-14 font-semibold text-lg shadow-lg">
                                                    Get Started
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
        </nav>
    );
}