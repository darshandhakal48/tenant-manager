import type { Route } from "next";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import type { ReactNode } from "react";

export default async function AdminLayout({ children }: { children: ReactNode }) {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/login" as Route);
  }

  if (session.user.role !== "admin") {
    redirect("/dashboard/tenant" as Route);
  }

  return <>{children}</>;
}
