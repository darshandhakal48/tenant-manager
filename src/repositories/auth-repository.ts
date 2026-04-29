"use server";

import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import type { Route } from "next";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { signIn, signOut } from "@/lib/auth";
import { tenants, users } from "@/model";
import type { ActionState } from "@/services/action-types";

export async function registerAction(_previousState: ActionState, formData: FormData): Promise<ActionState> {
  try {
    const name = String(formData.get("name") ?? "").trim();
    const email = String(formData.get("email") ?? "")
      .trim()
      .toLowerCase();
    const password = String(formData.get("password") ?? "");
    const rentShare = Number(String(formData.get("rentShare") ?? "0"));

    if (name.length < 2) {
      throw new Error("Name must be at least 2 characters.");
    }

    if (!email.includes("@")) {
      throw new Error("Email is invalid.");
    }

    if (password.length < 8) {
      throw new Error("Password must have at least 8 characters.");
    }

    if (Number.isNaN(rentShare) || rentShare <= 0) {
      throw new Error("Rent share must be greater than 0.");
    }

    const [existing] = await db.select({ id: users.id }).from(users).where(eq(users.email, email)).limit(1);

    if (existing) {
      throw new Error("An account with this email already exists.");
    }

    const passwordHash = await bcrypt.hash(password, 12);

    const [user] = await db
      .insert(users)
      .values({
        name,
        email,
        passwordHash,
        role: "tenant",
        active: true,
      })
      .returning({ id: users.id });

    if (!user) {
      throw new Error("Unable to create user.");
    }

    await db.insert(tenants).values({
      userId: user.id,
      displayName: name,
      rentShare: rentShare.toFixed(2),
      moveInDate: new Date(),
      active: true,
    });

    return {
      success: true,
      message: "Account created. You can now log in.",
    };
  } catch (error) {
    return {
      success: false,
      message: error instanceof Error ? error.message : "Registration failed.",
    };
  }
}

export async function signInAction(_previousState: ActionState, formData: FormData): Promise<ActionState> {
  try {
    const email = String(formData.get("email") ?? "")
      .trim()
      .toLowerCase();
    const password = String(formData.get("password") ?? "");

    await signIn("credentials", {
      email,
      password,
      redirect: false,
    });

    revalidatePath("/", "layout");
    return {
      success: true,
      message: "Login successful. Redirecting...",
    };
  } catch (error) {
    return {
      success: false,
      message: error instanceof Error ? error.message : "Invalid credentials.",
    };
  }
}

export async function signOutAction() {
  await signOut({ redirect: false });
  redirect("/login" as Route);
}
