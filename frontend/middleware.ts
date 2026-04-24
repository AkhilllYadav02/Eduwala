import { withAuth, type NextRequestWithAuth } from "next-auth/middleware";
import { NextResponse } from "next/server";

export default withAuth(
  // `withAuth` augments your Request with the user's token.
  function middleware(req: NextRequestWithAuth) {
    const token = req.nextauth.token;
    const { nextUrl } = req;

    const isAuthRoute =
      nextUrl.pathname.startsWith("/login") ||
      nextUrl.pathname.startsWith("/register") ||
      nextUrl.pathname.startsWith("/institution/login") ||
      nextUrl.pathname.startsWith("/institution/register") ||
      nextUrl.pathname.startsWith("/forgot-password") ||
      nextUrl.pathname.startsWith("/reset-password");

    // If the user is logged in and tries to access an auth page,
    // redirect them to their appropriate dashboard.
    if (token && isAuthRoute) {
      const role = token?.role as string;
      const adminRoles = [
        "ADMIN",
        "MARKETING_MANAGER",
      ];

      if (role && adminRoles.includes(role)) {
        return NextResponse.redirect(new URL("/admin/dashboard", nextUrl));
      }
      
      if (role === "INSTITUTION") {
        return NextResponse.redirect(new URL("/institution/dashboard", nextUrl));
      }

      return NextResponse.redirect(new URL("/dashboard", nextUrl));
    }

    // If not logged in and trying to access an institutional route (starting with /institution),
    // redirect them to the institutional login page.
    if (!token && nextUrl.pathname.startsWith("/institution")) {
      // Avoid redirecting if already on an institutional auth page
      const isInstitutionalAuth = 
        nextUrl.pathname === "/institution/login" || 
        nextUrl.pathname === "/institution/register";
      
      if (!isInstitutionalAuth && nextUrl.pathname !== "/") {
        return NextResponse.redirect(new URL("/institution/login", nextUrl));
      }
    }

    // Let the request proceed normally
    return NextResponse.next();
  },
  {
    callbacks: {
      authorized: ({ req, token }) => {
        const { nextUrl } = req;
        const isLoggedIn = !!token;

        // Ensure we don't handle any API routes with withAuth logic
        if (nextUrl.pathname.startsWith("/api/auth")) {
          return true;
        }

        const isPublicRoute =
          nextUrl.pathname === "/" ||
          nextUrl.pathname.startsWith("/courses") ||
          nextUrl.pathname.startsWith("/mock-test") ||
          nextUrl.pathname.startsWith("/about") ||
          nextUrl.pathname.startsWith("/contact") ||
          nextUrl.pathname.startsWith("/global-education") ||
          nextUrl.pathname.startsWith("/study-abroad") ||
          nextUrl.pathname.startsWith("/blog") ||
          nextUrl.pathname.startsWith("/privacy") ||
          nextUrl.pathname.startsWith("/terms") ||
          nextUrl.pathname.startsWith("/assets") ||
          nextUrl.pathname.startsWith("/partners") ||
          nextUrl.pathname.startsWith("/api/marketing");

        const isAuthRoute =
          nextUrl.pathname.startsWith("/login") ||
          nextUrl.pathname.startsWith("/register") ||
          nextUrl.pathname.startsWith("/institution/login") ||
          nextUrl.pathname.startsWith("/institution/register") ||
          nextUrl.pathname.startsWith("/forgot-password") ||
          nextUrl.pathname.startsWith("/reset-password");

        // Public routes and Auth Routes (unauthenticated) are accessible to everyone
        if (isPublicRoute || isAuthRoute) {
          return true;
        }

        // Let institutional routes through so the main middleware function can 
        // handle the custom redirect to /institution/login
        if (nextUrl.pathname.startsWith("/institution")) {
          return true;
        }

        // All other routes require authentication
        return isLoggedIn;
      },
    },
    // Keep global signIn as /login for standard student/admin users
    pages: {
      signIn: "/login",
    },
  }
);

// This configures the middleware to run on all paths except for specific ones.
// We keep it broad but ensure the authorized callback handles the exclusion effectively.
export const config = {
  matcher: [
    "/((?!api/auth|_next/static|_next/image|favicon.ico|logo.svg|logo.png|manifest.json|robots.txt|assets|partners|api/marketing).*)",
  ],
};