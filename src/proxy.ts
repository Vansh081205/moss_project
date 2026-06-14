import { NextResponse } from "next/server";
import NextAuth from "next-auth";

const { auth } = NextAuth({
  providers: [],
  pages: {
    signIn: "/login",
  },
  callbacks: {
    async session({ session, token }) {
      if (session.user) {
        (session.user as any).role = token.role;
        (session.user as any).companyId = token.companyId;
      }
      return session;
    }
  }
});

// Define protected routes and their required roles
const protectedRoutes = [
  { path: "/company-dashboard", roles: ["CompanyAdmin", "PlatformAdmin"] },
  { path: "/dashboard", roles: ["User", "CompanyAdmin", "PlatformAdmin"] },
  { path: "/technician", roles: ["User", "CompanyAdmin", "PlatformAdmin"] }
];

export default auth((req) => {
  const { nextUrl } = req;
  const isLoggedIn = !!req.auth;
  // If role is undefined, default to "User" to prevent infinite loops for old accounts
  const userRole = (req.auth?.user as any)?.role || "User";

  // Find if the current path matches any protected route
  const route = protectedRoutes.find(r => nextUrl.pathname.startsWith(r.path));

  // If trying to access a protected route
  if (route) {
    if (!isLoggedIn) {
      return NextResponse.redirect(new URL("/login", nextUrl));
    }

    // Check if user has required role
    if (!route.roles.includes(userRole)) {
      const fallbackUrl = userRole === "CompanyAdmin" ? "/company-dashboard" : "/dashboard";
      // Prevent infinite redirect
      if (nextUrl.pathname !== fallbackUrl) {
        return NextResponse.redirect(new URL(fallbackUrl, nextUrl));
      }
    }
  }

  // Prevent logged-in users from seeing login/register pages
  if (isLoggedIn && (nextUrl.pathname === "/login" || nextUrl.pathname === "/register")) {
    const fallbackUrl = userRole === "CompanyAdmin" ? "/company-dashboard" : "/dashboard";
    return NextResponse.redirect(new URL(fallbackUrl, nextUrl));
  }

  return NextResponse.next();
});

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico).*)'],
};
