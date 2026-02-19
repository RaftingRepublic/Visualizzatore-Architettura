import { Geist } from "next/font/google";
import type { Metadata } from "next";
import "./globals.css";

const inter = Geist({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "Visualizzatore Architetturale",
  description: "Schema-Driven Architecture Viewer powered by React Flow",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="it" className={inter.className}>
      <body>{children}</body>
    </html>
  );
}
