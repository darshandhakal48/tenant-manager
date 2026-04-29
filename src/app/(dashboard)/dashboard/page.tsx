import type { Route } from "next";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";

export default async function DashboardRootPage() {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/login" as Route);
  }

  if (session.user.role === "admin") {
    redirect("/dashboard/admin" as Route);
  }

  redirect("/dashboard/tenant" as Route);
}
