"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, MapPin, Phone } from "lucide-react";
import { TakoraLogo } from "@/components/layout/takora-logo";
import { LandingHeader } from "./landing-header";
import { HeroConsole, TRPlaka } from "./hero-console";
import { IstasyonlarScroll } from "./istasyonlar-scroll";
import { RolVePlanlarSection } from "./rol-ve-planlar";

export function LandingView({
  oturumHedefi,
}: {
  oturumHedefi?: string | null;
}) {
  const [servisAdi, setServisAdi] = useState("");
  const gosterilenAd = servisAdi.trim() || "Sizin Oto Servisiniz";

  return (
    <div className="min-h-dvh flex flex-col bg-[#0b0b0d] text-white">
      <LandingHeader oturumHedefi={oturumHedefi} />

      <main className="flex-1">
        <HeroConsole />
        <IstasyonlarScroll />
        <RolVePlanlarSection />

        {/* Kapanış: Kendi Servis Tabelanı Yaz & Kepenkleri Aç */}
        <section className="relative bg-[#0b0b0d] text-white overflow-hidden">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-[0.04]"
            style={{
              backgroundImage:
                "linear-gradient(to right, #ffffff 1px, transparent 1px), linear-gradient(to bottom, #ffffff 1px, transparent 1px)",
              backgroundSize: "48px 48px",
            }}
          />

          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
            <div className="rounded-3xl border border-zinc-800 bg-[#131317] p-6 sm:p-12 grid lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-7">
                <span className="font-mono text-xs font-bold uppercase tracking-widest text-amber-400">
                  [ 40 SANİYEDE KURULUM ]
                </span>
                <h2 className="mt-2.5 text-3xl sm:text-4xl font-bold tracking-tight text-white">
                  Sabah kepengi açtığınızda tüm dükkân cebinizde hazır olsun.
                </h2>
                <p className="mt-3 text-sm sm:text-base text-zinc-400 max-w-xl">
                  Aşağıya dükkânınızın adını yazın, müşterinizin telefonunda
                  görünecek canlı servis kartınızı şimdiden görün.
                </p>

                <div className="mt-6 flex flex-col sm:flex-row gap-3 max-w-lg">
                  <input
                    type="text"
                    value={servisAdi}
                    onChange={(e) => setServisAdi(e.target.value)}
                    maxLength={40}
                    placeholder="Örn: Yıldız Oto Mekanik"
                    aria-label="Servis adınızı yazın"
                    className="flex-1 h-12 rounded-xl border border-zinc-700 bg-zinc-950 px-4 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-amber-400"
                  />
                  <Link
                    href="/kayit"
                    className="inline-flex items-center justify-center gap-2 h-12 px-6 rounded-xl bg-amber-400 hover:bg-amber-300 text-zinc-950 font-semibold text-sm shrink-0 transition-colors"
                  >
                    Hesabı Aç
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>

              {/* Canlı Tabela Önizleme Kartı */}
              <div className="lg:col-span-5">
                <div className="rounded-2xl border border-zinc-700 bg-zinc-950 p-5 shadow-xl">
                  <div className="flex items-center justify-between pb-3.5 mb-3.5 border-b border-zinc-800">
                    <div>
                      <span className="font-mono text-[10px] uppercase tracking-wider text-amber-400 block">
                        MÜŞTERİ TAKİP BAŞLIĞI
                      </span>
                      <div className="text-base font-bold text-white mt-0.5 truncate max-w-[230px]">
                        {gosterilenAd}
                      </div>
                    </div>
                    <TRPlaka plaka="34 TKR 01" kompakt />
                  </div>

                  <div className="rounded-lg bg-emerald-500/15 border border-emerald-500/30 px-3.5 py-2.5 text-xs text-emerald-300 font-medium">
                    ✓ Aracınızın tüm işlemleri tamamlandı, teslim alabilirsiniz.
                  </div>

                  <div className="mt-3.5 pt-3 border-t border-zinc-800/80 flex items-center justify-between text-[11px] text-zinc-400">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3 w-3 text-amber-400" />
                      Sanayi Sitesi · Konum Açık
                    </span>
                    <span className="inline-flex items-center gap-1 text-amber-400 font-medium">
                      <Phone className="h-3 w-3" />
                      Servisi Ara
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Alt Bilgi (Footer) */}
      <footer className="border-t border-zinc-900 bg-[#08080a] text-zinc-400">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div className="flex flex-col gap-2">
            <TakoraLogo href="/" invertText />
            <p className="text-xs text-zinc-500">
              Oto servisler, atölyeler ve araç sahipleri için iş, tahsilat ve plaka geçmişi sistemi.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-5 text-xs font-medium">
            <a href="#istasyonlar" className="hover:text-white transition-colors">
              İş Akışı
            </a>
            <a href="#roller" className="hover:text-white transition-colors">
              Ekip Yetkileri
            </a>
            <a href="#planlar" className="hover:text-white transition-colors">
              Planlar
            </a>
            <Link href="/giris" className="hover:text-white transition-colors">
              Giriş Yap
            </Link>
            <Link
              href="/kayit"
              className="text-amber-400 hover:text-amber-300 transition-colors"
            >
              Ücretsiz Kayıt Ol
            </Link>
          </div>
        </div>
        <div className="border-t border-zinc-900/80 py-4 text-center font-mono text-[11px] text-zinc-600">
          © {new Date().getFullYear()} TAKORA · TÜM HAKLARI SAKLIDIR
        </div>
      </footer>
    </div>
  );
}
