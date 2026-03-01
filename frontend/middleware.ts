import NextAuth from "next-auth";
import authConfig from "./auth.config";

const { auth } = NextAuth(authConfig);

export default auth((req) => {
    const { nextUrl } = req;
    const isLoggedIn = !!req.auth;

    const isApiAuthRoute = nextUrl.pathname.startsWith("/api/auth");
    const isPublicRoute =
        nextUrl.pathname === "/" ||
        nextUrl.pathname.startsWith("/courses") ||
        nextUrl.pathname.startsWith("/mock-test") ||
        nextUrl.pathname.startsWith("/about") ||
        nextUrl.pathname.startsWith("/contact") ||
        nextUrl.pathname.startsWith("/global-education") ||
        nextUrl.pathname.startsWith("/study-abroad") || // Keep for backward compatibility if needed
        nextUrl.pathname.startsWith("/blog") ||
        nextUrl.pathname.startsWith("/privacy") ||
        nextUrl.pathname.startsWith("/terms");

    const isAuthRoute =
        nextUrl.pathname.startsWith("/login") ||
        nextUrl.pathname.startsWith("/register");

    if (isApiAuthRoute) {
        return;
    }

    if (isAuthRoute) {
        if (isLoggedIn) {
            const role = (req.auth?.user as any)?.role;
            const adminRoles = ["ADMIN", "SUPER_ADMIN", "ACADEMIC_ADMIN", "MARKETING_MANAGER", "SALES_TEAM", "SUPPORT_TEAM"];

            if (role && adminRoles.includes(role)) {
                return Response.redirect(new URL("/admin/dashboard", nextUrl));
            }
            return Response.redirect(new URL("/dashboard", nextUrl));
        }
        return;
    }

    if (!isLoggedIn && !isPublicRoute) {
        // If it's an API route, return 401 JSON instead of redirecting
        if (nextUrl.pathname.startsWith("/api/")) {
            return Response.json({ message: "Unauthorized" }, { status: 401 });
        }

        let callbackUrl = nextUrl.pathname;
        if (nextUrl.search) {
            callbackUrl += nextUrl.search;
        }

        const encodedCallbackUrl = encodeURIComponent(callbackUrl);

        return Response.redirect(new URL(`/login?callbackUrl=${encodedCallbackUrl}`, nextUrl));
    }

    return;
});

// Optionally, don't invoke Middleware on some paths
export const config = {
    matcher: ["/((?!.+\\.[\\w]+$|_next).*)", "/", "/(api|trpc)(.*)"],
};
