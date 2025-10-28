import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "TruDetailing Admin",
  manifest: "/manifest-admin.webmanifest",
};

export default function AdminLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return <>{children}</>; // Наследуем корневой layout, добавляем только свои метаданные
}