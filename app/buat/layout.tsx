import AppShell from "@/components/AppShell";

// /buat boleh dipakai tanpa login. Sidebar hanya muncul kalau pengunjung sudah login.
export default function Layout({ children }: { children: React.ReactNode }) {
  return <AppShell optional>{children}</AppShell>;
}
