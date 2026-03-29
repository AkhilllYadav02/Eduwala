"use client";

import { useState, useEffect } from "react";
import { useSession, signOut } from "next-auth/react";
import { 
    Wallet, 
    User, 
    LogOut, 
    Settings, 
    Bell,
    ChevronDown,
    GraduationCap
} from "lucide-react";
import { 
    DropdownMenu, 
    DropdownMenuContent, 
    DropdownMenuItem, 
    DropdownMenuLabel, 
    DropdownMenuSeparator, 
    DropdownMenuTrigger 
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { studentService } from "@/services/student.service";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";

export function UserHeader() {
    const { data: session } = useSession();
    const [credits, setCredits] = useState<number | null>(null);
    const [scrolled, setScrolled] = useState(false);

    useEffect(() => {
        const handleScroll = () => {
            setScrolled(window.scrollY > 10);
        };
        window.addEventListener("scroll", handleScroll);

        const fetchCredits = async () => {
            if (!session?.user?.id) return;
            try {
                const stats = await studentService.getStats(session.user.id);
                setCredits(stats.certificationCredits);
            } catch (error) {
                console.error("Failed to fetch credits", error);
            }
        };

        fetchCredits();
        
        // Listen for credit updates from other components
        window.addEventListener("creditsUpdated", fetchCredits);

        return () => {
            window.removeEventListener("scroll", handleScroll);
            window.removeEventListener("creditsUpdated", fetchCredits);
        };
    }, [session?.user?.id]);

    const handleLogout = () => {
        signOut({ callbackUrl: "/login" });
    };

    return (
        <header className={`sticky top-0 z-30 flex h-16 w-full items-center justify-between px-4 md:px-8 transition-all duration-300 ${
            scrolled ? "bg-white/80 backdrop-blur-md shadow-sm border-b border-gray-100" : "bg-transparent"
        }`}>
            {/* Left side - Mobile Logo only */}
            <div className="flex items-center gap-3 md:hidden">
                <div className="p-1.5 rounded-lg bg-primary shadow-lg shadow-primary/20">
                    <GraduationCap className="h-5 w-5 text-white" />
                </div>
                <span className="font-black text-lg tracking-tighter text-[#2D2B5A]">EduWala</span>
            </div>

            {/* Desktop spacer */}
            <div className="hidden md:block" />

            {/* Right side - Actions */}
            <div className="flex items-center gap-2 md:gap-4">
                {/* Credit Wallet */}
                <Link href="/credits">
                    <motion.div 
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="flex items-center gap-2 bg-white border border-gray-100 px-3 py-1.5 rounded-full shadow-sm hover:shadow-md transition-all cursor-pointer group"
                    >
                        <div className="p-1 rounded-full bg-amber-50 group-hover:bg-amber-100 transition-colors">
                            <Wallet className="h-4 w-4 text-amber-500" />
                        </div>
                        <div className="flex flex-col">
                            <span className="text-[10px] font-bold text-gray-400 uppercase leading-none">Credits</span>
                            <span className="text-xs font-black text-gray-900 leading-tight">
                                {credits !== null ? credits : "..."}
                            </span>
                        </div>
                    </motion.div>
                </Link>

                {/* Notifications */}
                <Button variant="ghost" size="icon" className="h-9 w-9 rounded-full text-gray-500 hover:text-primary hover:bg-primary/5 transition-colors relative">
                    <Bell className="h-4 w-4" />
                    <span className="absolute top-2 right-2.5 h-2 w-2 bg-red-500 border-2 border-white rounded-full" />
                </Button>

                {/* Profile Dropdown */}
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button variant="ghost" className="pl-1 pr-2 py-0 h-10 rounded-full hover:bg-gray-100 transition-all flex items-center gap-2 border border-transparent hover:border-gray-200">
                            <Avatar className="h-8 w-8 border-2 border-white shadow-sm shrink-0">
                                <AvatarImage src={session?.user?.image || undefined} />
                                <AvatarFallback className="bg-gradient-to-br from-primary to-blue-600 text-white text-[10px] font-bold">
                                    {session?.user?.name?.[0] || 'U'}
                                </AvatarFallback>
                            </Avatar>
                            <div className="hidden sm:flex flex-col items-start min-w-0 max-w-[100px]">
                                <span className="text-xs font-bold text-gray-900 truncate w-full">
                                    {session?.user?.name?.split(' ')[0] || 'User'}
                                </span>
                                <span className="text-[9px] font-medium text-gray-500 flex items-center gap-0.5">
                                    Scholar <ChevronDown className="h-2 w-2" />
                                </span>
                            </div>
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-56 mt-1 rounded-2xl p-2 border-gray-100 shadow-xl">
                        <DropdownMenuLabel className="px-3 py-2">
                            <div className="flex flex-col">
                                <span className="text-sm font-bold text-gray-900">{session?.user?.name}</span>
                                <span className="text-xs text-gray-500 font-medium">{session?.user?.email}</span>
                            </div>
                        </DropdownMenuLabel>
                        <DropdownMenuSeparator className="bg-gray-50" />
                        <Link href="/profile">
                            <DropdownMenuItem className="rounded-xl px-3 py-2 cursor-pointer focus:bg-primary/5 focus:text-primary group transition-colors">
                                <User className="mr-2 h-4 w-4 text-gray-400 group-focus:text-primary" />
                                <span className="font-semibold text-xs">My Profile</span>
                            </DropdownMenuItem>
                        </Link>
                        <DropdownMenuItem className="rounded-xl px-3 py-2 cursor-pointer focus:bg-primary/5 focus:text-primary group transition-colors">
                            <Settings className="mr-2 h-4 w-4 text-gray-400 group-focus:text-primary" />
                            <span className="font-semibold text-xs">Settings</span>
                        </DropdownMenuItem>
                        <DropdownMenuSeparator className="bg-gray-50" />
                        <DropdownMenuItem 
                            onClick={handleLogout}
                            className="rounded-xl px-3 py-2 cursor-pointer focus:bg-red-50 focus:text-red-600 group transition-colors text-red-500"
                        >
                            <LogOut className="mr-2 h-4 w-4 text-red-400 group-focus:text-red-600" />
                            <span className="font-semibold text-xs">Logout</span>
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            </div>
        </header>
    );
}
