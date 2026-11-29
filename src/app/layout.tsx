import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "VayuMitra — Urban Indian Air Quality & Winter Smog Assistant",
  description:
    "Personalized air quality dashboard for Indian cities. Get CPCB NAQI readings, daily routine plans, indoor air coaching, and sustainable lifestyle impact estimates powered by Gemini AI.",
  keywords: [
    "air quality",
    "AQI India",
    "NAQI",
    "PM2.5",
    "smog",
    "pollution",
    "VayuMitra",
    "CPCB",
    "winter smog",
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-gray-50 text-gray-900`}
      >
        {/* Skip to main content link (WCAG 2.1 AA) */}
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:px-4 focus:py-2 focus:bg-blue-600 focus:text-white focus:rounded-lg focus:shadow-lg focus-visible:ring-2 focus-visible:ring-white"
        >
          Skip to main content
        </a>
        {children}
      </body>
    </html>
  );
}
