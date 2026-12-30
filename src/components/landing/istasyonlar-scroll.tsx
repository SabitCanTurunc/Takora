"use client";

import { useEffect, useRef, useState } from "react";
import {
  BellRing,
  Camera,
  Check,
  FileSpreadsheet,
  MessageCircle,
  Wallet,
} from "lucide-react";
import { TRPlaka } from "./hero-console";

type Istasyon = {
  no: string;
  etiket: string;
  baslik: string;
  aciklama: string;
  maddeler: string[];
};

const ISTASYONLAR: Istasyon[] = [
  {
    no: "01",
    etiket: "KAPI GİRİŞİ & OCR",
    baslik: "Yağlı elle klavye aramayın; kamerayı plakaya veya ruhsata tutun.",
    aciklama:
      "Araç kapıdan girdiğinde telefon kamerasıyla plaka veya ruhsat fotoğrafını çekin. Plaka, marka, model ve yıl otomatik yerleşir; saniyeler içinde iş fişi açılır.",
    maddeler: [
      "Türkiye plaka formatı ve ruhsat alanlarını otomatik ayıklar",
      "Daha önce gelen araçsa eski tüm işlerini ve son kilometresini anında getirir",
      "Başında +90 hazır telefon girişiyle hatalı numara kaydını önler",
    ],
  },
  {
    no: "02",
    etiket: "ŞEFFAF SERVİS AKIŞI",
    baslik: "Sökülen parçanın fotoğrafını ekleyin, tartışmaları başlamadan bitirin.",
    aciklama:
      "“Eski parça sağlamdı”, “bana söylenmedi” stresini bitirir. Usta telefondan sökülen parçanın fotoğrafını ve notunu iş emrine ekler; müşteriye tek tıkla canlı takip linki gider.",
    maddeler: [
      "Müşteri uygulama indirmeden tarayıcıdan aracının aşamasını görür",
      "Premium planda takip sayfasında doğrudan sizin servis adınız, adresiniz ve telefonunuz yer alır",
      "Fatura fotoğrafını sadece yönetim görür; müşteriye ve ustaya gizli kalır",
    ],
  },
  {
    no: "03",
    etiket: "VERESİYE & TAHSİLAT",
    baslik: "Duvara asılı veresiye fişlerini değil, kuruşu kuruşuna Borç Defterini tutun.",
    aciklama:
      "18.500 TL’lik işin 10.000 TL’si nakit alındıysa kalanı unutulmaz. Parçalı ödemeleri (nakit, havale, kart) işleyin; kimin ne kadar açık hesabı var tek listeden görün.",
    maddeler: [
      "Kısmi tahsilatta kalan bakiye otomatik müşteri borç hanesine yazılır",
      "Tek tıkla borçlu müşterileri filtreleme ve tahsilat geçmişi",
      "Muhasebe için CSV tablo dışa aktarımı",
    ],
  },
  {
    no: "04",
    etiket: "MÜŞTERİ GERİ ÇAĞIRMA",
    baslik: "10 aydır dükkâna uğramayan müşteriyi sistem kendisi yakalar.",
    aciklama:
      "Ustanın ekstra tarih girmesine gerek yoktur. Son ziyaretinin üzerinden 10 ay geçen veya muayenesi yaklaşan müşteriler sabah ekranınıza hazır WhatsApp mesajıyla düşer.",
    maddeler: [
      "Turbo, balata, motor fark etmez — 10 ay uğramayan müşteriye yıllık yağ bakımı hatırlatır",
      "Mesaj gönderilen kişi listeden otomatik düşer, aynı kişiye ikinci kez mesaj atılmaz",
      "Müşteri tekrar geldiğinde sayaç kendiliğinden sıfırlanır",
    ],
  },
];

export function IstasyonlarScroll() {
  const [aktifIdx, setAktifIdx] = useState(0);
  const [gonderildiOrnek, setGonderildiOrnek] = useState<string[]>([]);
  const kartRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const idx = Number(entry.target.getAttribute("data-idx"));
            if (!Number.isNaN(idx)) {
              setAktifIdx(idx);
            }
          }
        }
      },
      {
        rootMargin: "-32% 0px -45% 0px",
        threshold: 0.1,
      }
    );

    for (const el of kartRefs.current) {
      if (el) observer.observe(el);
    }
    return () => observer.disconnect();
  }, []);

  return (
    <section
      id="istasyonlar"
      className="bg-[#f4f1ea] text-zinc-900 border-b border-[#dcd6c8]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
        {/* Bölüm Başlığı — Atölye İş Emri Fişi Estetiği */}
        <div className="max-w-3xl pb-10 border-b border-[#d8d1c3]">
          <div className="font-mono text-xs font-bold uppercase tracking-widest text-amber-700">
            [ 01 — 04 ATÖLYE İŞ AKIŞI ]
          </div>
          <h2 className="mt-2.5 text-3xl sm:text-4xl font-bold tracking-tight text-zinc-950">
            Araç kapıdan girdiği andan bir sonraki yılın yağ bakımına kadar tek zincir.
          </h2>
          <p className="mt-3 text-base text-zinc-600">
            Aşağı kaydırdıkça sağdaki servis ekranının her istasyonda nasıl çalıştığını canlı görün.
          </p>
        </div>

        <div className="mt-10 grid lg:grid-cols-12 gap-10 items-start">
          {/* Sol: Kaydırılan 4 İstasyon Anlatımı */}
          <div className="lg:col-span-6 flex flex-col gap-8 sm:gap-16">
            {ISTASYONLAR.map((ist, idx) => {
              const aktif = aktifIdx === idx;
              return (
                <div
                  key={ist.no}
                  data-idx={idx}
                  ref={(el) => {
                    kartRefs.current[idx] = el;
                  }}
                  onClick={() => setAktifIdx(idx)}
                  className={`rounded-2xl border p-6 sm:p-8 transition-all duration-300 cursor-pointer ${
                    aktif
                      ? "bg-white border-zinc-900 shadow-lg"
                      : "bg-[#ebe6dc]/60 border-[#d8d1c3] opacity-75 hover:opacity-100"
                  }`}
                >
                  <div className="flex items-center justify-between gap-3">
                    <span className="font-mono text-xs font-bold uppercase tracking-widest text-amber-700">
                      İSTASYON {ist.no} · {ist.etiket}
                    </span>
                    <span
                      className={`font-mono text-xs px-2 py-0.5 rounded ${
                        aktif
                          ? "bg-zinc-900 text-amber-400 font-bold"
                          : "bg-[#ded8cb] text-zinc-600"
                      }`}
                    >
                      {ist.no}/04
                    </span>
                  </div>

                  <h3 className="mt-3 text-xl sm:text-2xl font-bold tracking-tight text-zinc-950 leading-snug">
                    {ist.baslik}
                  </h3>
                  <p className="mt-3 text-sm sm:text-base text-zinc-600 leading-relaxed">
                    {ist.aciklama}
                  </p>

                  <ul className="mt-5 space-y-2 border-t border-zinc-200/80 pt-4">
                    {ist.maddeler.map((madde) => (
                      <li
                        key={madde}
                        className="flex items-start gap-2.5 text-xs sm:text-sm text-zinc-800"
                      >
                        <Check className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
                        <span>{madde}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>

          {/* Sağ: Kaydırdıkça Değişen Sabit (Sticky) Canlı İstasyon Aynası */}
          <div className="lg:col-span-6 lg:sticky lg:top-24">
            <div className="rounded-2xl border-2 border-zinc-900 bg-[#121215] text-white p-5 sm:p-6 shadow-2xl">
              <div className="flex items-center justify-between pb-4 mb-5 border-b border-zinc-800">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-amber-400 text-zinc-950">
                    {ISTASYONLAR[aktifIdx].no}
                  </span>
                  <span className="font-mono text-xs uppercase tracking-wider text-zinc-300">
                    {ISTASYONLAR[aktifIdx].etiket}
                  </span>
                </div>
                <div className="flex items-center gap-1">
                  {ISTASYONLAR.map((s, i) => (
                    <button
                      key={s.no}
                      type="button"
                      aria-label={`İstasyon ${s.no}`}
                      onClick={() => setAktifIdx(i)}
                      className={`h-2 rounded-full transition-all ${
                        i === aktifIdx
                          ? "w-6 bg-amber-400"
                          : "w-2 bg-zinc-700 hover:bg-zinc-500"
                      }`}
                    />
                  ))}
                </div>
              </div>

              {/* İstasyon 01 Görünümü: Kamera Plaka & Ruhsat Tarama */}
              {aktifIdx === 0 && (
                <div className="space-y-4">
                  <div className="relative rounded-xl border border-zinc-800 bg-zinc-950 p-6 overflow-hidden flex flex-col items-center justify-center min-h-[168px]">
                    {/* Köşe Kadraj Çizgileri */}
                    <span className="absolute top-3 left-3 h-4 w-4 border-t-2 border-l-2 border-amber-400" />
                    <span className="absolute top-3 right-3 h-4 w-4 border-t-2 border-r-2 border-amber-400" />
                    <span className="absolute bottom-3 left-3 h-4 w-4 border-b-2 border-l-2 border-amber-400" />
                    <span className="absolute bottom-3 right-3 h-4 w-4 border-b-2 border-r-2 border-amber-400" />

                    {/* Hareketli Okuma Çizgisi */}
                    <div className="pointer-events-none absolute left-3 right-3 h-0.5 bg-gradient-to-r from-transparent via-amber-400 to-transparent animate-takora-scanline" />

                    <div className="flex items-center gap-1.5 text-[11px] font-mono text-amber-400 mb-3">
                      <Camera className="h-3.5 w-3.5" />
                      PLAKA &amp; RUHSAT OKUNDU (1.4 sn)
                    </div>
                    <TRPlaka plaka="06 OST 418" />
                  </div>

                  <div className="grid grid-cols-2 gap-2.5 font-mono text-xs">
                    <div className="rounded-lg bg-zinc-900 border border-zinc-800 p-3">
                      <span className="text-[10px] text-zinc-500 block">MARKA / MODEL</span>
                      <span className="text-white font-semibold mt-0.5 block">
                        FORD TRANSIT 350L
                      </span>
                    </div>
                    <div className="rounded-lg bg-zinc-900 border border-zinc-800 p-3">
                      <span className="text-[10px] text-zinc-500 block">SON KAYITLI KM</span>
                      <span className="text-amber-400 font-semibold mt-0.5 block">
                        248.100 KM → 261.900 KM
                      </span>
                    </div>
                  </div>
                  <div className="rounded-lg bg-emerald-500/10 border border-emerald-500/25 px-3.5 py-2.5 text-xs text-emerald-300">
                    ✓ Eski müşteri eşleşti: <strong>Özkan Nakliyat</strong> (+90 532 418 •• ••) — daha önce 4 servis kaydı mevcut.
                  </div>
                </div>
              )}

              {/* İstasyon 02 Görünümü: Fotoğraflı Şeffaf Takip */}
              {aktifIdx === 1 && (
                <div className="space-y-3.5">
                  <div className="rounded-xl bg-zinc-900 border border-zinc-800 p-4">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-white">
                        Turunç Oto Mekanik — Canlı Takip
                      </span>
                      <span className="font-mono text-[11px] text-emerald-400">
                        /takip/9f3k2a
                      </span>
                    </div>
                    <div className="mt-3 grid grid-cols-2 gap-2.5">
                      <div className="rounded-lg border border-zinc-700 bg-zinc-950 p-3 flex flex-col justify-between h-24">
                        <span className="font-mono text-[10px] text-amber-400">
                          FOTO #1 · ESKİ PARÇA
                        </span>
                        <span className="text-xs text-zinc-300">
                          Çatlak devirdaim gövdesi ve aşınmış kayış
                        </span>
                      </div>
                      <div className="rounded-lg border border-zinc-700 bg-zinc-950 p-3 flex flex-col justify-between h-24">
                        <span className="font-mono text-[10px] text-emerald-400">
                          FOTO #2 · MONTAJ SONRASI
                        </span>
                        <span className="text-xs text-zinc-300">
                          Yeni set montajı + antifriz basınç testi
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-3.5 space-y-2 text-xs">
                    <div className="flex justify-between text-zinc-400">
                      <span>[14:20] Usta Notu</span>
                      <span className="text-emerald-400">Müşteriye Açık</span>
                    </div>
                    <p className="text-zinc-200">
                      &ldquo;Termostat yuvasında terleme vardı, conta yenilendi. Saat 16:30 gibi teslim alabilirsiniz.&rdquo;
                    </p>
                  </div>
                </div>
              )}

              {/* İstasyon 03 Görünümü: Borç Defteri & Parçalı Tahsilat */}
              {aktifIdx === 2 && (
                <div className="space-y-3.5">
                  <div className="rounded-xl bg-zinc-900 border border-zinc-800 p-4">
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-zinc-400 flex items-center gap-1.5">
                        <Wallet className="h-3.5 w-3.5 text-amber-400" />
                        İş Tahsilat Özeti (#IS-0483)
                      </span>
                      <span className="font-mono text-[11px] px-2 py-0.5 rounded bg-amber-500/15 text-amber-300 border border-amber-500/30">
                        KISMİ ÖDENDİ
                      </span>
                    </div>

                    <div className="mt-3 grid grid-cols-3 gap-2 font-mono">
                      <div className="rounded-lg bg-zinc-950 p-2.5 border border-zinc-800">
                        <span className="text-[10px] text-zinc-500 block">TOPLAM</span>
                        <span className="text-sm font-bold text-white">₺22.500</span>
                      </div>
                      <div className="rounded-lg bg-zinc-950 p-2.5 border border-zinc-800">
                        <span className="text-[10px] text-zinc-500 block">ALINAN</span>
                        <span className="text-sm font-bold text-emerald-400">₺15.000</span>
                      </div>
                      <div className="rounded-lg bg-zinc-950 p-2.5 border border-red-900/50">
                        <span className="text-[10px] text-red-400 block">KALAN BORÇ</span>
                        <span className="text-sm font-bold text-red-400">₺7.500</span>
                      </div>
                    </div>
                  </div>

                  <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-3.5 flex items-center justify-between text-xs">
                    <div>
                      <div className="font-semibold text-white">
                        Borç Defteri Otomatik Kayıt
                      </div>
                      <div className="text-zinc-400 mt-0.5">
                        Özkan Nakliyat toplam açık bakiye: <strong className="text-white font-mono">₺7.500</strong>
                      </div>
                    </div>
                    <span className="inline-flex items-center gap-1 font-mono text-[11px] text-zinc-300 border border-zinc-700 px-2.5 py-1 rounded-md">
                      <FileSpreadsheet className="h-3.5 w-3.5 text-emerald-400" />
                      CSV İndir
                    </span>
                  </div>
                </div>
              )}

              {/* İstasyon 04 Görünümü: Canlı 10 Ay Hatırlatma Deneyimi */}
              {aktifIdx === 3 && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-xs text-amber-300 pb-1">
                    <span className="flex items-center gap-1.5 font-medium">
                      <BellRing className="h-3.5 w-3.5" />
                      Bugün Yakalanan Hatırlatmalar
                    </span>
                    {gonderildiOrnek.length > 0 && (
                      <button
                        type="button"
                        onClick={() => setGonderildiOrnek([])}
                        className="font-mono text-[11px] text-zinc-400 underline hover:text-white"
                      >
                        Sıfırla
                      </button>
                    )}
                  </div>

                  {[
                    {
                      id: "h1",
                      plaka: "35 MHM 10",
                      ad: "Mehmet Kaya",
                      etiket: "Yıllık Bakım (10+ Ay)",
                      detay: "Son ziyaret: 11 ay önce (Turbo Değişimi)",
                    },
                    {
                      id: "h2",
                      plaka: "34 ABC 123",
                      ad: "Ahmet Yılmaz",
                      etiket: "Muayene",
                      detay: "Muayene tarihine 6 gün kaldı",
                    },
                  ]
                    .filter((x) => !gonderildiOrnek.includes(x.id))
                    .map((item) => (
                      <div
                        key={item.id}
                        className="rounded-xl border border-zinc-800 bg-zinc-900 p-3.5 flex flex-wrap items-center justify-between gap-3"
                      >
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-[10px] px-2 py-0.5 rounded bg-amber-400/15 text-amber-300 border border-amber-400/30">
                              {item.etiket}
                            </span>
                            <TRPlaka plaka={item.plaka} kompakt />
                          </div>
                          <div className="text-xs text-zinc-200 font-semibold mt-2">
                            {item.ad}{" "}
                            <span className="text-zinc-400 font-normal">
                              · {item.detay}
                            </span>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            setGonderildiOrnek((prev) => [...prev, item.id])
                          }
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-semibold text-xs transition-colors cursor-pointer"
                        >
                          <MessageCircle className="h-3.5 w-3.5" />
                          Gönder &amp; Düşür
                        </button>
                      </div>
                    ))}

                  {gonderildiOrnek.length === 2 && (
                    <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-center text-xs text-emerald-300">
                      ✓ Tüm hatırlatmalar gönderildi ve listeden düştü. Aynı müşteriye bir daha mükerrer mesaj çıkmaz!
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
