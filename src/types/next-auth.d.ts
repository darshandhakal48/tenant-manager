import type { UserRole } from "@/model";
import type { DefaultSession } from "next-auth";

declare module "next-auth" {
  interface Session {
    user: DefaultSession["user"] & {
      id: string;
      role: UserRole;
      active: boolean;
    };
  }

  interface User {
    role: UserRole;
    active: boolean;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    role?: UserRole;
    active?: boolean;
    id?: string;
  }
}
