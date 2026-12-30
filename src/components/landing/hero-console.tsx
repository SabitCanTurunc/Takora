"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Gauge,
  PackageCheck,
  PhoneOff,
  Wrench,
} from "lucide-react";

type OrnekIs = {
  kod: string;
  plaka: string;
  arac: string;
  km: string;
  islem: string;
  usta: string;
  musteri: string;
  tutar: string;
  notlar: Record<number, { saat: string; metin: string }>;
};

const ORNEK_ISLER: OrnekIs[] = [
  {
    kod: "IS-0482",
    plaka: "34 TKR 064",
    arac: "VW Passat 2.0 TDI",
    km: "184.200",
    islem: "Triger Seti & Devirdaim Değişimi",
    usta: "Murat Usta",
    musteri: "Kemal Aydın",
    tutar: "₺14.800",
    notlar: {
      0: { saat: "09:15", metin: "Araç kabul edildi, km ve ruhsat kaydı açıldı." },
      1: { saat: "11:40", metin: "Eski devirdaim pompası söküldü, fotoğraflandı." },
      2: { saat: "15:10", metin: "Antifriz ve yol testi tamam. Teslime hazır." },
      3: { saat: "17:05", metin: "Müşteriye teslim edildi. 10 ay hatırlatması aktif." },
    },
  },
  {
    kod: "IS-0483",
    plaka: "06 OST 418",
    arac: "Ford Transit 350L",
    km: "261.900",
    islem: "Baskı Balata & Volan Revizyonu",
    usta: "Hasan Usta",
    musteri: "Özkan Nakliyat",
    tutar: "₺22.500",
    notlar: {
      0: { saat: "08:50", metin: "Çekiciyle giriş yaptı, şanzıman kontrol sırada." },
      1: { saat: "12:20", metin: "Şanzıman indirildi, oynar göbek volan değişiyor." },
      2: { saat: "16:45", metin: "Debriyaj ayarı ve test sürüşü bitti, araç hazır." },
      3: { saat: "18:00", metin: "₺15.000 tahsil edildi, kalan açık hesap defterde." },
    },
  },
  {
    kod: "IS-0484",
    plaka: "35 KSK 092",
    arac: "Renault Megane 1.5 dCi",
    km: "118.450",
    islem: "Periyodik Yağ & Ön Fren Balata",
    usta: "Emre Usta",
    musteri: "Selin Demir",
    tutar: "₺6.400",
    notlar: {
      0: { saat: "10:30", metin: "Plaka kameradan okundu, kayıt 8 saniyede açıldı." },
      1: { saat: "11:05", metin: "5W-30 yağ, filtre grubu ve ön balatalar takılıyor." },
      2: { saat: "12:15", metin: "Tüm kontroller tamamlandı, araç otoparkta hazır." },
      3: { saat: "13:00", metin: "Kartla tahsilat kapatıldı, servis geçmişine işlendi." },
    },
  },
];

const ASAMALAR = [
  { ad: "Sırada", musteriBaslik: "Aracınız Sırada", renk: "bg-zinc-700 text-zinc-200", telefonRenk: "bg-zinc-800 text-zinc-200 border-zinc-700", icon: Clock },
  { ad: "Liftte", musteriBaslik: "Usta Aracınızda Çalışıyor", renk: "bg-sky-500 text-zinc-950", telefonRenk: "bg-sky-500/15 text-sky-300 border-sky-500/30", icon: Wrench },
  { ad: "Hazır", musteriBaslik: "Aracınız Teslime Hazır", renk: "bg-emerald-400 text-zinc-950", telefonRenk: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30", icon: CheckCircle2 },
  { ad: "Teslim", musteriBaslik: "Teslim Edildi · İyi Yolculuklar", renk: "bg-amber-400 text-zinc-950", telefonRenk: "bg-amber-500/15 text-amber-300 border-amber-500/30", icon: PackageCheck },
];

export function TRPlaka({
  plaka,
  kompakt = false,
}: {
  plaka: string;
  kompakt?: boolean;
}) {
  return (
    <div
      className={`inline-flex items-stretch rounded-md border-2 border-zinc-900 bg-white text-zinc-950 shadow-sm overflow-hidden select-none ${
        kompakt ? "h-7" : "h-9 sm:h-10"
      }`}
    >
      <div
        className={`bg-[#003399] text-white flex flex-col items-center justify-end font-sans font-bold leading-none ${
          kompakt ? "w-5 pb-1 text-[8px]" : "w-6 sm:w-7 pb-1 text-[9px]"
        }`}
      >
        TR
      </div>
      <div
        className={`font-mono font-extrabold tracking-wider flex items-center justify-center ${
          kompakt
            ? "px-2 text-xs"
            : "px-2.5 sm:px-3.5 text-sm sm:text-base"
        }`}
      >
        {plaka}
      </div>
    </div>
  );
}

export function HeroConsole() {
  const [seciliAracIdx, setSeciliAracIdx] = useState(0);
  const [asamaIdx, setAsamaIdx] = useState(1);

  const is = ORNEK_ISLER[seciliAracIdx];
  const aktifAsama = ASAMALAR[asamaIdx];
  const not = is.notlar[asamaIdx];
  const AsamaIcon = aktifAsama.icon;

  return (
    <section className="relative bg-[#0b0b0d] text-white overflow-hidden border-b border-zinc-800/90">
      {/* İnce Endüstriyel Cetvel Izgarası (Mor/Mavi AI lekesi yok) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.045]"
        style={{
          backgroundImage:
            "linear-gradient(to right, #ffffff 1px, transparent 1px), linear-gradient(to bottom, #ffffff 1px, transparent 1px)",
          backgroundSize: "48px 48px",
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 right-1/4 h-72 w-72 rounded-full opacity-15 blur-3xl bg-amber-500"
      />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-16 sm:pt-16 sm:pb-24">
        {/* Üst Teknik Şerit */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-8 mb-8 border-b border-zinc-800/80 font-mono text-[11px] text-zinc-400">
          <div className="flex items-center gap-2">
            <span className="inline-block h-2 w-2 rounded-full bg-amber-400" />
            <span>OTO SERVİS · MEKANİK · KAPORTA · ELEKTRİK · LASTİK</span>
          </div>
          <div className="hidden sm:flex items-center gap-4 text-zinc-500">
            <span>KURULUM: 40 SANİYE</span>
            <span>·</span>
            <span>KURULUMSUZ BULUT &amp; MOBİL</span>
          </div>
        </div>

        <div className="grid lg:grid-cols-12 gap-10 lg:gap-8 items-center">
          {/* Sol: Keskin, Gerçekçi Sanayi Dili */}
          <div className="lg:col-span-6 flex flex-col items-start">
            <h1 className="text-3xl sm:text-5xl xl:text-[54px] font-bold tracking-tight leading-[1.08] text-white">
              Yağlı defteri kapatın.{" "}
              <span className="text-amber-400">
                Dükkâna giren hiçbir plaka, hiçbir alacak unutulmasın.
              </span>
            </h1>

            <p className="mt-5 text-base sm:text-lg text-zinc-300 leading-relaxed max-w-xl">
              Kamerayı plakaya tutun, iş emrini saniyeler içinde açın. Usta sadece
              liftteki işini görsün; ön büro açık hesabı kaçırmasın; müşteri{" "}
              <span className="text-white font-medium italic">
                &ldquo;abi benim araba ne oldu?&rdquo;
              </span>{" "}
              diye aramak yerine canlı linkten izlesin.
            </p>

            <div className="mt-8 flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full sm:w-auto">
              <Link
                href="/kayit"
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-zinc-950 font-semibold text-sm sm:text-base transition-colors"
              >
                Atölyeni Ücretsiz Aç
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/giris"
                className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl border border-zinc-700 hover:border-zinc-500 bg-zinc-900/80 text-zinc-100 font-medium text-sm sm:text-base transition-colors"
              >
                Giriş Yap / Plaka Sorgula
              </Link>
            </div>

            {/* Net, Gerçek Rakamlar */}
            <div className="mt-10 pt-6 border-t border-zinc-800/80 grid grid-cols-3 gap-4 sm:gap-8 w-full max-w-lg">
              <div>
                <div className="font-mono text-xl sm:text-2xl font-bold text-white">
                  ~8 sn
                </div>
                <div className="text-xs text-zinc-400 mt-0.5">
                  Fotoğraftan iş açma
                </div>
              </div>
              <div>
                <div className="font-mono text-xl sm:text-2xl font-bold text-amber-400">
                  4 Rol
                </div>
                <div className="text-xs text-zinc-400 mt-0.5">
                  Ustaya kasa gizli
                </div>
              </div>
              <div>
                <div className="font-mono text-xl sm:text-2xl font-bold text-white">
                  10 Ay
                </div>
                <div className="text-xs text-zinc-400 mt-0.5">
                  Uğramayanı hatırlatır
                </div>
              </div>
            </div>
          </div>

          {/* Sağ: Canlı İnteraktif İş Emri & Müşteri Ekranı Simülatörü */}
          <div className="lg:col-span-6">
            <div className="rounded-2xl border border-zinc-800 bg-[#121216] p-4 sm:p-5 shadow-2xl">
              {/* Simülatör Üst Bilgi & Araç Seçici */}
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3.5 mb-4 border-b border-zinc-800">
                <span className="font-mono text-[11px] uppercase tracking-wider text-amber-400 flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-amber-400 animate-pulse" />
                  Canlı Deneyin — Aşamaya Tıklayın
                </span>
                <div className="flex items-center gap-1.5">
                  {ORNEK_ISLER.map((item, idx) => (
                    <button
                      key={item.kod}
                      type="button"
                      onClick={() => {
                        setSeciliAracIdx(idx);
                      }}
                      className={`px-2 py-1 rounded text-[11px] font-mono transition-colors ${
                        seciliAracIdx === idx
                          ? "bg-white text-zinc-950 font-bold"
                          : "bg-zinc-900 text-zinc-400 hover:text-zinc-200 border border-zinc-800"
                      }`}
                    >
                      {item.plaka.split(" ")[0]}
                    </button>
                  ))}
                </div>
              </div>

              {/* Atölye İş Emri Kartı */}
              <div className="rounded-xl border border-zinc-800 bg-[#18181d] p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <TRPlaka plaka={is.plaka} />
                    <div>
                      <div className="text-sm font-semibold text-white">
                        {is.arac}
                      </div>
                      <div className="font-mono text-xs text-zinc-400 flex items-center gap-1.5 mt-0.5">
                        <Gauge className="h-3 w-3 text-zinc-500" />
                        {is.km} KM · #{is.kod}
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-mono text-sm font-bold text-white">
                      {is.tutar}
                    </div>
                    <div className="text-[11px] text-zinc-400">{is.usta}</div>
                  </div>
                </div>

                <div className="mt-3 pt-3 border-t border-zinc-800/80 flex items-center justify-between gap-2">
                  <span className="text-xs sm:text-sm font-medium text-zinc-200">
                    {is.islem}
                  </span>
                  <span className="text-[11px] text-zinc-500 shrink-0">
                    {is.musteri}
                  </span>
                </div>

                {/* İnteraktif Aşama Tuşları */}
                <div className="mt-4">
                  <div className="text-[10px] font-mono uppercase tracking-wider text-zinc-500 mb-2">
                    Atölye Aşama Tuşu (Tıklayıp Müşteri Ekranını İzleyin)
                  </div>
                  <div className="grid grid-cols-4 gap-1.5">
                    {ASAMALAR.map((a, idx) => {
                      const secili = asamaIdx === idx;
                      return (
                        <button
                          key={a.ad}
                          type="button"
                          onClick={() => setAsamaIdx(idx)}
                          className={`py-2 px-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                            secili
                              ? `${a.renk} shadow-sm scale-[1.02]`
                              : "bg-zinc-900 text-zinc-400 hover:text-white border border-zinc-800"
                          }`}
                        >
                          {a.ad}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Eşzamanlı Müşteri Telefon Önizlemesi (/takip/...) */}
              <div className="mt-3 rounded-xl border border-zinc-800 bg-zinc-950 p-4 relative">
                <div className="flex items-center justify-between gap-2 text-[11px] font-mono text-zinc-500 mb-3">
                  <span>MÜŞTERİNİN TELEFONUNDAKİ CANLI LİNK</span>
                  <span className="inline-flex items-center gap-1 text-emerald-400">
                    <PhoneOff className="h-3 w-3" />0 telefon trafiği
                  </span>
                </div>

                <div
                  className={`rounded-lg border px-3.5 py-2.5 flex items-center justify-between gap-3 transition-colors duration-200 ${aktifAsama.telefonRenk}`}
                >
                  <div className="flex items-center gap-2.5">
                    <AsamaIcon className="h-4 w-4 shrink-0" />
                    <div>
                      <div className="text-xs sm:text-sm font-semibold">
                        {aktifAsama.musteriBaslik}
                      </div>
                      <div className="text-[11px] opacity-80 mt-0.5">
                        [{not.saat}] {not.metin}
                      </div>
                    </div>
                  </div>
                </div>

                {/* 4 Adımlı Canlı İlerleme Çubuğu */}
                <div className="mt-3 grid grid-cols-4 gap-1.5">
                  {ASAMALAR.map((a, idx) => (
                    <div
                      key={a.ad}
                      className={`h-1.5 rounded-full transition-colors duration-200 ${
                        idx <= asamaIdx ? "bg-amber-400" : "bg-zinc-800"
                      }`}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Kayan Sanayi Şeridi */}
      <div className="border-t border-zinc-800 bg-amber-400 text-zinc-950 py-2.5 overflow-hidden select-none">
        <div className="flex w-max animate-takora-marquee font-mono text-xs font-bold uppercase tracking-wider">
          {[0, 1].map((kopya) => (
            <div key={kopya} className="flex items-center gap-8 pr-8">
              <span>PLAKA &amp; RUHSAT OKUMA</span>
              <span>■</span>
              <span>USTA / MUHASEBE YETKİ AYRIMI</span>
              <span>■</span>
              <span>AÇIK HESAP &amp; BORÇ DEFTERİ</span>
              <span>■</span>
              <span>CANLI MÜŞTERİ TAKİP LİNKİ</span>
              <span>■</span>
              <span>10 AY UĞRAMAYAN MÜŞTERİ HATIRLATMASI</span>
              <span>■</span>
              <span>MUAYENE TAKİBİ</span>
              <span>■</span>
              <span>PLAKADAN SERVİS GEÇMİŞİ</span>
              <span>■</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
