import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { isAuthPage, isDashboardPage } from "@/lib/auth/proxy-helper";

export default auth((request) => {
  const { nextUrl } = request;
  const isAuthenticated = Boolean(request.auth?.user);
  const role = request.auth?.user?.role;
  const isAuthRoute = isAuthPage(request);
  const isDashboardRoute = isDashboardPage(request);

  if (!isAuthenticated && isDashboardRoute) {
    return NextResponse.redirect(new URL("/login", nextUrl));
  }

  if (isAuthenticated && isAuthRoute) {
    if (role === "admin") {
      return NextResponse.redirect(new URL("/dashboard/admin", nextUrl));
    }

    return NextResponse.redirect(new URL("/dashboard/tenant", nextUrl));
  }

  if (isAuthenticated && nextUrl.pathname.startsWith("/dashboard/admin") && role !== "admin") {
    return NextResponse.redirect(new URL("/dashboard/tenant", nextUrl));
  }

  if (isAuthenticated && nextUrl.pathname.startsWith("/dashboard/tenant") && role !== "tenant") {
    return NextResponse.redirect(new URL("/dashboard/admin", nextUrl));
  }

  return NextResponse.next();
});

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\..*).*)"],
};
