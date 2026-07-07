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
      <head>
        {/* Material Symbols Outlined icon font — loaded via <link> because next/font
            doesn't support icon fonts (which need ligature feature enabled). */}
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@20..48,100..700,0..1,-50..200&display=swap"
        />
      </head>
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
