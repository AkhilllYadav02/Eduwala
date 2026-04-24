"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import {
    LayoutDashboard,
    BookOpen,
    FileText,
    User,
    LogOut,
    Menu,
    Compass,
    Wallet
} from "lucide-react";
import Image from "next/image";
import logo from "@/public/logo.png";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { useState } from "react";
import { useSession, signOut } from "next-auth/react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

const sidebarItems = [
    { icon: LayoutDashboard, label: "Dashboard", href: "/dashboard" },
    { icon: Compass, label: "Explore", href: "/explore" },
    { icon: BookOpen, label: "My Learning", href: "/my-learning" },
    { icon: FileText, label: "Test Reports", href: "/test-reports" },
    { icon: Wallet, label: "Credits", href: "/credits" },
    { icon: User, label: "Profile", href: "/profile" },
];

export function UserSidebar() {
    const { data: session } = useSession();
    const pathname = usePathname();
    const [isOpen, setIsOpen] = useState(false);

    const handleLogout = () => {
        signOut({ callbackUrl: "/login" });
    };

    const sidebarContentMarkup = (
        <div className="h-full bg-white/80 backdrop-blur-xl flex flex-col border-r border-gray-100 shadow-[4px_0_24px_-12px_rgba(0,0,0,0.05)] relative z-50">
            <div className="p-5 pb-3 flex items-center gap-3">
                <Link href="/" className="relative h-8 w-32 flex items-center hover:opacity-80 transition-opacity">
                    <Image
                        src={logo}
                        alt="EduWala Logo"
                        fill
                        className="object-contain"
                        priority
                    />
                </Link>
            </div>

            <div className="flex-1 py-3 flex flex-col gap-1 px-3">
                <p className="px-4 text-[9px] font-bold text-gray-400 uppercase tracking-widest mb-1">Menu</p>
                {sidebarItems.map((item) => {
                    const isActive = pathname === item.href;
                    return (
                        <Link key={item.href} href={item.href} onClick={() => setIsOpen(false)}>
                            <Button
                                variant="ghost"
                                className={cn(
                                    "w-full justify-start gap-3 text-[13px] h-10 rounded-xl transition-all duration-300 relative group overflow-hidden",
                                    isActive
                                        ? "bg-primary text-white shadow-md shadow-primary/20 translate-x-0.5"
                                        : "text-gray-500 hover:text-primary hover:bg-primary/5 hover:translate-x-0.5"
                                )}
                            >
                                <item.icon className={cn("h-4 w-4", isActive ? "text-white" : "text-gray-400 group-hover:text-primary transition-colors")} />
                                <span className={cn("font-medium", isActive && "font-bold")}>{item.label}</span>
                                {isActive && (
                                    <div className="absolute right-0 top-0 bottom-0 w-1 bg-white/20" />
                                )}
                            </Button>
                        </Link>
                    );
                })}
            </div>

            <div className="p-2.5 m-2.5 bg-gray-50/50 rounded-xl border border-gray-100 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 overflow-hidden">
                    <Avatar className="h-8 w-8 border-2 border-white shadow-sm shrink-0">
                        <AvatarFallback className="bg-gradient-to-br from-primary to-blue-600 text-white text-[9px] font-bold">
                            {session?.user?.name?.[0] || 'U'}
                        </AvatarFallback>
                    </Avatar>
                    <div className="flex flex-col min-w-0">
                        <span className="text-xs font-bold text-gray-900 truncate">
                            {session?.user?.name?.split(' ')[0] || 'User'}
                        </span>
                        <span className="text-[9px] font-medium text-gray-500 truncate">Student</span>
                    </div>
                </div>

                <Button
                    variant="ghost"
                    size="icon"
                    className="text-gray-400 hover:text-red-500 hover:bg-red-50 h-7 w-7 shrink-0 rounded-lg transition-colors"
                    onClick={handleLogout}
                    title="Logout"
                >
                    <LogOut className="h-3.5 w-3.5" />
                </Button>
            </div>
        </div>
    );

    return (
        <>
            {/* Desktop Sidebar */}
            <div className="hidden md:flex h-screen w-60 flex-col fixed left-0 top-0 z-40">
                {sidebarContentMarkup}
            </div>

            {/* Mobile Trigger */}
            <Sheet open={isOpen} onOpenChange={setIsOpen}>
                <SheetTrigger asChild>
                    <Button variant="ghost" size="icon" className="md:hidden fixed top-3 right-4 z-50 bg-white/80 backdrop-blur-md shadow-sm border border-gray-100">
                        <Menu className="h-5 w-5 text-gray-700" />
                    </Button>
                </SheetTrigger>
                <SheetContent side="left" className="p-0 w-60 border-r-0">
                    <SheetTitle className="sr-only">Student Dashboard Navigation</SheetTitle>
                    {sidebarContentMarkup}
                </SheetContent>
            </Sheet>
        </>
    );
}
