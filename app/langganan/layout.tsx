import type { Metadata } from "next";
import AppShell from "@/components/AppShell";

// Halaman pribadi: jangan dimasukkan ke hasil pencarian.
export const metadata: Metadata = {
  title: "Langganan · InstaLaman",
  robots: { index: false, follow: false },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <AppShell>{children}</AppShell>;
}
