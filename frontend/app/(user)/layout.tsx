import { UserSidebar } from "@/components/user/UserSidebar";
import { UserHeader } from "@/components/user/UserHeader";
import { GraduationCap } from "lucide-react";
import { GoogleAnalytics } from "@/components/analytics/GoogleAnalytics";

export default function UserLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <div className="flex min-h-screen bg-gray-50/50 print:bg-white">
            <GoogleAnalytics />
            <div className="print:hidden">
                <UserSidebar />
            </div>
            
            {/* Desktop sidebar spacer */}
            <div className="hidden md:block w-60 shrink-0 print:hidden" />

            <div className="flex-1 flex flex-col min-w-0 print:block">
                <div className="print:hidden">
                    <UserHeader />
                </div>

                <main className="flex-1 p-4 md:p-8 print:p-0">
                    <div className="max-w-6xl mx-auto print:max-w-none print:m-0 print:w-full">
                        {children}
                    </div>
                </main>
            </div>
        </div>
    );
}
