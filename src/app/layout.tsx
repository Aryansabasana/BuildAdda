import type { Metadata } from "next";
import { Barlow_Condensed, Space_Grotesk, Geist_Mono } from "next/font/google";
import "./globals.css";
import { ArenaMotionProvider } from "@/components/motion/ArenaMotion";

const barlowCondensed = Barlow_Condensed({
  variable: "--font-barlow-condensed",
  subsets: ["latin"],
  weight: ["600", "700", "800"],
});

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "BuildAdda — Futuristic Global Hackathon Arena",
    template: "%s — BuildAdda",
  },
  description:
    "Think big. Build bold. Break limits. Compete in high-stakes engineering hackathons, form squads, ship real software, and claim verified championship credentials.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${barlowCondensed.variable} ${spaceGrotesk.variable} ${geistMono.variable} h-full dark`}
    >
      <body className="min-h-full flex flex-col bg-[#07070A] text-[#F8FAFC] antialiased">
        <ArenaMotionProvider>{children}</ArenaMotionProvider>
      </body>
    </html>
  );
}
