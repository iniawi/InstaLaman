"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import "./Testimonials.css";

type T = { id: string; name: string; biz: string | null; message: string };

export default function Testimonials() {
  const [items, setItems] = useState<T[]>([]);

  useEffect(() => {
    let alive = true;
    supabase
      .from("testimonials")
      .select("id, name, biz, message")
      .eq("approved", true)
      .order("created_at", { ascending: false })
      .limit(9)
      .then(({ data, error }) => {
        if (!alive) return;
        if (error) {
          console.warn("[Testimonials] gagal membaca:", error.message);
          return;
        }
        setItems((data as T[]) || []);
      });
    return () => {
      alive = false;
    };
  }, []);

  // Belum ada testimoni: bagian ini tidak ditampilkan sama sekali.
  if (items.length === 0) return null;

  return (
    <section id="testimoni" className="sec alt">
      <div className="wrap">
        <h2 className="st">Kata mereka yang sudah mencoba</h2>
        <p className="sub2">
          Cerita langsung dari pemilik usaha yang membuat halamannya di
          InstaLaman.
        </p>
        <div className="tm-cols">
          {items.map((t, i) => (
            <figure className={`tm-card tm-c${i % 4}`} key={t.id}>
              <blockquote>“{t.message}”</blockquote>
              <figcaption className="tm-by">
                <span className="tm-av" aria-hidden>
                  {t.name.trim().charAt(0).toUpperCase()}
                </span>
                <span>
                  <b>{t.name}</b>
                  {t.biz && <small>{t.biz}</small>}
                </span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
