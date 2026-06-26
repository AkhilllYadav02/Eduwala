"use client";

import { SessionProvider } from "next-auth/react";
import { Toaster } from "sonner";
import ClarityIdentifier from "@/components/analytics/ClarityIdentifier";

export function Providers({ children }: { children: React.ReactNode }) {
    return (
        <SessionProvider>
            <ClarityIdentifier />
            {children}
            <Toaster position="top-center" richColors />
        </SessionProvider>
    );
}

