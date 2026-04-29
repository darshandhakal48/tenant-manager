import Link from "next/link";
import { LoginForm } from "@/components/forms/login-form";
import { MaxWidthWrapper } from "@/components/layouts/max-width-wrapper";

export default function LoginPage() {
  return (
    <MaxWidthWrapper className="grid min-h-screen place-items-center py-16">
      <div className="w-full max-w-md space-y-4">
        <LoginForm />
        <p className="text-center text-sm text-muted-foreground">
          Need an account?{" "}
          <Link href="/register" className="font-semibold text-primary hover:underline">
            Register
          </Link>
        </p>
      </div>
    </MaxWidthWrapper>
  );
}
