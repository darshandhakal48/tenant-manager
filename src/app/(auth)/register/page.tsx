import Link from "next/link";
import { MaxWidthWrapper } from "@/components/layouts/max-width-wrapper";
import { RegisterForm } from "@/components/forms/register-form";

export default function RegisterPage() {
  return (
    <MaxWidthWrapper className="grid min-h-screen place-items-center py-16">
      <div className="w-full max-w-md space-y-4">
        <RegisterForm />
        <p className="text-center text-sm text-muted-foreground">
          Already registered?{" "}
          <Link href="/login" className="font-semibold text-primary hover:underline">
            Login
          </Link>
        </p>
      </div>
    </MaxWidthWrapper>
  );
}
