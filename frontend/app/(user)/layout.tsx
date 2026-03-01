import { UserSidebar } from "@/components/user/UserSidebar";
import { GraduationCap } from "lucide-react";

export default function UserLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <div className="flex min-h-screen bg-gray-50/50">
            <UserSidebar />
            <div className="flex-1 flex flex-col min-w-0 md:pl-64">
                {/* Mobile Top Bar */}
                <header className="md:hidden sticky top-0 z-40 w-full bg-white/80 backdrop-blur-lg border-b border-gray-100 px-6 h-18 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="p-2 rounded-lg bg-[#2D2B5A] shadow-lg shadow-blue-900/20">
                            <GraduationCap className="h-5 w-5 text-red-500" />
                        </div>
                        <span className="font-black text-xl tracking-tighter text-[#2D2B5A]">EduWala</span>
                    </div>
                </header>

                <main className="flex-1 p-4 md:p-8">
                    <div className="max-w-6xl mx-auto">
                        {children}
                    </div>
                </main>
            </div>
        </div>
    );
}
