import { clsx, type ClassValue } from "clsx";
import { format } from "date-fns";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

export function formatCurrency(value: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(value);
}

export function formatPeriod(month: number, year: number): string {
  return format(new Date(year, month - 1), "MMMM yyyy");
}

export function parseNumber(value: string | null): number {
  if (!value) {
    return 0;
  }

  const parsed = Number(value);

  if (Number.isNaN(parsed)) {
    throw new Error("Invalid numeric value.");
  }

  return parsed;
}

export function parseInteger(value: string | null, fieldName: string): number {
  if (!value) {
    throw new Error(`${fieldName} is required.`);
  }

  const parsed = Number.parseInt(value, 10);

  if (Number.isNaN(parsed)) {
    throw new Error(`${fieldName} must be a valid number.`);
  }

  return parsed;
}

export function getCurrentPeriod(): { month: number; year: number } {
  const now = new Date();
  return { month: now.getMonth() + 1, year: now.getFullYear() };
}

export function toBase64(data: Uint8Array<ArrayBufferLike>): string {
  return Buffer.from(data).toString("base64");
}
