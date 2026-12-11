import clsx, { type ClassValue } from "clsx";

export const cn = (...inputs: ClassValue[]) => clsx(inputs);

export const formatDate = (iso: string) =>
  new Date(iso.length === 10 ? `${iso}T12:00:00` : iso).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

export const formatINR = (n: number) => `₹${n.toLocaleString("en-IN")}`;

export const pct = (part: number, whole: number) => (whole === 0 ? 0 : Math.round((part / whole) * 100));
