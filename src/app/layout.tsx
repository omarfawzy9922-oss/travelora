import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Playfair_Display, Manrope } from "next/font/google";
import "./globals.css";
import Providers from "@/components/Providers";
import Chrome from "@/components/Chrome";
import LoadingScreen from "@/components/LoadingScreen";

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair",
  style: ["normal", "italic"],
  weight: ["400", "500", "600", "700"],
});

const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-manrope",
  weight: ["400", "500", "600", "700", "800"],
});

export const metadata: Metadata = {
  title: { default: "TRAVELORA — Explore The World", template: "%s | TRAVELORA" },
  description:
    "TRAVELORA is a premium travel agency crafting unforgettable journeys — luxury escapes, honeymoons, family adventures and more across 50+ countries.",
  keywords: ["travel", "tours", "honeymoon", "luxury travel", "adventure", "TRAVELORA"],
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${playfair.variable} ${manrope.variable}`}>
      <body className="bg-cream font-sans text-ink antialiased">
        <Providers>
          <LoadingScreen />
          <Chrome>{children}</Chrome>
        </Providers>
      </body>
    </html>
  );
}
