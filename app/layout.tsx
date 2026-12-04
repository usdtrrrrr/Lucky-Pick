import type { Metadata } from "next";
import {
  Baloo_2,
  JetBrains_Mono,
  Plus_Jakarta_Sans,
  VT323,
} from "next/font/google";
import type { ReactNode } from "react";
import "./globals.css";

const baloo2 = Baloo_2({
  subsets: ["latin", "vietnamese"],
  weight: ["500", "600", "700", "800"],
  variable: "--font-arcade-display",
  display: "swap",
});

const vt323 = VT323({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-arcade-pixel",
  display: "swap",
});

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-plus-jakarta",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "lucky-pick",
  description:
    "Lucky Pick — Next.js App Router application scaffold with a swappable repository pattern and stubbed authentication.",
  openGraph: {
    title: "lucky-pick",
    description:
      "Lucky Pick — Next.js App Router application scaffold with a swappable repository pattern and stubbed authentication.",
    type: "website",
  },
};

interface RootLayoutProps {
  children: ReactNode;
}

export default function RootLayout({ children }: RootLayoutProps) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${baloo2.variable} ${vt323.variable} ${plusJakartaSans.variable} ${jetbrainsMono.variable}`}
    >
      <body className="arcade-backdrop text-zinc-950 antialiased transition-colors duration-150 dark:text-zinc-50">
        {children}
      </body>
    </html>
  );
}
