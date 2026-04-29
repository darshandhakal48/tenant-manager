import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type MaxWidthWrapperProps = {
  children: ReactNode;
  className?: string;
};

export function MaxWidthWrapper({ children, className }: MaxWidthWrapperProps) {
  return <div className={cn("mx-auto w-full max-w-7xl px-4 md:px-6", className)}>{children}</div>;
}
