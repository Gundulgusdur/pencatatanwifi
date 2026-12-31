import type { Metadata } from "next";
import { Comfortaa, IBM_Plex_Mono } from "next/font/google";
import "./globals.css";

// Font mengikuti referensi visual Saweria.co:
// Comfortaa (heading/brand) + IBM Plex Mono (body/tabel/angka).
const comfortaa = Comfortaa({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-comfortaa",
});
const ibmPlexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-plex-mono",
});

export const metadata: Metadata = {
  title: "Pencatatan WiFi — ISP Billing",
  description:
    "Aplikasi pencatatan pelanggan & penagihan bisnis internet (ISP) sederhana",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="id"
      className={`${comfortaa.variable} ${ibmPlexMono.variable} h-full`}
    >
      <body className="min-h-full">{children}</body>
    </html>
  );
}
