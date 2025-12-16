import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin", "cyrillic"] });

export const metadata: Metadata = {
  title: "Bahor davlat raqs ansambli | Mukarrama Turg'unboyeva nomidagi",
  description: "O'zbekistonning yetakchi davlat raqs ansambli. Milliy raqs san'atining yuksak namoyishi.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="uz">
      <body className={inter.className}>{children}</body>
    </html>
  );
}
