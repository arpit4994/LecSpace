import type { Metadata } from "next";
import { Inter, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { siteConfig } from "@/config/site";
import { NameProvider } from "@/components/NameProvider";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-plus-jakarta",
  display: "swap",
  weight: ["500", "600", "700"],
});

export const metadata: Metadata = {
  title: `${siteConfig.brandName} — Explore Batches`,
  description:
    "LecSpace — Spoken English by Anaa Ma'am video lectures and class notes.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${plusJakarta.variable} dark`}>
      <body className="min-h-screen bg-[#101118] text-[#F3F4F6] font-sans antialiased">
        <NameProvider>{children}</NameProvider>
      </body>
    </html>
  );
}
