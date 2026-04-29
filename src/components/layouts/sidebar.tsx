"use client";

import type { ComponentType } from "react";
import { usePathname } from "next/navigation";
import { Building2, FileText, Home, Receipt, Users } from "lucide-react";
import { cn } from "@/lib/utils";
import { useIsMobile } from "@/hooks/use-is-mobile";

type SidebarProps = {
  role: "admin" | "tenant";
};

type NavItem = {
  href: string;
  label: string;
  icon: ComponentType<{ className?: string }>;
};

const adminNav: NavItem[] = [
  { href: "/dashboard/admin", label: "Overview", icon: Home },
  { href: "/dashboard/admin/tenants", label: "Tenants", icon: Users },
  { href: "/dashboard/admin/bills", label: "Bills", icon: Receipt },
  { href: "/dashboard/admin/reports", label: "Reports", icon: FileText },
];

const tenantNav: NavItem[] = [
  { href: "/dashboard/tenant", label: "My Portal", icon: Building2 },
];

export function Sidebar({ role }: SidebarProps) {
  const pathname = usePathname();
  const isMobile = useIsMobile();
  const nav = role === "admin" ? adminNav : tenantNav;

  return (
    <aside className={cn("border-r bg-card/50", isMobile ? "w-16" : "w-72")}>
      <div className="p-4">
        <h2 className={cn("font-heading text-base font-semibold text-foreground", isMobile && "sr-only")}>Navigation</h2>
      </div>
      <nav className="space-y-1 px-2 pb-4">
        {nav.map((item) => {
          const active = pathname === item.href || pathname.startsWith(item.href + "/");
          const Icon = item.icon;
          return (
            <a
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center rounded-md px-3 py-2 text-sm transition",
                active ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-muted hover:text-foreground",
              )}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span className={cn("ml-2", isMobile && "sr-only")}>{item.label}</span>
            </a>
          );
        })}
      </nav>
    </aside>
  );
}
