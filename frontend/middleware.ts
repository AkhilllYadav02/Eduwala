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
      nextUrl.pathname.startsWith("/forgot-password") ||
      nextUrl.pathname.startsWith("/reset-password");

    // If the user is logged in and tries to access an auth page,
    // redirect them to their appropriate dashboard.
    if (token && isAuthRoute) {
      const role = token?.role as string;
      const adminRoles = [
        "ADMIN",
        "SUPER_ADMIN",
        "ACADEMIC_ADMIN",
        "MARKETING_MANAGER",
        "SALES_TEAM",
        "SUPPORT_TEAM",
      ];

      if (role && adminRoles.includes(role)) {
        return NextResponse.redirect(new URL("/admin/dashboard", nextUrl));
      }
      return NextResponse.redirect(new URL("/dashboard", nextUrl));
    }

    // Let the request proceed normally
    return NextResponse.next();
  },
  {
    callbacks: {
      authorized: ({ req, token }) => {
        const { nextUrl } = req;
        const isLoggedIn = !!token;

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
          nextUrl.pathname.startsWith("/forgot-password") ||
          nextUrl.pathname.startsWith("/reset-password");

        // Public routes and Auth Routes (unauthenticated) are accessible to everyone
        if (isPublicRoute || isAuthRoute) {
          return true;
        }

        // All other routes require authentication
        return isLoggedIn;
      },
    },
    pages: {
      signIn: "/login",
    },
  }
);

// This configures the middleware to run on all paths except for specific ones.
export const config = {
  matcher: [
    "/((?!api/auth|_next/static|_next/image|favicon.ico|logo.svg|logo.png|manifest.json|robots.txt|assets|partners|api/marketing).*)",
  ],
};