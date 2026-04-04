"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { InstitutionSidebar } from "@/components/institution/InstitutionSidebar";
import { GoogleAnalytics } from "@/components/analytics/GoogleAnalytics";

export default function InstitutionLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const { data: session, status } = useSession();
    const router = useRouter();

    useEffect(() => {
        if (status === "unauthenticated") {
            router.push("/institution/login");
        } else if (session?.user && session.user.role !== "INSTITUTION") {
            router.push("/");
        }
    }, [session, status, router]);

    if (status === "loading") {
        return (
            <div className="flex h-screen w-full items-center justify-center bg-slate-50">
                <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-primary"></div>
            </div>
        );
    }

    if (session?.user?.role !== "INSTITUTION") {
        return null;
    }

    return (
        <div className="min-h-screen bg-[#f8fafc] selection:bg-primary/10">
            <GoogleAnalytics />
            <InstitutionSidebar />
            <main className="md:pl-64 pt-16 md:pt-0 min-h-screen">
                <div className="p-4 md:p-10 animate-in fade-in slide-in-from-bottom-2 duration-700">
                    {children}
                </div>
            </main>
        </div>
    );
}
