import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/** Gabungkan kelas Tailwind tanpa konflik. Dipakai semua komponen FE. */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}
