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
    /** If set, this item is only shown when the user has this permission key */
    permission?: string;
    /** Optional role allowlist for stricter route parity with backend guards */
    roles?: string[];
    submenu?: SidebarItem[];
}

// ── Role display labels ──────────────────────────────────────────────────────
const ROLE_LABELS: Record<string, string> = {
    ADMIN: "Admin",
    SUPER_ADMIN: "🔐 Super Admin",
    ACADEMIC_ADMIN: "🎓 Academic Admin",
    MARKETING_MANAGER: "📢 Marketing",
    SALES_TEAM: "💰 Sales",
    SUPPORT_TEAM: "🎧 Support",
    STUDENT: "Student",
};

// ── Nav items with per-item permission gates ─────────────────────────────────
const sidebarItems: SidebarItem[] = [
    { icon: LayoutDashboard, label: "Dashboard", href: "/admin/dashboard" },
    { icon: Users, label: "Users", href: "/admin/users", permission: "view:users" },
    { icon: TrendingUp, label: "User Demographics", href: "/admin/user-demographics", permission: "view:users" },
    { icon: Activity, label: "Churn Analysis", href: "/admin/churn-analysis", permission: "view:users" },
    { icon: TrendingUp, label: "User Insights", href: "/admin/user-insights", permission: "view:users" },
    { icon: Globe, label: "Traffic Source", href: "/admin/traffic-source", permission: "view:traffic_source" },
    { icon: Activity, label: "Engagement", href: "/admin/engagement", permission: "view:marketing" },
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
    { icon: Video, label: "Videos", href: "/admin/videos", permission: "manage:courses" },
    { icon: Globe, label: "Study Abroad", href: "/admin/study-abroad", permission: "manage:leads" },
    { icon: FileText, label: "Blog", href: "/admin/blog", permission: "manage:blog" },
    { icon: MessageSquareQuote, label: "Testimonials", href: "/admin/testimonials" },
    {
        icon: BrainCircuit,
        label: "AI Management",
        href: "/admin/ai-settings",
        permission: "manage:ai",
        submenu: [
            { icon: Settings, label: "AI Settings", href: "/admin/ai-settings", permission: "manage:ai" },
            { icon: MessageCircle, label: "AI Chat", href: "/admin/ai-chat", permission: "manage:ai" },
            { icon: MessageCircle, label: "Chat Auditor", href: "/admin/ai-conversations", permission: "manage:ai", roles: ["ADMIN", "SUPER_ADMIN"] },
            { icon: BrainCircuit, label: "AI Diagnostic", href: "/admin/ai-diagnostic", permission: "manage:ai" },
        ],
    },
    { icon: CreditCard, label: "Payments", href: "/admin/payments", permission: "manage:payments" },
    { icon: Ticket, label: "Coupons & Offers", href: "/admin/coupons", permission: "manage:coupons" },
    {
        icon: Headphones,
        label: "Counselling",
        href: "/admin/counselling",
        permission: "view:student_progress",
        submenu: [
            { icon: Activity, label: "Performance", href: "/admin/counselling/performance", permission: "view:student_progress" },
        ],
    },
    {
        icon: FileText,
        label: "CMS",
        href: "/admin/cms",
        permission: "manage:cms",
        submenu: [
            { icon: FileText, label: "Static Pages", href: "/admin/cms", permission: "manage:cms" },
            { icon: Sparkles, label: "Landing Page Analytics", href: "/admin/cms/landing-page", permission: "view:conversion_rates" },
        ],
    },
    { icon: Mail, label: "Newsletter", href: "/admin/newsletter", permission: "manage:campaigns" },
    { icon: Headphones, label: "Contact Messages", href: "/admin/contact-messages", permission: "view:contact_messages" },
    { icon: Eye, label: "Audit Logs", href: "/admin/audit-logs", permission: "view:audit_logs" },
    { icon: Activity, label: "Monitoring", href: "/admin/monitoring", permission: "view:monitoring" },
    { icon: Settings, label: "Settings", href: "/admin/settings", permission: "manage:server" },
    { icon: Shield, label: "Role Permissions", href: "/admin/roles", permission: "manage:roles" },
    { icon: Settings, label: "Integrations", href: "/admin/integrations", permission: "manage:integrations" },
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
    const visibleItems = sidebarItems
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
                            "w-full justify-between text-sm h-10 font-medium transition-all",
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
            <div className="p-4 border-b border-gray-800 flex items-center gap-3">
                <GraduationCap className="h-6 w-6 text-pink-500 shrink-0" />
                <div className="min-w-0">
                    <span className="font-bold text-sm tracking-tight block">EduAdmin</span>
                    {role && (
                        <span className="text-[10px] text-gray-500 font-medium block truncate">
                            {ROLE_LABELS[role] || role}
                        </span>
                    )}
                </div>
            </div>

            {/* Nav */}
            <div className="flex-1 py-4 flex flex-col gap-1 px-2 overflow-y-auto">
                {visibleItems.map((item) => renderItem(item))}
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
