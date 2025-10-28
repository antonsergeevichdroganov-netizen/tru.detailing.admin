import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Link from "next/link";
import Header from "@/components/ui/Header";
import SwRegister from "@/components/pwa/SwRegister";
import InstallPrompt from "@/components/pwa/InstallPrompt";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "TruDetailing — мойка и детейлинг",
  description:
    "TruDetailing: запись на мойку и детейлинг, цены, время, оплата переводом на карту, QR, наличные.",
  manifest: "/manifest-client.webmanifest",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ru">
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased`}>
        <SwRegister />
        {/* Хедер вынесен в отдельный компонент, который скрывает клиентские ссылки в админ-разделе */}
        <Header />
        <main>{children}</main>
        <footer className="px-6 py-8 text-center text-sm text-zinc-600 dark:text-zinc-400">
          © {new Date().getFullYear()} TruDetailing. Адаптировано для России.
        </footer>
        <InstallPrompt />
      </body>
    </html>
  );
}
