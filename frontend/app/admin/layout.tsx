import { AdminSidebar } from "@/components/admin/AdminSidebar";
import { NotificationBell } from "@/components/admin/NotificationBell";
import { auth } from "@/auth";
import { redirect } from "next/navigation";

// All roles that are allowed into the admin panel
const ADMIN_ROLES = [
    "ADMIN",
    "SUPER_ADMIN",
    "ACADEMIC_ADMIN",
    "MARKETING_MANAGER",
    "SALES_TEAM",
    "SUPPORT_TEAM",
];

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
    const session = await auth();

    if (!session) {
        redirect("/login");
    }

    const role = (session.user as any)?.role;
    if (!role || !ADMIN_ROLES.includes(role)) {
        redirect("/dashboard");
    }

    return (
        <div className="min-h-screen bg-gray-50 flex">
            <AdminSidebar />
            <main className="flex-1 min-h-screen p-4 md:p-6 md:ml-64 relative">
                <div className="absolute top-4 right-4 md:top-6 md:right-6 z-10 hidden sm:block">
                    <NotificationBell />
                </div>
                {/* For mobile layout */}
                <div className="flex justify-end mb-4 sm:hidden">
                    <NotificationBell />
                </div>
                <div className="max-w-7xl mx-auto">
                    {children}
                </div>
            </main>
        </div>
    );
}
