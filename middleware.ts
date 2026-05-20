import { auth } from "@/lib/auth";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// Routes that don't require authentication
const publicRoutes = ["/login", "/register", "/api/auth", "/api/health"];

// Routes that require admin role
const adminRoutes = ["/admin", "/api/admin"];

// Routes that require supervisor or higher role
const supervisorRoutes = ["/supervisor", "/api/supervisor", "/reports/approve"];

export default auth((req) => {
  const { pathname } = req.nextUrl;
  const isLoggedIn = !!req.auth;
  const user = req.auth?.user;

  // Allow public routes
  if (publicRoutes.some((route) => pathname.startsWith(route))) {
    return NextResponse.next();
  }

  // Redirect to login if not authenticated
  if (!isLoggedIn) {
    const loginUrl = new URL("/login", req.url);
    loginUrl.searchParams.set("callbackUrl", pathname);
    return NextResponse.redirect(loginUrl);
  }

  // Check admin routes
  if (adminRoutes.some((route) => pathname.startsWith(route))) {
    if (user?.role !== "ADMIN") {
      return NextResponse.json(
        { error: "Unauthorized - Admin access required" },
        { status: 403 }
      );
    }
  }

  // Check supervisor routes
  if (supervisorRoutes.some((route) => pathname.startsWith(route))) {
    const allowedRoles = ["ADMIN", "SUPERVISOR"];
    if (!allowedRoles.includes(user?.role || "")) {
      return NextResponse.json(
        { error: "Unauthorized - Supervisor access required" },
        { status: 403 }
      );
    }
  }

  // Add tenant ID header for API routes
  if (pathname.startsWith("/api/") && user?.tenantId) {
    const response = NextResponse.next();
    response.headers.set("x-tenant-id", user.tenantId);
    return response;
  }

  return NextResponse.next();
});

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public folder
     */
    "/((?!_next/static|_next/image|favicon.ico|public/).*)",
  ],
};
