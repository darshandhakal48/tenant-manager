import { MaxWidthWrapper } from "@/components/layouts/max-width-wrapper";

export function Footer() {
  return (
    <footer className="mt-auto border-t py-4">
      <MaxWidthWrapper>
        <p className="text-xs text-muted-foreground">© {new Date().getFullYear()} Room Rental Management</p>
      </MaxWidthWrapper>
    </footer>
  );
}
