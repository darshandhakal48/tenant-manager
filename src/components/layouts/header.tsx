"use client";

import Link from "next/link";
import { LogOut, User } from "lucide-react";
import { signOutAction } from "@/repositories/auth-repository";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { Button } from "@/components/ui/button";
import { MaxWidthWrapper } from "@/components/layouts/max-width-wrapper";

type HeaderProps = {
  userName?: string | null;
  role?: "admin" | "tenant";
};

export function Header({ userName, role }: HeaderProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-white/30 bg-white/80 backdrop-blur">
      <MaxWidthWrapper className="flex h-16 items-center justify-between">
        <Link href="/" className="font-heading text-xl font-semibold text-primary">
          Room Rental
        </Link>
        <div className="flex items-center gap-3">
          <ThemeToggle />
          <div className="hidden items-center gap-2 rounded-md border px-3 py-1.5 text-sm text-muted-foreground md:flex">
            <User className="h-4 w-4" />
            <span>{userName ?? "User"}</span>
            <span className="font-semibold text-foreground">({role ?? "tenant"})</span>
          </div>
          <form action={signOutAction}>
            <Button variant="outline" size="sm" type="submit">
              <LogOut className="mr-2 h-4 w-4" />
              Sign out
            </Button>
          </form>
        </div>
      </MaxWidthWrapper>
    </header>
  );
}
