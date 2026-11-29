import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabaseAdmin";
import { getUser, unauthorized } from "@/lib/serverAuth";

const clean = (v: unknown, max: number) =>
  String(v ?? "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, max);

// Ambil testimoni milik pengguna yang login (kalau ada).
export async function GET(req: NextRequest) {
  const user = await getUser(req);
  if (!user) return unauthorized();
  const { data } = await supabaseAdmin
    .from("testimonials")
    .select("name, biz, message")
    .eq("user_id", user.id)
    .maybeSingle();
  return NextResponse.json({ item: data ?? null });
}

// Simpan / ubah testimoni (satu pengguna satu testimoni).
export async function POST(req: NextRequest) {
  const user = await getUser(req);
  if (!user) return unauthorized();

  const body = await req.json().catch(() => ({}));
  const name = clean(body.name, 40);
  const biz = clean(body.biz, 60);
  const message = clean(body.message, 240);

  if (name.length < 2)
    return NextResponse.json({ error: "Isi namamu dulu ya." }, { status: 400 });
  if (message.length < 10)
    return NextResponse.json(
      { error: "Testimoni terlalu pendek, tulis minimal 10 huruf." },
      { status: 400 },
    );

  // Hanya pengguna yang sudah punya halaman yang boleh menulis testimoni.
  const { count } = await supabaseAdmin
    .from("umkm")
    .select("id", { count: "exact", head: true })
    .eq("owner_id", user.id);
  if (!count)
    return NextResponse.json(
      { error: "Buat halaman usahamu dulu sebelum menulis testimoni." },
      { status: 403 },
    );

  const { error } = await supabaseAdmin
    .from("testimonials")
    .upsert(
      { user_id: user.id, name, biz: biz || null, message },
      { onConflict: "user_id" },
    );
  if (error)
    return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}

// Hapus testimoni milik sendiri.
export async function DELETE(req: NextRequest) {
  const user = await getUser(req);
  if (!user) return unauthorized();
  const { error } = await supabaseAdmin
    .from("testimonials")
    .delete()
    .eq("user_id", user.id);
  if (error)
    return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}
