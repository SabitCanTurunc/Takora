import { Car, ScanLine, ShieldCheck, Wrench } from "lucide-react";
import { TakoraLogo } from "@/components/layout/takora-logo";

const OZELLIKLER = [
  {
    icon: ScanLine,
    baslik: "AI Plaka & Ruhsat Okuma",
    aciklama: "Fotoğraftan plaka, marka ve modeli saniyeler içinde otomatik doldurun.",
  },
  {
    icon: Wrench,
    baslik: "İş, Tahsilat ve Borç Takibi",
    aciklama: "Atölyedeki tüm araçları, aşamaları ve açık bakiyeleri tek ekrandan yönetin.",
  },
  {
    icon: Car,
    baslik: "Plakayla Servis Geçmişi",
    aciklama: "Araç sahipleri Garajım ekranından araçlarının bakım geçmişine anında ulaşsın.",
  },
];

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-dvh grid lg:grid-cols-[1.05fr_1fr] bg-zinc-50 dark:bg-zinc-950">
      {/* Sol Marka & Ürün Paneli (Masaüstü) */}
      <div className="hidden lg:flex relative flex-col justify-between p-10 xl:p-14 bg-zinc-950 text-white overflow-hidden border-r border-zinc-800/80">
        {/* Arka plan sıcak vurgu ve ince ızgara */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-32 -left-24 h-[420px] w-[420px] rounded-full opacity-20 blur-3xl"
          style={{
            background:
              "radial-gradient(circle, rgba(251,191,36,0.85) 0%, rgba(249,115,22,0.35) 45%, transparent 75%)",
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.04]"
          style={{
            backgroundImage:
              "linear-gradient(to right, #ffffff 1px, transparent 1px), linear-gradient(to bottom, #ffffff 1px, transparent 1px)",
            backgroundSize: "36px 36px",
          }}
        />

        <div className="relative z-10 flex items-center justify-between">
          <TakoraLogo href="/giris" invertText />
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-zinc-300">
            <ShieldCheck className="h-3.5 w-3.5 text-amber-400" />
            Yeni Nesil Servis &amp; Araç Platformu
          </span>
        </div>

        <div className="relative z-10 max-w-lg my-auto py-10">
          <h1 className="text-3xl xl:text-4xl font-bold tracking-tight leading-[1.18] text-white">
            Atölyenizin iş akışını ve aracınızın geçmişini{" "}
            <span className="bg-gradient-to-r from-amber-300 to-orange-400 bg-clip-text text-transparent">
              tek merkezde
            </span>{" "}
            buluşturun.
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-zinc-400">
            Sanayi esnafı için hızlı iş ve borç defteri yönetimi; araç sahipleri için şeffaf, plakayla sorgulanabilir dijital servis kaydı.
          </p>

          <div className="mt-8 flex flex-col gap-3.5">
            {OZELLIKLER.map((o) => {
              const Icon = o.icon;
              return (
                <div
                  key={o.baslik}
                  className="flex items-start gap-3.5 rounded-2xl border border-white/10 bg-white/[0.03] p-4 backdrop-blur-xs"
                >
                  <div className="h-9 w-9 rounded-xl bg-amber-500/15 border border-amber-400/20 flex items-center justify-center shrink-0">
                    <Icon className="h-4 w-4 text-amber-400" />
                  </div>
                  <div>
                    <div className="text-sm font-semibold text-zinc-100">
                      {o.baslik}
                    </div>
                    <div className="text-xs text-zinc-400 mt-0.5 leading-relaxed">
                      {o.aciklama}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="relative z-10 flex items-center justify-between text-xs text-zinc-500">
          <span>© {new Date().getFullYear()} Takora</span>
          <span>Güvenli Bulut Altyapısı</span>
        </div>
      </div>

      {/* Sağ Form Alanı */}
      <div className="flex flex-col min-h-dvh justify-between px-4 py-6 sm:px-8">
        <div className="flex items-center justify-center lg:hidden pt-2">
          <TakoraLogo href="/giris" />
        </div>
        <div className="hidden lg:block" />

        <div className="w-full max-w-[420px] mx-auto my-6">
          {children}
        </div>

        <p className="text-center text-xs text-zinc-400 pb-1 lg:opacity-0">
          © {new Date().getFullYear()} Takora. Tüm hakları saklıdır.
        </p>
      </div>
    </div>
  );
}
