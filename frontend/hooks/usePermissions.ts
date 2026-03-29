"use client";

import { useSession } from "next-auth/react";
import { useMemo } from "react";

export interface UsePermissionsReturn {
    permissions: string[];
    role: string | null;
    hasPermission: (key: string) => boolean;
    hasAnyPermission: (...keys: string[]) => boolean;
    hasAllPermissions: (...keys: string[]) => boolean;
    isLoading: boolean;
}

export function usePermissions(): UsePermissionsReturn {
    const { data: session, status } = useSession();

    const permissions = useMemo(
        () => ((session?.user as any)?.permissions as string[]) || [],
        [session],
    );

    const role = useMemo(
        () => ((session?.user as any)?.role as string) || null,
        [session],
    );

    // ADMIN bypasses all permission checks
    const isAdmin = role === "ADMIN";

    const hasPermission = (key: string): boolean => {
        if (isAdmin) return true;
        return permissions.includes(key);
    };

    const hasAnyPermission = (...keys: string[]): boolean => {
        if (isAdmin) return true;
        return keys.some((k) => permissions.includes(k));
    };

    const hasAllPermissions = (...keys: string[]): boolean => {
        if (isAdmin) return true;
        return keys.every((k) => permissions.includes(k));
    };

    return {
        permissions,
        role,
        hasPermission,
        hasAnyPermission,
        hasAllPermissions,
        isLoading: status === "loading",
    };
}
