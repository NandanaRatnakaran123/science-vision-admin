import type { Metadata, Viewport } from "next";
import "./globals.css";
import { SITE } from "@/config/site";

export const metadata: Metadata = { title: SITE.name, description: SITE.description };

// Same light theme on every device, even when the phone is in dark mode.
export const viewport: Viewport = { colorScheme: "only light", themeColor: "#0e7490" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
