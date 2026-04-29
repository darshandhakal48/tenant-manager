import type { NextRequest } from "next/server";

export function isAuthPage(request: NextRequest) {
  return request.nextUrl.pathname.startsWith("/login") || request.nextUrl.pathname.startsWith("/register");
}

export function isDashboardPage(request: NextRequest) {
  return request.nextUrl.pathname.startsWith("/dashboard");
}
