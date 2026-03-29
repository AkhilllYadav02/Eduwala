"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import {
    LayoutDashboard,
    BookOpen,
    Users,
    UserCircle,
    LogOut,
    GraduationCap,
    Menu,
    ChevronDown,
    ChevronRight,
    Sparkles,
    BarChart3,
    Settings,
    HelpCircle
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { useState } from "react";
import { signOut, useSession } from "next-auth/react";
import { motion } from "framer-motion";

interface SidebarItem {
    icon: any;
    label: string;
    href: string;
}

const sidebarItems: SidebarItem[] = [
    { icon: LayoutDashboard, label: "Dashboard", href: "/institution/dashboard" },
    { icon: BookOpen, label: "Courses", href: "/institution/courses" },
    { icon: Users, label: "Enquiries", href: "/institution/leads" },
    { icon: BarChart3, label: "Analytics", href: "/institution/analytics" },
    { icon: UserCircle, label: "Profile", href: "/institution/profile" },
    { icon: Settings, label: "Settings", href: "/institution/settings" },
    { icon: HelpCircle, label: "Support", href: "/institution/support" },
];

export function InstitutionSidebar() {
    const pathname = usePathname();
    const [isOpen, setIsOpen] = useState(false);
    const { data: session } = useSession();

    const sidebarContent = (
        <div className="h-full bg-white/70 backdrop-blur-2xl text-slate-900 flex flex-col border-r border-slate-200/60 shadow-[4px_0_24px_-12px_rgba(0,0,0,0.05)]">
            {/* Header */}
            <div className="p-6 border-b border-slate-50 flex items-center gap-4">
                <div className="h-10 w-10 bg-primary/10 rounded-2xl flex items-center justify-center text-primary shadow-inner">
                    <GraduationCap className="h-6 w-6" />
                </div>
                <div className="min-w-0">
                    <span className="font-heading font-black text-base tracking-tight block text-slate-900 leading-none">EduWala</span>
                    <span className="text-[10px] text-slate-400 font-black uppercase tracking-widest block mt-1">
                        Partner Portal
                    </span>
                </div>
            </div>

            {/* Navigation List */}
            <div className="flex-1 py-8 flex flex-col gap-1 px-4 overflow-y-auto custom-scrollbar">
                {sidebarItems.map((item) => {
                    const isActive = pathname === item.href;
                    return (
                        <Link key={item.href} href={item.href} onClick={() => setIsOpen(false)}>
                            <Button
                                variant="ghost"
                                className={cn(
                                    "w-full justify-start gap-4 text-xs h-11 font-bold uppercase tracking-widest transition-all duration-300 rounded-xl px-4 group",
                                    isActive
                                        ? "bg-primary text-white shadow-xl shadow-primary/20 scale-[1.02]"
                                        : "hover:bg-primary/5 text-slate-500 hover:text-primary translate-x-0 hover:translate-x-1"
                                )}
                            >
                                <item.icon className={cn("h-4 w-4 transition-transform duration-500", isActive ? "scale-110" : "group-hover:rotate-12")} />
                                {item.label}
                            </Button>
                        </Link>
                    );
                })}
            </div>

            {/* Bottom Section: Profile & Logout */}
            <div className="mt-auto p-4 space-y-4 border-t border-slate-50 bg-slate-50/30">
                {session?.user && (
                    <div className="flex items-center gap-3 p-3 rounded-2xl bg-white/50 border border-slate-100 shadow-sm">
                        <div className="h-9 w-9 rounded-xl bg-primary/10 flex items-center justify-center border border-primary/5 shadow-inner">
                            <span className="text-primary text-sm font-black uppercase">
                                {session.user.name?.charAt(0) || "I"}
                            </span>
                        </div>
                        <div className="min-w-0 flex-1">
                            <p className="text-[11px] font-black text-slate-900 truncate leading-none">
                                {session.user.name}
                            </p>
                            <p className="text-[9px] font-bold text-slate-400 truncate mt-1">
                                {session.user.email}
                            </p>
                        </div>
                    </div>
                )}

                <Button
                    variant="ghost"
                    size="sm"
                    className="w-full gap-3 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-xl h-10 text-[10px] font-black uppercase tracking-widest transition-all active:scale-[0.98]"
                    onClick={() => signOut({ callbackUrl: "/institution/login" })}
                >
                    <LogOut className="h-4 w-4" />
                    Sign Out
                </Button>
            </div>
        </div>
    );

    return (
        <>
            {/* Desktop View */}
            <div className="hidden md:flex h-screen w-64 flex-col fixed left-0 top-0 z-50">
                {sidebarContent}
            </div>

            {/* Mobile Navigation Trigger */}
            <div className="md:hidden fixed top-0 left-0 right-0 h-16 border-b border-slate-100 bg-white/80 backdrop-blur-md flex items-center px-6 z-40 transition-all">
                <Sheet open={isOpen} onOpenChange={setIsOpen}>
                    <SheetTrigger asChild>
                        <Button
                            variant="ghost"
                            size="icon"
                            className="text-slate-900 hover:bg-slate-50 rounded-xl"
                        >
                            <Menu className="h-6 w-6" />
                        </Button>
                    </SheetTrigger>
                    <SheetContent side="left" className="p-0 border-none bg-transparent w-72 shadow-2xl">
                        <SheetTitle className="sr-only">Partner Navigation Menu</SheetTitle>
                        <div className="h-full bg-white">
                            {sidebarContent}
                        </div>
                    </SheetContent>
                </Sheet>
                <div className="ml-4 flex items-center gap-3">
                    <div className="h-8 w-8 bg-primary/10 rounded-xl flex items-center justify-center text-primary">
                        <GraduationCap className="h-5 w-5" />
                    </div>
                    <span className="font-heading font-black text-sm text-slate-900 tracking-tight">EduWala</span>
                </div>
            </div>
        </>
    );
}
