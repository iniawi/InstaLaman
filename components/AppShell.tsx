"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";

// Kerangka halaman setelah login: sidebar di kiri (laptop) / tombol menu di atas (HP).
// Catatan: sengaja tidak memakai tag <nav> karena CSS global memberi gaya khusus pada <nav>.

// match = alamat lain yang ikut menandai menu ini sebagai aktif (mis. membuat halaman baru dianggap bagian Dashboard).
const ITEMS = [
  {
    href: "/dashboard",
    match: ["/dashboard", "/buat"],
    label: "Dashboard",
    d: "M3 12l9-8 9 8M5 10v10h14V10",
  },
  {
    href: "/langganan",
    match: ["/langganan"],
    label: "Langganan",
    d: "M3 7h18v12H3zM3 11h18M7 15h3",
  },
  {
    href: "/template",
    match: ["/template"],
    label: "Galeri template",
    d: "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z",
  },
];

function Icon({ d }: { d: string }) {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={d} />
    </svg>
  );
}

// optional = halaman yang juga boleh dibuka tanpa login (mis. /buat). Kalau belum login, tampil apa adanya tanpa sidebar.
export default function AppShell({
  children,
  optional = false,
}: {
  children: React.ReactNode;
  optional?: boolean;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [email, setEmail] = useState<string | null>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    let alive = true;
    const label = (s: { user: { email?: string | null } } | null) =>
      s ? s.user.email || "Akun saya" : null;
    supabase.auth.getSession().then(({ data }) => {
      if (alive) setEmail(label(data.session));
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_e, session) =>
      setEmail(label(session)),
    );
    return () => {
      alive = false;
      sub.subscription.unsubscribe();
    };
  }, []);

  // Tutup menu HP setiap pindah halaman.
  useEffect(() => setOpen(false), [pathname]);

  async function keluar() {
    await supabase.auth.signOut();
    router.push("/");
  }

  if (optional && !email) return <>{children}</>;

  const panel = (
    <div className="flex h-full flex-col">
      <Link
        href="/dashboard"
        className="px-3 font-display text-[22px] font-bold"
      >
        Insta<span className="text-[#6bb8e8]">Laman</span>
      </Link>

      <div
        role="navigation"
        aria-label="Menu utama"
        className="mt-8 grid gap-1"
      >
        {ITEMS.map((it) => {
          const active = it.match.some(
            (m) => pathname === m || pathname.startsWith(m + "/"),
          );
          return (
            <Link
              key={it.href}
              href={it.href}
              aria-current={active ? "page" : undefined}
              className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition ${active ? "bg-[#fff6ee] text-[#f0813a]" : "text-[#12274a] hover:bg-[#f3f6fa]"}`}
            >
              <Icon d={it.d} />
              {it.label}
            </Link>
          );
        })}
      </div>

      <div className="mt-auto border-t border-[#eef3f8] pt-4">
        <div className="truncate px-3 text-xs text-[#5b6b85]">
          {email ?? "…"}
        </div>
        <button
          type="button"
          onClick={keluar}
          className="mt-2 flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-semibold text-[#5b6b85] hover:bg-[#f3f6fa] hover:text-[#d6322e]"
        >
          <Icon d="M9 21H5V3h4M16 17l5-5-5-5M21 12H9" />
          Keluar
        </button>
      </div>
    </div>
  );

  return (
    <div data-shell className="min-h-screen bg-[#fbfaf7] text-[#12274a]">
      {/* Sidebar laptop */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-60 border-r border-[#dfe6ee] bg-white p-4 lg:block">
        {panel}
      </aside>

      {/* Bilah atas HP */}
      <div className="sticky top-0 z-30 flex items-center justify-between border-b border-[#dfe6ee] bg-white/95 px-4 py-3 backdrop-blur lg:hidden">
        <Link href="/dashboard" className="font-display text-xl font-bold">
          Insta<span className="text-[#6bb8e8]">Laman</span>
        </Link>
        <button
          type="button"
          aria-label="Buka menu"
          aria-expanded={open}
          onClick={() => setOpen(true)}
          className="grid h-10 w-10 place-items-center rounded-xl border border-[#dfe6ee]"
        >
          <Icon d="M4 7h16M4 12h16M4 17h16" />
        </button>
      </div>

      {/* Menu HP (laci) */}
      {open && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <button
            type="button"
            aria-label="Tutup menu"
            className="absolute inset-0 bg-[#12274a]/40"
            onClick={() => setOpen(false)}
          />
          <aside className="absolute inset-y-0 left-0 w-72 bg-white p-4 shadow-xl">
            {panel}
          </aside>
        </div>
      )}

      <div className="lg:pl-60">{children}</div>
    </div>
  );
}
