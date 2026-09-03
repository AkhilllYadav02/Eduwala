"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import {
    LayoutDashboard,
    Users,
    BookOpen,
    Settings,
    LogOut,
    GraduationCap,
    Video,
    BrainCircuit,
    CreditCard,
    Ticket,
    Headphones,
    FileText,
    BarChart2,
    Menu,
    Mail,
    Sparkles,
    TrendingUp,
    Activity,
    ChevronDown,
    ChevronRight,
    HelpCircle,
    Globe,
    Shield,
    Eye,
    MessageCircle,
    MessageSquareQuote,
    IndianRupee,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { useState } from "react";
import { signOut } from "next-auth/react";
import { usePermissions } from "@/hooks/usePermissions";

interface SidebarItem {
    icon: any;
    label: string;
    href: string;
    permission?: string;
    roles?: string[];
    submenu?: SidebarItem[];
}

interface NavSection {
    label: string;
    items: SidebarItem[];
}

// ── Role display labels ──────────────────────────────────────────────────────
const ROLE_LABELS: Record<string, string> = {
    ADMIN: "Admin",
    MARKETING_MANAGER: "📢 Marketing",
    INSTITUTION: "🏫 Institution",
    STUDENT: "Student",
};

// ── Nav sections with per-item permission gates ──────────────────────────────
const navSections: NavSection[] = [
    {
        label: "Core & Insights",
        items: [
            { icon: LayoutDashboard, label: "Dashboard", href: "/admin/dashboard" },
            {
                icon: BarChart2,
                label: "Analytics",
                href: "/admin/analytics",
                permission: "view:revenue",
                submenu: [
                    { icon: BookOpen, label: "Course Perf.", href: "/admin/course-analytics", permission: "view:course_performance" },
                    { icon: Activity, label: "Test Analytics", href: "/admin/test-analytics", permission: "view:revenue" },
                    { icon: TrendingUp, label: "Revenue", href: "/admin/revenue-insights", permission: "view:revenue" },
                    { icon: Activity, label: "Payment Health", href: "/admin/payments/health", permission: "manage:payments" },
                    { icon: HelpCircle, label: "Question Analysis", href: "/admin/questions/effectiveness", permission: "view:revenue" },
                ],
            },
            { icon: Eye, label: "Audit Logs", href: "/admin/audit-logs", permission: "view:audit_logs" },
        ],
    },
    {
        label: "User Management",
        items: [
            { icon: Users, label: "Users", href: "/admin/users", permission: "view:users" },
            { 
                icon: TrendingUp, 
                label: "User Lifecycle", 
                href: "/admin/user-insights", 
                permission: "view:users",
                submenu: [
                    { icon: TrendingUp, label: "Demographics", href: "/admin/user-demographics", permission: "view:users" },
                    { icon: Activity, label: "Churn Analysis", href: "/admin/churn-analysis", permission: "view:users" },
                    { icon: TrendingUp, label: "Insights", href: "/admin/user-insights", permission: "view:users" },
                ]
            },
            { 
                icon: Globe, 
                label: "Traffic & Engagement", 
                href: "/admin/traffic-source", 
                permission: "view:traffic_source",
                submenu: [
                    { icon: Globe, label: "Sources", href: "/admin/traffic-source", permission: "view:traffic_source" },
                    { icon: Activity, label: "Engagement", href: "/admin/engagement", permission: "view:marketing" },
                ]
            },
            {
                icon: GraduationCap,
                label: "Institutions",
                href: "/admin/institutions",
                permission: "view:users",
            },
        ],
    },
    {
        label: "Lead Management",
        items: [
            { icon: Users, label: "Centralized Leads", href: "/admin/leads", permission: "manage:leads" },
            { icon: IndianRupee, label: "Fee Structure", href: "/admin/fee-structure", permission: "manage:leads" },
        ],
    },
    {
        label: "Academic & Content",
        items: [
            {
                icon: BookOpen,
                label: "Courses",
                href: "/admin/courses",
                permission: "view:courses",
                submenu: [
                    { icon: BookOpen, label: "All Courses", href: "/admin/courses", permission: "view:courses" },
                    { icon: BookOpen, label: "Categories", href: "/admin/categories", permission: "manage:categories" },
                ],
            },
            { icon: Video, label: "Library Assets", href: "/admin/videos", permission: "manage:courses" },
            {
                icon: Headphones,
                label: "Counselling",
                href: "/admin/counselling",
                permission: "view:student_progress",
                submenu: [
                    { icon: Activity, label: "Mentoring Stats", href: "/admin/counselling/performance", permission: "view:student_progress" },
                ],
            },
        ],
    },
    {
        label: "AI Intelligence",
        items: [
            {
                icon: BrainCircuit,
                label: "AI Engine",
                href: "/admin/ai-settings",
                permission: "manage:ai",
                submenu: [
                    { icon: Settings, label: "Global Settings", href: "/admin/ai-settings", permission: "manage:ai" },
                    { icon: BrainCircuit, label: "Diagnostic Pipeline", href: "/admin/ai-diagnostic", permission: "manage:ai" },
                    { icon: MessageCircle, label: "AI Chat Console", href: "/admin/ai-chat", permission: "manage:ai" },
                    { icon: MessageCircle, label: "Conversation Auditor", href: "/admin/ai-conversations", permission: "manage:ai", roles: ["ADMIN"] },
                    { icon: Users, label: "AI Student Profiles", href: "/admin/ai-profiles", permission: "manage:ai" },
                ],
            },
        ],
    },
    {
        label: "Marketing & Growth",
        items: [
            { icon: FileText, label: "Blog", href: "/admin/blog", permission: "manage:blog" },
            {
                icon: FileText,
                label: "Site Content (CMS)",
                href: "/admin/cms",
                permission: "manage:cms",
                submenu: [
                    { icon: FileText, label: "Static Pages", href: "/admin/cms", permission: "manage:cms" },
                    { icon: Sparkles, label: "Landing Conversion", href: "/admin/cms/landing-page", permission: "view:conversion_rates" },
                ],
            },
            { icon: Mail, label: "Email Campaigns", href: "/admin/newsletter", permission: "manage:campaigns" },
            { icon: Users, label: "Referrals & Partners", href: "/admin/referrals", permission: "manage:marketing" },
            { icon: MessageSquareQuote, label: "User Reviews", href: "/admin/testimonials" },
            { icon: Headphones, label: "Support Inbox", href: "/admin/contact-messages", permission: "view:contact_messages" },
        ],
    },
    {
        label: "Finance & Operations",
        items: [
            { icon: CreditCard, label: "Revenue & Payments", href: "/admin/payments", permission: "manage:payments" },
            { icon: Ticket, label: "Offers & Coupons", href: "/admin/coupons", permission: "manage:coupons" },
            { icon: Globe, label: "Study Abroad", href: "/admin/study-abroad", permission: "manage:leads" },
        ],
    },
    {
        label: "System & Governance",
        items: [
            { icon: Shield, label: "Role Permissions", href: "/admin/roles", permission: "manage:roles" },
            { icon: Settings, label: "Integrations", href: "/admin/integrations", permission: "manage:integrations" },
            { icon: Activity, label: "Server Status", href: "/admin/monitoring", permission: "view:monitoring" },
            { icon: Settings, label: "Platform Settings", href: "/admin/settings", permission: "manage:server" },
        ],
    },
];

export function AdminSidebar() {
    const pathname = usePathname();
    const [isOpen, setIsOpen] = useState(false);
    const [openMenus, setOpenMenus] = useState<string[]>(["/admin/analytics"]);
    const { hasPermission, role } = usePermissions();

    const toggleMenu = (href: string) => {
        setOpenMenus((prev) =>
            prev.includes(href) ? prev.filter((p) => p !== href) : [...prev, href]
        );
    };

    // Build the filtered nav tree based on current user's permissions
    const visibleSections = navSections
        .map((section): NavSection | null => {
            // If the user's role is MARKETING_MANAGER, they can only see the "Marketing & Growth" section.
            if (role === "MARKETING_MANAGER" && section.label !== "Marketing & Growth") {
                return null;
            }

            const filteredItems = section.items
                .map((item): SidebarItem | null => {
                    if (item.roles && (!role || !item.roles.includes(role))) return null;
                    if (item.permission && !hasPermission(item.permission)) return null;
                    if (item.submenu) {
                        const visibleSub = item.submenu.filter(
                            (sub) =>
                                (!sub.permission || hasPermission(sub.permission)) &&
                                (!sub.roles || (role ? sub.roles.includes(role) : false))
                        );
                        return { ...item, submenu: visibleSub };
                    }
                    return item;
                })
                .filter((item): item is SidebarItem => item !== null);

            if (filteredItems.length === 0) return null;
            return { ...section, items: filteredItems };
        })
        .filter((section): section is NavSection => section !== null);

    const renderItem = (item: SidebarItem, depth = 0) => {
        const isActive =
            pathname === item.href ||
            (item.submenu && item.submenu.some((sub) => pathname === sub.href));
        const isMenuOpen = openMenus.includes(item.href);
        const hasSubmenu = item.submenu && item.submenu.length > 0;

        if (hasSubmenu) {
            return (
                <div key={item.href} className="space-y-1">
                    <Button
                        variant="ghost"
                        onClick={() => toggleMenu(item.href)}
                        className={cn(
                            "w-full justify-between text-sm h-10 font-medium transition-all text-left",
                            isActive
                                ? "text-pink-400"
                                : "text-gray-400 hover:text-white hover:bg-gray-800",
                            depth > 0 && "pl-8"
                        )}
                    >
                        <div className="flex items-center gap-3">
                            <item.icon className="h-4 w-4" />
                            {item.label}
                        </div>
                        {isMenuOpen ? (
                            <ChevronDown className="h-3 w-3" />
                        ) : (
                            <ChevronRight className="h-3 w-3" />
                        )}
                    </Button>

                    {isMenuOpen && (
                        <div className="space-y-1 mt-1">
                            {item.submenu!.map((sub) => renderItem(sub, depth + 1))}
                        </div>
                    )}
                </div>
            );
        }

        return (
            <Link key={item.href} href={item.href} onClick={() => setIsOpen(false)}>
                <Button
                    variant="ghost"
                    className={cn(
                        "w-full justify-start gap-3 text-sm h-10 font-medium transition-all",
                        isActive
                            ? "bg-pink-600 hover:bg-pink-700 text-white shadow-md shadow-pink-900/20"
                            : "hover:bg-gray-800 text-gray-400 hover:text-white",
                        depth > 0 && "pl-8"
                    )}
                >
                    <item.icon className="h-4 w-4" />
                    {item.label}
                </Button>
            </Link>
        );
    };

    const sidebarContent = (
        <div className="h-full bg-[#0F172A] text-white flex flex-col border-r border-gray-800">
            {/* Header */}
            <Link href="/" className="p-4 border-b border-gray-800 flex items-center gap-3 hover:bg-gray-800/50 transition-colors cursor-pointer">
                <GraduationCap className="h-6 w-6 text-pink-500 shrink-0" />
                <div className="min-w-0">
                    <span className="font-bold text-sm tracking-tight block">EduAdmin</span>
                    {role && (
                        <span className="text-[10px] text-gray-500 font-medium block truncate">
                            {ROLE_LABELS[role] || role}
                        </span>
                    )}
                </div>
            </Link>

            {/* Nav */}
            <div className="flex-1 py-4 pb-8 flex flex-col gap-6 px-2 overflow-y-auto custom-scrollbar">
                {visibleSections.map((section) => (
                    <div key={section.label} className="space-y-1">
                        <div className="px-4 mb-2">
                            <h3 className="text-[10px] font-bold text-gray-500 uppercase tracking-[0.2em]">
                                {section.label}
                            </h3>
                        </div>
                        <div className="space-y-1">
                            {section.items.map((item) => renderItem(item))}
                        </div>
                    </div>
                ))}
            </div>

            {/* Logout */}
            <div className="p-3 border-t border-gray-800">
                <Button
                    variant="outline"
                    size="sm"
                    className="w-full gap-2 border-gray-700 text-gray-400 hover:text-white hover:bg-red-900/20 hover:border-red-900 h-9 text-xs"
                    onClick={() => signOut({ callbackUrl: "/login" })}
                >
                    <LogOut className="h-3.5 w-3.5" />
                    Logout
                </Button>
            </div>
        </div>
    );

    return (
        <>
            {/* Desktop */}
            <div className="hidden md:flex h-screen w-64 flex-col fixed left-0 top-0">
                {sidebarContent}
            </div>

            {/* Mobile */}
            <Sheet open={isOpen} onOpenChange={setIsOpen}>
                <SheetTrigger asChild>
                    <Button
                        variant="ghost"
                        size="icon"
                        className="md:hidden fixed top-4 left-4 z-50 bg-[#0F172A] text-white hover:bg-gray-800 h-8 w-8"
                    >
                        <Menu className="h-5 w-5" />
                    </Button>
                </SheetTrigger>
                <SheetContent side="left" className="p-0 border-r-gray-800 bg-[#0F172A] w-64">
                    <SheetTitle className="sr-only">Admin Navigation Menu</SheetTitle>
                    {sidebarContent}
                </SheetContent>
            </Sheet>
        </>
    );
}
