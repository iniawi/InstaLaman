"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { supabase } from "@/lib/supabaseClient";

// Dipasang di beranda: kalau pengunjung sudah login, langsung masuk ke Dashboard.
// Beranda baru tampil lagi setelah Keluar.
export default function RedirectIfLoggedIn() {
  const router = useRouter();
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) router.replace("/dashboard");
    });
  }, [router]);
  return null;
}
