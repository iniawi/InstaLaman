"use client";

import { useEffect, useState } from "react";
import { authFetch } from "@/lib/authFetch";

export default function TestimonialForm({
  defaultBiz = "",
}: {
  defaultBiz?: string;
}) {
  const [name, setName] = useState("");
  const [biz, setBiz] = useState(defaultBiz);
  const [message, setMessage] = useState("");
  const [saved, setSaved] = useState(false); // sudah pernah kirim
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  // Muat testimoni yang pernah ditulis, supaya bisa diedit.
  useEffect(() => {
    (async () => {
      const r = await authFetch("/api/testimonial");
      const d = await r.json().catch(() => ({}));
      if (d.item) {
        setName(d.item.name || "");
        setBiz(d.item.biz || "");
        setMessage(d.item.message || "");
        setSaved(true);
      }
    })();
  }, []);

  async function kirim() {
    setMsg(null);
    setBusy(true);
    const r = await authFetch("/api/testimonial", {
      method: "POST",
      body: JSON.stringify({ name, biz, message }),
    });
    const d = await r.json().catch(() => ({}));
    setBusy(false);
    if (!r.ok)
      return setMsg({ ok: false, text: d.error || "Gagal menyimpan." });
    setSaved(true);
    setMsg({
      ok: true,
      text: "Terima kasih! Testimonimu tampil di halaman awal InstaLaman.",
    });
  }

  async function hapus() {
    if (!confirm("Hapus testimonimu dari halaman awal?")) return;
    setMsg(null);
    setBusy(true);
    const r = await authFetch("/api/testimonial", { method: "DELETE" });
    setBusy(false);
    if (!r.ok) return setMsg({ ok: false, text: "Gagal menghapus." });
    setName("");
    setMessage("");
    setSaved(false);
    setMsg({ ok: true, text: "Testimoni dihapus." });
  }

  return (
    <section className="mt-6 rounded-3xl border border-[#dfe6ee] bg-white p-6">
      <h2 className="font-display text-xl font-bold">Testimoni kamu</h2>
      <p className="mt-1 text-sm text-[#5b6b85]">
        Ceritakan pengalamanmu memakai InstaLaman. Tulisanmu akan tampil di
        halaman awal untuk calon pengguna lain.
      </p>

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <input
          type="text"
          placeholder="Namamu"
          value={name}
          maxLength={40}
          onChange={(e) => setName(e.target.value)}
        />
        <input
          type="text"
          placeholder="Nama usaha (boleh dikosongkan)"
          value={biz}
          maxLength={60}
          onChange={(e) => setBiz(e.target.value)}
        />
      </div>
      <textarea
        className="mt-3"
        rows={4}
        placeholder="Contoh: Halaman usahaku jadi dalam 5 menit, pelanggan sekarang tinggal klik WhatsApp untuk pesan."
        value={message}
        maxLength={240}
        onChange={(e) => setMessage(e.target.value)}
      />
      <div className="mt-1 text-right text-xs text-[#5b6b85]">
        {message.length}/240
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-3">
        <button type="button" className="btn" disabled={busy} onClick={kirim}>
          {busy
            ? "Menyimpan…"
            : saved
              ? "Perbarui testimoni"
              : "Kirim testimoni"}
        </button>
        {saved && (
          <button
            type="button"
            className="btn g"
            disabled={busy}
            onClick={hapus}
          >
            Hapus
          </button>
        )}
        <span
          role="status"
          className={`text-sm font-medium ${msg?.ok ? "text-[#15803d]" : "text-[#d6322e]"}`}
        >
          {msg?.text}
        </span>
      </div>
    </section>
  );
}
