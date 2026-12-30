"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Check,
  Crown,
  Eye,
  Lock,
  Search,
  ShieldCheck,
  X,
} from "lucide-react";
import { TRPlaka } from "./hero-console";

type RolAnahtar = "SAHIP" | "YONETICI" | "OPERATOR" | "CALISAN";

const ROLLER: {
  kod: RolAnahtar;
  baslik: string;
  alt: string;
  aciklama: string;
  fiyatGorur: boolean;
  borcDefteri: boolean;
  personelYonetimi: boolean;
  hesapSilme: boolean;
}[] = [
  {
    kod: "SAHIP",
    baslik: "İşletme Sahibi",
    alt: "Tam Yetki",
    aciklama:
      "Kasa, borç defteri, fatura arşivi, çalışan yetkileri ve işletme kapatma dahil tüm kontrol sahibindedir.",
    fiyatGorur: true,
    borcDefteri: true,
    personelYonetimi: true,
    hesapSilme: true,
  },
  {
    kod: "YONETICI",
    baslik: "Muhasebe & Ön Büro",
    alt: "Finans & Operasyon",
    aciklama:
      "Orta ölçekli servislerin beyni: tahsilat alır, borç defterini ve faturaları yönetir, personel ekler ama işletme hesabını silemez.",
    fiyatGorur: true,
    borcDefteri: true,
    personelYonetimi: true,
    hesapSilme: false,
  },
  {
    kod: "OPERATOR",
    baslik: "Servis Kabul / Operatör",
    alt: "Araç Kabul & Randevu",
    aciklama:
      "Kapıdaki aracı karşılar, tahmini tutar ve iş emri açar, müşteri takip linki paylaşır; ancak borç defterine ve kasaya giremez.",
    fiyatGorur: true,
    borcDefteri: false,
    personelYonetimi: false,
    hesapSilme: false,
  },
  {
    kod: "CALISAN",
    baslik: "Usta / Teknisyen",
    alt: "Sadece Saha & İşçilik",
    aciklama:
      "Kendi telefonundan aracın aşamasını günceller, parça fotoğrafı ve teknik not ekler. Fiyatları, borç defterini ve şirket ayarlarını hiç görmez.",
    fiyatGorur: false,
    borcDefteri: false,
    personelYonetimi: false,
    hesapSilme: false,
  },
];

const GARAJ_ORNEKLER: Record<
  string,
  {
    plaka: string;
    arac: string;
    kayitlar: { tarih: string; km: string; servis: string; islem: string }[];
  }
> = {
  "34 TKR 064": {
    plaka: "34 TKR 064",
    arac: "2020 Volkswagen Passat 2.0 TDI",
    kayitlar: [
      {
        tarih: "18.11.2026",
        km: "184.200 KM",
        servis: "Turunç Oto Mekanik",
        islem: "Triger seti, devirdaim pompası ve G12 antifriz yenilendi.",
      },
      {
        tarih: "04.03.2026",
        km: "169.800 KM",
        servis: "Turunç Oto Mekanik",
        islem: "5W-30 periyodik yağ bakımı, polen/hava filtresi ve ön balata.",
      },
    ],
  },
  "06 ANK 550": {
    plaka: "06 ANK 550",
    arac: "2022 Fiat Egea Cross 1.6 Multijet",
    kayitlar: [
      {
        tarih: "09.12.2026",
        km: "92.400 KM",
        servis: "Başkent Dizel Servis",
        islem: "Enjektör sızdırmazlık pulu değişimi ve partikül rejenerasyonu.",
      },
      {
        tarih: "21.05.2026",
        km: "78.100 KM",
        servis: "Başkent Dizel Servis",
        islem: "Periyodik bakım + akü ölçümü ve klima gaz dolumu.",
      },
    ],
  },
};

const KARSILASTIRMA = [
  { baslik: "Aylık iş emri kaydı", lite: "50 iş / ay", premium: "Sınırsız" },
  { baslik: "Ekip üyesi & 4 kademeli rol", lite: "1 kullanıcı (Sahip)", premium: "Sınırsız personel (Sahip, Muhasebe, Kabul, Usta)" },
  { baslik: "Kamera ile Plaka & Ruhsat okuma", lite: "Günde 3 tarama", premium: "Sınırsız tarama" },
  { baslik: "İş başına tamir fotoğrafı", lite: "2 fotoğraf", premium: "Sınırsız fotoğraf" },
  { baslik: "Gizli fatura arşivi yükleme", lite: false, premium: true },
  { baslik: "Canlı müşteri takip linki (/takip)", lite: "Standart görünüm", premium: "Servis adınız, açık adresiniz & tek tık arama" },
  { baslik: "10 ay bakım & muayene WhatsApp hatırlatma", lite: true, premium: true },
  { baslik: "Borç defteri CSV tablo aktarımı", lite: false, premium: true },
];

export function RolVePlanlarSection() {
  const [seciliRol, setSeciliRol] = useState<RolAnahtar>("CALISAN");
  const [seciliPlaka, setSeciliPlaka] = useState<string>("34 TKR 064");
  const [olcekSecim, setOlcekSecim] = useState<"TEK" | "EKIP">("EKIP");

  const aktifRol = ROLLER.find((r) => r.kod === seciliRol) || ROLLER[0];
  const aktifGaraj = GARAJ_ORNEKLER[seciliPlaka];

  return (
    <>
      {/* 1. BÖLÜM: İnteraktif Rol Röntgeni (Koyu Döküm Demir Zemin) */}
      <section
        id="roller"
        className="bg-[#0e0e11] text-white border-b border-zinc-800/90"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
          <div className="max-w-3xl">
            <div className="font-mono text-xs font-bold uppercase tracking-widest text-amber-400">
              [ 4 KADEMELİ PERSONEL YETKİSİ ]
            </div>
            <h2 className="mt-2.5 text-3xl sm:text-4xl font-bold tracking-tight">
              Usta arabaya baksın, kasaya değil.
            </h2>
            <p className="mt-3 text-base text-zinc-400">
              Orta ölçekli servislerde herkes her menüye giremez. Aşağıdan bir
              unvan seçin; sistemin neleri anında kilitlediğini görün.
            </p>
          </div>

          <div className="mt-10 grid lg:grid-cols-12 gap-8 items-start">
            {/* Rol Seçim Tuşları */}
            <div className="lg:col-span-5 flex flex-col gap-2.5">
              {ROLLER.map((r) => {
                const aktif = r.kod === seciliRol;
                return (
                  <button
                    key={r.kod}
                    type="button"
                    onClick={() => setSeciliRol(r.kod)}
                    className={`text-left rounded-xl border p-4 transition-all cursor-pointer ${
                      aktif
                        ? "bg-amber-400 text-zinc-950 border-amber-300 shadow-lg"
                        : "bg-zinc-900/70 text-zinc-200 border-zinc-800 hover:border-zinc-700"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-base">{r.baslik}</span>
                      <span
                        className={`font-mono text-[11px] px-2 py-0.5 rounded ${
                          aktif
                            ? "bg-zinc-950 text-amber-300"
                            : "bg-zinc-800 text-zinc-400"
                        }`}
                      >
                        {r.alt}
                      </span>
                    </div>
                    <p
                      className={`mt-1.5 text-xs leading-relaxed ${
                        aktif ? "text-zinc-900 font-medium" : "text-zinc-400"
                      }`}
                    >
                      {r.aciklama}
                    </p>
                  </button>
                );
              })}
            </div>

            {/* Canlı Yetki Ekran Röntgeni */}
            <div className="lg:col-span-7 rounded-2xl border border-zinc-800 bg-[#15151a] p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-4 mb-5 border-b border-zinc-800">
                <div>
                  <span className="font-mono text-[11px] text-zinc-500 block">
                    CANLI EKRAN ÖNİZLEMESİ
                  </span>
                  <span className="text-sm font-semibold text-white">
                    Aktif Oturum: {aktifRol.baslik}
                  </span>
                </div>
                <span className="inline-flex items-center gap-1.5 font-mono text-xs px-2.5 py-1 rounded-md bg-zinc-900 border border-zinc-800 text-amber-400">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Sunucu Korumalı Yetki
                </span>
              </div>

              <div className="grid sm:grid-cols-2 gap-3">
                {/* Kutu 1: İşçilik & Fotoğraf (Herkese Açık) */}
                <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/[0.06] p-4">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-emerald-300">
                      İş Aşaması &amp; Tamir Fotoğrafı
                    </span>
                    <Eye className="h-3.5 w-3.5 text-emerald-400" />
                  </div>
                  <div className="mt-2.5 font-mono text-xs text-white">
                    34 TKR 064 · Liftte → Hazır
                  </div>
                  <div className="mt-1 text-[11px] text-zinc-400">
                    Teknik not ve parça fotoğrafı yükleme açık
                  </div>
                </div>

                {/* Kutu 2: İş Fiyatı */}
                <div
                  className={`rounded-xl border p-4 transition-colors ${
                    aktifRol.fiyatGorur
                      ? "border-zinc-700 bg-zinc-900"
                      : "border-zinc-800 bg-zinc-950/80"
                  }`}
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-zinc-300">
                      İş Tutarı &amp; Fiyatlandırma
                    </span>
                    {aktifRol.fiyatGorur ? (
                      <Eye className="h-3.5 w-3.5 text-amber-400" />
                    ) : (
                      <Lock className="h-3.5 w-3.5 text-red-400" />
                    )}
                  </div>
                  <div className="mt-2.5 font-mono text-base font-bold">
                    {aktifRol.fiyatGorur ? (
                      <span className="text-white">₺14.800,00</span>
                    ) : (
                      <span className="text-zinc-600 select-none">
                        ██.███ ₺ (Gizlendi)
                      </span>
                    )}
                  </div>
                  <div className="mt-1 text-[11px] text-zinc-500">
                    {aktifRol.fiyatGorur
                      ? "Tahmini tutar görebilir ve girebilir"
                      : "Usta ekranında tutar alanı hiç görünmez"}
                  </div>
                </div>

                {/* Kutu 3: Borç Defteri & Fatura */}
                <div
                  className={`rounded-xl border p-4 transition-colors ${
                    aktifRol.borcDefteri
                      ? "border-zinc-700 bg-zinc-900"
                      : "border-zinc-800 bg-zinc-950/80"
                  }`}
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-zinc-300">
                      Borç Defteri &amp; Fatura Arşivi
                    </span>
                    {aktifRol.borcDefteri ? (
                      <Eye className="h-3.5 w-3.5 text-amber-400" />
                    ) : (
                      <Lock className="h-3.5 w-3.5 text-red-400" />
                    )}
                  </div>
                  <div className="mt-2.5 font-mono text-xs">
                    {aktifRol.borcDefteri ? (
                      <span className="text-amber-300">
                        Toplam Açık Alacak: ₺64.200
                      </span>
                    ) : (
                      <span className="text-red-400/90">
                        MENÜDEN KALDIRILDI · ERİŞİM ENGELLİ
                      </span>
                    )}
                  </div>
                  <div className="mt-1 text-[11px] text-zinc-500">
                    {aktifRol.borcDefteri
                      ? "Tahsilat girme, fatura ve CSV yetkisi aktif"
                      : "URL yazılsa bile sunucu geri çevirir"}
                  </div>
                </div>

                {/* Kutu 4: Kritik İşletme Kapatma */}
                <div
                  className={`rounded-xl border p-4 transition-colors ${
                    aktifRol.hesapSilme
                      ? "border-zinc-700 bg-zinc-900"
                      : "border-zinc-800 bg-zinc-950/80"
                  }`}
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-zinc-300">
                      İşletme &amp; Hesap Kapatma
                    </span>
                    {aktifRol.hesapSilme ? (
                      <Eye className="h-3.5 w-3.5 text-amber-400" />
                    ) : (
                      <Lock className="h-3.5 w-3.5 text-red-400" />
                    )}
                  </div>
                  <div className="mt-2.5 font-mono text-xs">
                    {aktifRol.hesapSilme ? (
                      <span className="text-white">Yalnızca Sahip Onaylı</span>
                    ) : (
                      <span className="text-red-400/90">
                        PERSONEL HESABI KAPATAMAZ
                      </span>
                    )}
                  </div>
                  <div className="mt-1 text-[11px] text-zinc-500">
                    {aktifRol.personelYonetimi
                      ? "Çalışanları yönetebilir, sahibine dokunamaz"
                      : "Ayarlarda yalnızca kendi iletişim bilgisini görür"}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. BÖLÜM: Araç Sahibi Garajı — Plaka Sorgulama Önizlemesi */}
      <section
        id="garaj"
        className="bg-[#141418] text-white border-b border-zinc-800"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20">
          <div className="rounded-2xl border border-zinc-800 bg-[#0b0b0d] p-6 sm:p-10 grid lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-5">
              <span className="font-mono text-xs font-bold uppercase tracking-widest text-amber-400">
                [ ARAÇ SAHİPLERİ İÇİN GARAJIM ]
              </span>
              <h2 className="mt-2 text-2xl sm:text-3xl font-bold tracking-tight">
                &ldquo;Geçen sene kaç binde ne değişmişti?&rdquo; sorusu tarihe karışıyor.
              </h2>
              <p className="mt-3 text-sm sm:text-base text-zinc-400 leading-relaxed">
                Takora sadece servisler için değil; bireysel araç sahipleri de
                ücretsiz hesap açarak kendi plakalarının geçmiş bakım kayıtlarını
                ve kilometre tarihçesini tek ekrandan takip eder.
              </p>
              <div className="mt-6">
                <Link
                  href="/kayit"
                  className="inline-flex items-center gap-2 text-sm font-semibold text-amber-400 hover:text-amber-300"
                >
                  Araç Sahibi Hesabı Oluştur
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>

            <div className="lg:col-span-7 rounded-xl border border-zinc-800 bg-[#141418] p-4 sm:p-5">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3.5 mb-4 border-b border-zinc-800">
                <span className="text-xs text-zinc-400 flex items-center gap-1.5">
                  <Search className="h-3.5 w-3.5 text-amber-400" />
                  Örnek Plaka Seçin:
                </span>
                <div className="flex items-center gap-2">
                  {Object.keys(GARAJ_ORNEKLER).map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => setSeciliPlaka(p)}
                      className={`px-2.5 py-1 rounded-md font-mono text-xs transition-colors cursor-pointer ${
                        seciliPlaka === p
                          ? "bg-amber-400 text-zinc-950 font-bold"
                          : "bg-zinc-900 text-zinc-300 border border-zinc-700 hover:border-zinc-500"
                      }`}
                    >
                      {p}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <TRPlaka plaka={aktifGaraj.plaka} kompakt />
                <span className="text-xs font-medium text-zinc-300">
                  {aktifGaraj.arac}
                </span>
              </div>

              <div className="space-y-2.5">
                {aktifGaraj.kayitlar.map((k) => (
                  <div
                    key={k.tarih}
                    className="rounded-lg border border-zinc-800 bg-zinc-950 p-3 text-xs"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] text-zinc-400">
                      <span>
                        {k.tarih} · <strong className="text-amber-400">{k.km}</strong>
                      </span>
                      <span>{k.servis}</span>
                    </div>
                    <p className="mt-1.5 text-zinc-200">{k.islem}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. BÖLÜM: Üyelik Planları (Sıcak Atölye Kağıdı Zemini) */}
      <section
        id="planlar"
        className="bg-[#f4f1ea] text-zinc-900 border-b border-[#dcd6c8]"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-10 border-b border-[#d8d1c3]">
            <div className="max-w-2xl">
              <div className="font-mono text-xs font-bold uppercase tracking-widest text-amber-700">
                [ ŞEFFAF ÜYELİK PLANLARI ]
              </div>
              <h2 className="mt-2.5 text-3xl sm:text-4xl font-bold tracking-tight text-zinc-950">
                Tek ustalık dükkâna ücretsiz başlangıç, büyüyen servise sınırsız kapasite.
              </h2>
              <p className="mt-3 text-base text-zinc-600">
                Kredi kartı girmeden Lite planla hemen başlayın veya tüm ekip
                yetkilerini 14 gün ücretsiz Premium Demo ile test edin.
              </p>
            </div>

            {/* Hızlı Dükkân Ölçeği Seçici */}
            <div className="inline-flex rounded-xl border border-[#cfc7b8] bg-[#e8e2d5] p-1 self-start">
              <button
                type="button"
                onClick={() => setOlcekSecim("TEK")}
                className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  olcekSecim === "TEK"
                    ? "bg-zinc-900 text-white"
                    : "text-zinc-700 hover:text-zinc-950"
                }`}
              >
                Tek Ustayım
              </button>
              <button
                type="button"
                onClick={() => setOlcekSecim("EKIP")}
                className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  olcekSecim === "EKIP"
                    ? "bg-zinc-900 text-amber-400"
                    : "text-zinc-700 hover:text-zinc-950"
                }`}
              >
                Ekibim &amp; Ön Bürom Var
              </button>
            </div>
          </div>

          {/* İki Ana Plan Kartı */}
          <div className="mt-10 grid md:grid-cols-2 gap-6 items-stretch">
            {/* LITE / FREE */}
            <div
              className={`rounded-2xl bg-white p-7 sm:p-8 flex flex-col justify-between transition-all ${
                olcekSecim === "TEK"
                  ? "border-2 border-zinc-900 shadow-xl"
                  : "border border-[#d8d1c3]"
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-bold uppercase tracking-widest text-zinc-500">
                    BAŞLANGIÇ PAKETİ
                  </span>
                  {olcekSecim === "TEK" && (
                    <span className="font-mono text-[11px] font-bold px-2.5 py-0.5 rounded bg-zinc-900 text-white">
                      SİZE UYGUN
                    </span>
                  )}
                </div>

                <div className="mt-3 flex items-baseline justify-between gap-4">
                  <h3 className="text-2xl font-bold text-zinc-950">Lite</h3>
                  <div className="text-right">
                    <span className="font-mono text-3xl font-extrabold text-zinc-950">
                      Ücretsiz
                    </span>
                    <span className="block text-xs text-zinc-500">
                      Süresiz kullanım
                    </span>
                  </div>
                </div>

                <p className="mt-3 text-sm text-zinc-600">
                  Tek kişilik atölyeler ve defterden dijitale ilk adımını atan
                  ustalar için temel iş ve müşteri takibi.
                </p>

                <ul className="mt-6 space-y-3 text-sm text-zinc-800 border-t border-zinc-100 pt-5">
                  <li className="flex items-center gap-2.5">
                    <Check className="h-4 w-4 text-emerald-600 shrink-0" />
                    Aylık <strong>50 iş kaydı</strong>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <Check className="h-4 w-4 text-emerald-600 shrink-0" />
                    <strong>1 kullanıcı</strong> (İşletme Sahibi)
                  </li>
                  <li className="flex items-center gap-2.5">
                    <Check className="h-4 w-4 text-emerald-600 shrink-0" />
                    Günde <strong>3 Plaka &amp; Ruhsat okuma</strong>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <Check className="h-4 w-4 text-emerald-600 shrink-0" />
                    İş başına <strong>2 tamir fotoğrafı</strong>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <Check className="h-4 w-4 text-emerald-600 shrink-0" />
                    Canlı müşteri takip linki &amp; 10 ay bakım hatırlatmaları
                  </li>
                </ul>
              </div>

              <div className="mt-8">
                <Link
                  href="/kayit"
                  className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-5 rounded-xl border-2 border-zinc-900 text-zinc-950 hover:bg-zinc-900 hover:text-white font-semibold text-sm transition-colors"
                >
                  Ücretsiz Hesap Aç
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>

            {/* PREMIUM */}
            <div
              className={`rounded-2xl bg-[#111114] text-white p-7 sm:p-8 flex flex-col justify-between transition-all ${
                olcekSecim === "EKIP"
                  ? "border-2 border-amber-400 shadow-2xl"
                  : "border border-zinc-800"
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 font-mono text-xs font-bold uppercase tracking-widest text-amber-400">
                    <Crown className="h-3.5 w-3.5" />
                    TAM KAPASİTE SERVİS
                  </span>
                  <span className="font-mono text-[11px] font-bold px-2.5 py-0.5 rounded bg-amber-400 text-zinc-950">
                    14 GÜN ÜCRETSİZ DEMO
                  </span>
                </div>

                <div className="mt-3 flex items-baseline justify-between gap-4">
                  <h3 className="text-2xl font-bold text-white">Premium</h3>
                  <div className="text-right">
                    <span className="font-mono text-2xl sm:text-3xl font-extrabold text-amber-400">
                      Sınırsız
                    </span>
                    <span className="block text-xs text-zinc-400">
                      Aylık veya Yıllık Paket
                    </span>
                  </div>
                </div>

                <p className="mt-3 text-sm text-zinc-400">
                  Birden fazla ustası, servis kabulü ve ön büro/muhasebesi olan
                  yoğun servisler için limitsiz kontrol.
                </p>

                <ul className="mt-6 space-y-3 text-sm text-zinc-200 border-t border-zinc-800 pt-5">
                  <li className="flex items-center gap-2.5">
                    <Check className="h-4 w-4 text-amber-400 shrink-0" />
                    <strong>Sınırsız</strong> aylık iş emri ve müşteri
                  </li>
                  <li className="flex items-center gap-2.5">
                    <Check className="h-4 w-4 text-amber-400 shrink-0" />
                    <strong>Sınırsız ekip üyesi</strong> &amp; 4 kademeli rol kilidi
                  </li>
                  <li className="flex items-center gap-2.5">
                    <Check className="h-4 w-4 text-amber-400 shrink-0" />
                    <strong>Sınırsız</strong> kamera ile plaka ve ruhsat okuma
                  </li>
                  <li className="flex items-center gap-2.5">
                    <Check className="h-4 w-4 text-amber-400 shrink-0" />
                    <strong>Sınırsız</strong> tamir fotoğrafı + gizli{" "}
                    <strong>Fatura Arşivi</strong>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <Check className="h-4 w-4 text-amber-400 shrink-0" />
                    Servis adınız, adresiniz ve telefonunuzla markalı takip ekranı
                  </li>
                  <li className="flex items-center gap-2.5">
                    <Check className="h-4 w-4 text-amber-400 shrink-0" />
                    Borç defteri <strong>CSV dışa aktarım</strong>
                  </li>
                </ul>
              </div>

              <div className="mt-8">
                <Link
                  href="/kayit"
                  className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-5 rounded-xl bg-amber-400 hover:bg-amber-300 text-zinc-950 font-semibold text-sm transition-colors"
                >
                  Kayıt Ol &amp; 14 Gün Demo İste
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>

          {/* Karşılaştırma Matrisi */}
          <div className="mt-10 rounded-2xl border border-[#d8d1c3] bg-white overflow-hidden">
            <div className="px-6 py-4 bg-[#ebe6dc]/70 border-b border-[#d8d1c3] flex items-center justify-between">
              <span className="font-mono text-xs font-bold uppercase tracking-wider text-zinc-700">
                DETAYLI PAKET KARŞILAŞTIRMASI
              </span>
              <span className="text-xs text-zinc-500">
                İstediğiniz an yükseltebilirsiniz
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-zinc-200 text-left bg-zinc-50/70">
                    <th className="px-6 py-3.5 font-semibold text-zinc-700">
                      Özellik
                    </th>
                    <th className="px-6 py-3.5 font-semibold text-zinc-700">
                      Lite (Ücretsiz)
                    </th>
                    <th className="px-6 py-3.5 font-semibold text-amber-700">
                      Premium
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-200/80">
                  {KARSILASTIRMA.map((s) => (
                    <tr key={s.baslik} className="hover:bg-zinc-50/60">
                      <td className="px-6 py-3.5 font-medium text-zinc-900">
                        {s.baslik}
                      </td>
                      <td className="px-6 py-3.5 text-zinc-600">
                        {typeof s.lite === "boolean" ? (
                          s.lite ? (
                            <span className="inline-flex items-center gap-1 text-emerald-700 font-medium">
                              <Check className="h-4 w-4" /> Dahil
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-zinc-400">
                              <X className="h-4 w-4" /> —
                            </span>
                          )
                        ) : (
                          s.lite
                        )}
                      </td>
                      <td className="px-6 py-3.5 font-medium text-zinc-950">
                        {typeof s.premium === "boolean" ? (
                          <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold">
                            <Check className="h-4 w-4" /> Dahil
                          </span>
                        ) : (
                          s.premium
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
