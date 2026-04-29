import { auth } from "@/lib/auth/auth";
import type { UserRole } from "@/model";

export async function requireSession() {
  const session = await auth();

  if (!session?.user?.id) {
    throw new Error("Unauthorized");
  }

  return session;
}

export async function requireRole(role: UserRole) {
  const session = await requireSession();

  if (session.user.role !== role) {
    throw new Error("Forbidden");
  }

  return session;
}

export async function requireAnyRole(roles: UserRole[]) {
  const session = await requireSession();

  if (!roles.includes(session.user.role)) {
    throw new Error("Forbidden");
  }

  return session;
}
