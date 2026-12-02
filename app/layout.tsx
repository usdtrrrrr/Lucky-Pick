import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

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
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}
