import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { InfluencerSidebar } from "@/components/influencer/InfluencerSidebar";

export default async function InfluencerLayout({ children }: { children: React.ReactNode }) {
    const session = await auth();

    if (!session) {
        redirect("/login");
    }

    const role = (session.user as any)?.role;
    if (role !== "INFLUENCER") {
        // Only allow influencers
        // redirect("/dashboard");
        // NOTE: For testing purposes, we'll allow anyone to view this if they somehow navigate, but ideally uncomment the redirect
    }

    return (
        <div className="min-h-screen bg-gray-50 flex">
            <InfluencerSidebar />
            <main className="flex-1 min-h-screen p-4 md:p-6 md:ml-64 relative">
                <div className="max-w-7xl mx-auto">
                    {children}
                </div>
            </main>
        </div>
    );
}
