import type { Metadata, Viewport } from "next";
import { Manrope, Work_Sans } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

const workSans = Work_Sans({
  variable: "--font-work-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "TeachEasy — Educator Workspace",
  description: "A calm, focused workspace for teachers: classrooms, homework, lesson plans, notes, timetable.",
  icons: { icon: "/logo.svg" },
};

export const viewport: Viewport = {
  themeColor: "#005344",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${manrope.variable} ${workSans.variable} antialiased`}
        style={{ fontFamily: "var(--font-work-sans), sans-serif" }}
      >
        {children}
        <Toaster />
        <Sonner />
      </body>
    </html>
  );
}
