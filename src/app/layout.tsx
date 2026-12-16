import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "SCALE-TEA — Pengendali Takaran, Timer Batch & Log Limbah",
  description:
    "Aplikasi Web PWA Offline-First untuk pemilik dan operator tunggal gerai es teh mikro: panduan takaran 1-tap, timer kesegaran seduhan 4 jam, dan log limbah rupiah.",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "SCALE-TEA",
  },
};

export const viewport: Viewport = {
  themeColor: "#2B4A6F",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <body className="antialiased min-h-screen">{children}</body>
    </html>
  );
}
