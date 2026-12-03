import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import { SiteFooter, SiteHeader } from "@/components/nav";

export const metadata: Metadata = {
  title: "Uzbekistan Trip Planner · Bukhara → Jizzakh → Zaamin → Tashkent → Amirsoy → Samarkand → Qarshi",
  description:
    "Plan your 6-day Uzbekistan trip for three friends: places, entry fees, cheapest transport, train timings and shared budget.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-stone-50 font-sans text-stone-900 antialiased">
        <SiteHeader />
        <div className="min-h-[calc(100vh-8rem)]">{children}</div>
        <SiteFooter />
      </body>
    </html>
  );
}
