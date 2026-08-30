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

    const role = token?.role as string | undefined;
    const ADMIN_ROLES = ["ADMIN", "MARKETING_MANAGER"];

    // Block non-admin users from /admin/* routes
    if (nextUrl.pathname.startsWith("/admin")) {
      if (!token) {
        return NextResponse.redirect(new URL("/login", nextUrl));
      }
      if (!ADMIN_ROLES.includes(role ?? "")) {
        return NextResponse.redirect(new URL("/dashboard", nextUrl));
      }

      // Restrict MARKETING_MANAGER to only Marketing & Growth section paths
      if (role === "MARKETING_MANAGER") {
        const allowedMarketingPaths = [
          "/admin/blog",
          "/admin/cms",
          "/admin/newsletter",
          "/admin/testimonials",
          "/admin/contact-messages",
        ];
        const isAllowed = allowedMarketingPaths.some((path) =>
          nextUrl.pathname.startsWith(path)
        );
        if (!isAllowed) {
          return NextResponse.redirect(new URL("/admin/blog", nextUrl));
        }
      }
    }

    let response = NextResponse.next();

    // If the user is logged in and tries to access an auth page,
    // redirect them to their appropriate dashboard.
    if (token && isAuthRoute) {
      // For student/admin auth pages: redirect logged-in users to their dashboard
      if (role && ADMIN_ROLES.includes(role)) {
        response = NextResponse.redirect(new URL("/admin/dashboard", nextUrl));
      } else {
        response = NextResponse.redirect(new URL("/dashboard", nextUrl));
      }
    }

    // Capture referral code if present
    const ref = nextUrl.searchParams.get('ref');
    if (ref) {
      response.cookies.set('eduwala_ref', ref, {
        path: '/',
        maxAge: 60 * 60 * 24 * 90, // 90 days
        sameSite: 'lax',
      });
    }

    return response;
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
          nextUrl.pathname.startsWith("/clarity") ||
          nextUrl.pathname.startsWith("/courses") ||
          nextUrl.pathname.startsWith("/online-courses") ||
          nextUrl.pathname.startsWith("/institutions") ||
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
          nextUrl.pathname.startsWith("/innovation-grant") ||
          nextUrl.pathname.startsWith("/api/marketing") ||
          nextUrl.pathname.startsWith("/next-api/openai");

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
    "/((?!api/auth|_next/static|_next/image|favicon.ico|logo.svg|logo.png|manifest.json|robots.txt|assets|partners|api/marketing|api/openai).*)",
  ],
};