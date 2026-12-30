"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Menu, X } from "lucide-react";
import { TakoraLogo } from "@/components/layout/takora-logo";

const NAV_LINKLER = [
  { href: "#istasyonlar", etiket: "İş Akışı" },
  { href: "#roller", etiket: "Ekip Yetkileri" },
  { href: "#garaj", etiket: "Plaka Geçmişi" },
  { href: "#planlar", etiket: "Üyelik Planları" },
];

export function LandingHeader({
  oturumHedefi,
}: {
  oturumHedefi?: string | null;
}) {
  const [mobilAcik, setMobilAcik] = useState(false);
  const [scrollOran, setScrollOran] = useState(0);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    let ticking = false;
    function onScroll() {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(() => {
        const y = window.scrollY;
        const max =
          document.documentElement.scrollHeight - window.innerHeight;
        setScrolled(y > 16);
        setScrollOran(max > 0 ? Math.min(100, Math.max(0, (y / max) * 100)) : 0);
        ticking = false;
      });
    }
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!mobilAcik) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setMobilAcik(false);
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [mobilAcik]);

  return (
    <header
      className={`sticky top-0 z-50 transition-colors duration-200 ${
        scrolled || mobilAcik
          ? "bg-[#0b0b0d]/95 backdrop-blur-md border-b border-zinc-800/90"
          : "bg-[#0b0b0d] border-b border-zinc-900"
      }`}
    >
      {/* Üst Mekanik Kaydırma Ölçeği */}
      <div className="h-[2px] w-full bg-zinc-900 overflow-hidden">
        <div
          className="h-full bg-gradient-to-r from-amber-500 to-orange-500 transition-[width] duration-75"
          style={{ width: `${scrollOran}%` }}
        />
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <TakoraLogo href="/" invertText />
          <span className="hidden xl:inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-widest text-zinc-500 border-l border-zinc-800 pl-3">
            <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
            Atölye &amp; Servis Sistemi
          </span>
        </div>

        {/* Masaüstü Navigasyon */}
        <nav className="hidden md:flex items-center gap-1">
          {NAV_LINKLER.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="px-3.5 py-2 text-sm text-zinc-300 hover:text-white transition-colors rounded-lg hover:bg-white/[0.04]"
            >
              {item.etiket}
            </a>
          ))}
        </nav>

        {/* Masaüstü Giriş / Kayıt Aksiyonları */}
        <div className="hidden md:flex items-center gap-2.5">
          {oturumHedefi && (
            <Link
              href={oturumHedefi}
              className="font-mono text-xs text-amber-400 hover:text-amber-300 px-2.5 py-1.5 rounded-md border border-amber-500/30 bg-amber-500/10 transition-colors"
            >
              Açık Panele Dön →
            </Link>
          )}
          <Link
            href="/giris"
            className="px-4 py-2 text-sm font-medium text-zinc-200 hover:text-white rounded-lg border border-zinc-800 hover:border-zinc-700 bg-zinc-900/70 transition-colors"
          >
            Giriş Yap
          </Link>
          <Link
            href="/kayit"
            className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-zinc-950 bg-amber-400 hover:bg-amber-300 rounded-lg transition-colors shadow-2xs"
          >
            Kayıt Ol
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {/* Mobil Hamburger Butonu */}
        <button
          type="button"
          onClick={() => setMobilAcik((v) => !v)}
          aria-expanded={mobilAcik}
          aria-label={mobilAcik ? "Menüyü kapat" : "Menüyü aç"}
          className="md:hidden inline-flex items-center justify-center h-10 w-10 rounded-lg border border-zinc-800 bg-zinc-900 text-zinc-100 hover:bg-zinc-800 transition-colors"
        >
          {mobilAcik ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobil Hamburger Çekmecesi */}
      {mobilAcik && (
        <div className="md:hidden border-t border-zinc-800 bg-[#0b0b0d] px-4 pt-3 pb-6 shadow-2xl">
          <nav className="flex flex-col divide-y divide-zinc-800/80">
            {NAV_LINKLER.map((item, idx) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobilAcik(false)}
                className="flex items-center justify-between py-3.5 text-base font-medium text-zinc-200 hover:text-amber-400 transition-colors"
              >
                <span>{item.etiket}</span>
                <span className="font-mono text-xs text-zinc-600">
                  0{idx + 1}
                </span>
              </a>
            ))}
          </nav>

          <div className="mt-5 flex flex-col gap-2.5 pt-4 border-t border-zinc-800">
            {oturumHedefi && (
              <Link
                href={oturumHedefi}
                onClick={() => setMobilAcik(false)}
                className="w-full py-3 px-4 rounded-xl text-center font-mono text-xs uppercase tracking-wider text-amber-300 border border-amber-500/30 bg-amber-500/10"
              >
                Açık Oturum Paneline Geç →
              </Link>
            )}
            <div className="grid grid-cols-2 gap-2.5">
              <Link
                href="/giris"
                onClick={() => setMobilAcik(false)}
                className="py-3 px-4 rounded-xl text-center text-sm font-semibold text-white border border-zinc-700 bg-zinc-900 hover:bg-zinc-800 transition-colors"
              >
                Giriş Yap
              </Link>
              <Link
                href="/kayit"
                onClick={() => setMobilAcik(false)}
                className="inline-flex items-center justify-center gap-1.5 py-3 px-4 rounded-xl text-sm font-semibold text-zinc-950 bg-amber-400 hover:bg-amber-300 transition-colors"
              >
                Kayıt Ol
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
