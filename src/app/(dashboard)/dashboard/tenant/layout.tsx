import type { Route } from "next";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import type { ReactNode } from "react";

export default async function TenantLayout({ children }: { children: ReactNode }) {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/login" as Route);
  }

  if (session.user.role !== "tenant") {
    redirect("/dashboard/admin" as Route);
  }

  return <>{children}</>;
}
