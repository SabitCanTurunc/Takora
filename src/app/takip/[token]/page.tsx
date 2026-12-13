import { Fragment } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { premiumMu } from "@/lib/planlar";
import {
  Car,
  CheckCircle2,
  Clock,
  MapPin,
  MessageSquare,
  PackageCheck,
  Phone,
  ShieldCheck,
  User,
  Wrench,
  AlertTriangle,
  Gauge,
  Calendar,
} from "lucide-react";
import { db } from "@/prisma/db";
import { formatNotTarih, formatPara, formatTarih } from "@/lib/utils";

type Props = {
  params: Promise<{ token: string }>;
};

const ASAMALAR = [
  { key: "BEKLIYOR", label: "Sırada", icon: Clock },
  { key: "DEVAM_EDIYOR", label: "İşlemde", icon: Wrench },
  { key: "TAMAMLANDI", label: "Hazır", icon: CheckCircle2 },
  { key: "TESLIM_EDILDI", label: "Teslim", icon: PackageCheck },
] as const;

const ASAMA_BILGI: Record<
  string,
  { baslik: string; aciklama: string; renk: string }
> = {
  BEKLIYOR: {
    baslik: "Sırada Bekliyor",
    aciklama: "İş kaydınız oluşturuldu, sıraya alındı.",
    renk: "bg-zinc-100 text-zinc-800 border-zinc-200 dark:bg-zinc-800 dark:text-zinc-200 dark:border-zinc-700",
  },
  DEVAM_EDIYOR: {
    baslik: "İşlem Devam Ediyor",
    aciklama: "Ekibimiz şu anda aracınız/cihazınız üzerinde çalışıyor.",
    renk: "bg-blue-50 text-blue-800 border-blue-200 dark:bg-blue-950/50 dark:text-blue-200 dark:border-blue-900",
  },
  TAMAMLANDI: {
    baslik: "Teslime Hazır",
    aciklama: "Tüm işlemler tamamlandı. Teslim alabilirsiniz.",
    renk: "bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-200 dark:border-emerald-900",
  },
  TESLIM_EDILDI: {
    baslik: "Teslim Edildi",
    aciklama: "İşlem tamamlanarak teslim edildi. İyi günler dileriz.",
    renk: "bg-zinc-100 text-zinc-800 border-zinc-200 dark:bg-zinc-800 dark:text-zinc-200 dark:border-zinc-700",
  },
  IPTAL: {
    baslik: "İptal Edildi",
    aciklama: "Bu iş kaydı iptal edilmiştir.",
    renk: "bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/50 dark:text-amber-200 dark:border-amber-900",
  },
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { token } = await params;
  const is = await db.orm.public.Is.where({ takipToken: token }).first();
  if (!is) return { title: "İş Takibi | Takora" };
  return { title: `${is.baslik} — İş Takibi | Takora` };
}

export default async function TakipPage({ params }: Props) {
  const { token } = await params;

  const is = await db.orm.public.Is.where({ takipToken: token }).first();
  if (!is) notFound();

  const isletme = await db.orm.public.Isletme.where({
    id: is.isletmeId,
  }).first();

  if (is.takipTokenExpiresAt && new Date(is.takipTokenExpiresAt) < new Date()) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-zinc-50 to-zinc-100 dark:from-zinc-950 dark:to-zinc-900 flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-lg p-8 text-center flex flex-col items-center gap-3">
          <div className="w-12 h-12 rounded-full bg-amber-100 dark:bg-amber-900/40 text-amber-600 dark:text-amber-400 flex items-center justify-center">
            <AlertTriangle className="h-6 w-6" />
          </div>
          <h1 className="text-xl font-semibold text-zinc-900 dark:text-white">
            Takip Linkinin Süresi Doldu
          </h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            Bu takip bağlantısı artık geçerli değil. Güncel bilgi almak için{" "}
            <strong className="text-zinc-700 dark:text-zinc-300">
              {isletme?.ad || "işletme"}
            </strong>{" "}
            ile iletişime geçebilirsiniz.
          </p>
          {isletme?.telefon && (
            <a
              href={`tel:${isletme.telefon}`}
              className="mt-2 inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-zinc-900 text-white dark:bg-white dark:text-zinc-900 text-sm font-medium"
            >
              <Phone className="h-4 w-4" />
              {isletme.telefon}
            </a>
          )}
        </div>
      </div>
    );
  }

  const [musteri, arac, fotolarRaw, notlarRaw, odemelerRaw] = await Promise.all([
    is.musteriId
      ? db.orm.public.Musteri.where({ id: is.musteriId }).first()
      : Promise.resolve(null),
    is.aracId
      ? db.orm.public.Arac.where({ id: is.aracId }).first()
      : Promise.resolve(null),
    db.orm.public.IsFoto.where({ isId: is.id }).all(),
    db.orm.public.IsNot.where({ isId: is.id }).all(),
    db.orm.public.Odeme.where({ isId: is.id }).all(),
  ]);

  const fotolar = fotolarRaw.filter((f) => (f.tip || "FOTO") !== "FATURA");
  const notlar = [...notlarRaw].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );

  const aktifAdimIndex = ASAMALAR.findIndex((a) => a.key === is.asama);
  const asamaBilgi = ASAMA_BILGI[is.asama] || {
    baslik: is.asama,
    aciklama: "",
    renk: "bg-zinc-100 text-zinc-800 border-zinc-200",
  };

  const toplamTutar = is.gercekTutar ?? is.tahminiTutar ?? 0;
  const odenenTutar = odemelerRaw.reduce((s, o) => s + o.tutar, 0);
  const kalanTutar = Math.max(0, toplamTutar - odenenTutar);
  const isPremium = premiumMu(isletme?.plan, isletme?.planBitisTarihi);

  return (
    <div className="min-h-screen bg-gradient-to-b from-zinc-50 via-zinc-50 to-zinc-100 dark:from-zinc-950 dark:via-zinc-950 dark:to-zinc-900 flex items-center justify-center py-8 px-4">
      <div className="w-full max-w-lg mx-auto flex flex-col gap-4">
        {/* İşletme Üst Kartı */}
        <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200/80 dark:border-zinc-800 shadow-sm px-5 py-4 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
              Servis Takip Kartı
            </p>
            <h2 className="text-base font-semibold text-zinc-900 dark:text-white truncate">
              {isPremium ? isletme?.ad || "Takora Servis" : "Takora Servis"}
            </h2>
            {isPremium && isletme?.adres && (
              <p className="text-xs text-zinc-500 flex items-center gap-1 mt-0.5 truncate">
                <MapPin className="h-3 w-3 shrink-0" />
                {isletme.adres}
              </p>
            )}
          </div>
          {isPremium && isletme?.telefon && (
            <a
              href={`tel:${isletme.telefon}`}
              className="shrink-0 inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-xs font-medium text-zinc-800 dark:text-zinc-200 transition-colors"
            >
              <Phone className="h-3.5 w-3.5" />
              Ara
            </a>
          )}
        </div>

        {/* Ana İş Kartı */}
        <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200/80 dark:border-zinc-800 shadow-sm p-5 sm:p-6 flex flex-col gap-5">
          {/* Başlık & Tarih */}
          <div>
            <div className="flex items-center justify-between gap-2 text-xs text-zinc-400 mb-1.5">
              <span className="font-mono">Kayıt #{is.id.slice(-6).toUpperCase()}</span>
              <span className="flex items-center gap-1">
                <Calendar className="h-3 w-3" />
                {formatTarih(is.createdAt)}
              </span>
            </div>
            <h1 className="text-xl font-bold text-zinc-900 dark:text-white leading-snug">
              {is.baslik}
            </h1>
            {is.aciklama && (
              <p className="text-sm text-zinc-600 dark:text-zinc-400 mt-1.5">
                {is.aciklama}
              </p>
            )}
          </div>

          {/* Durum Banner */}
          <div className={`p-4 rounded-xl border ${asamaBilgi.renk}`}>
            <p className="text-sm font-semibold">{asamaBilgi.baslik}</p>
            {asamaBilgi.aciklama && (
              <p className="text-xs opacity-85 mt-0.5">{asamaBilgi.aciklama}</p>
            )}
          </div>

          {/* Aşama Stepper */}
          {is.asama !== "IPTAL" && (
            <div className="flex items-start w-full pt-1">
              {ASAMALAR.map((adim, idx) => {
                const Icon = adim.icon;
                const tamamlandi = aktifAdimIndex > idx;
                const aktif = aktifAdimIndex === idx;
                const cizgiDolu = aktifAdimIndex > idx;
                return (
                  <Fragment key={adim.key}>
                    <div className="flex flex-col items-center text-center gap-1.5 shrink-0 w-14">
                      <div
                        className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors ${
                          aktif
                            ? "bg-zinc-900 text-white dark:bg-white dark:text-zinc-900 shadow-sm"
                            : tamamlandi
                            ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300"
                            : "bg-zinc-100 text-zinc-400 dark:bg-zinc-800"
                        }`}
                      >
                        <Icon className="h-4 w-4" />
                      </div>
                      <span
                        className={`text-[11px] font-medium ${
                          aktif || tamamlandi
                            ? "text-zinc-900 dark:text-white"
                            : "text-zinc-400"
                        }`}
                      >
                        {adim.label}
                      </span>
                    </div>
                    {idx < ASAMALAR.length - 1 && (
                      <div
                        className={`flex-1 min-w-3 h-0.5 mt-4 mx-1 rounded-full transition-colors ${
                          cizgiDolu
                            ? "bg-zinc-900 dark:bg-white"
                            : "bg-zinc-300 dark:bg-zinc-700"
                        }`}
                      />
                    )}
                  </Fragment>
                );
              })}
            </div>
          )}

          {/* Araç ve Müşteri Bilgileri */}
          {(arac || musteri || is.km != null) && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              {arac && (
                <div className="p-3.5 rounded-xl bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-100 dark:border-zinc-800">
                  <span className="text-[11px] font-medium text-zinc-400 flex items-center gap-1.5 mb-1">
                    <Car className="h-3.5 w-3.5" /> Araç Bilgisi
                  </span>
                  {arac.plaka && (
                    <span className="inline-block font-mono text-xs font-bold bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900 px-2 py-0.5 rounded mr-2">
                      {arac.plaka}
                    </span>
                  )}
                  {(arac.marka || arac.model) && (
                    <span className="text-sm font-medium text-zinc-800 dark:text-zinc-200">
                      {[arac.marka, arac.model].filter(Boolean).join(" ")}
                    </span>
                  )}
                  {is.km != null && (
                    <p className="text-xs text-zinc-500 flex items-center gap-1 mt-1.5">
                      <Gauge className="h-3 w-3" />
                      {is.km.toLocaleString("tr-TR")} km
                    </p>
                  )}
                </div>
              )}

              {musteri?.ad && (
                <div className="p-3.5 rounded-xl bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-100 dark:border-zinc-800">
                  <span className="text-[11px] font-medium text-zinc-400 flex items-center gap-1.5 mb-1">
                    <User className="h-3.5 w-3.5" /> Müşteri
                  </span>
                  <p className="text-sm font-semibold text-zinc-900 dark:text-white">
                    {musteri.ad}
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Tutar & Ödeme Özeti */}
          {toplamTutar > 0 && (
            <div className="flex flex-col gap-2 pt-1">
              <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                Tutar Özeti
              </span>
              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="p-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-100 dark:border-zinc-800">
                  <span className="text-[11px] text-zinc-500 block">
                    {is.gercekTutar != null ? "Toplam" : "Tahmini"}
                  </span>
                  <span className="text-sm font-semibold text-zinc-900 dark:text-white">
                    {formatPara(toplamTutar)}
                  </span>
                </div>
                <div className="p-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-100 dark:border-emerald-900/50">
                  <span className="text-[11px] text-emerald-700 dark:text-emerald-400 block">
                    Ödenen
                  </span>
                  <span className="text-sm font-semibold text-emerald-700 dark:text-emerald-300">
                    {formatPara(odenenTutar)}
                  </span>
                </div>
                <div className="p-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-100 dark:border-zinc-800">
                  <span className="text-[11px] text-zinc-500 block">Kalan</span>
                  <span
                    className={`text-sm font-semibold ${
                      kalanTutar > 0
                        ? "text-amber-600 dark:text-amber-400"
                        : "text-emerald-600 dark:text-emerald-400"
                    }`}
                  >
                    {formatPara(kalanTutar)}
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Süreç Notları */}
          {notlar.length > 0 && (
            <div className="flex flex-col gap-2 pt-1">
              <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400 flex items-center gap-1.5">
                <MessageSquare className="h-3.5 w-3.5" />
                Servis Güncellemeleri ({notlar.length})
              </span>
              <div className="flex flex-col gap-2">
                {notlar.map((n) => (
                  <div
                    key={n.id}
                    className="p-3 rounded-xl bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-100 dark:border-zinc-800 text-sm"
                  >
                    <p className="text-zinc-800 dark:text-zinc-200">{n.icerik}</p>
                    <span className="text-[11px] text-zinc-400 mt-1 block">
                      {formatNotTarih(n.createdAt)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Fotoğraflar */}
          {fotolar.length > 0 && (
            <div className="flex flex-col gap-2 pt-1">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                  Fotoğraflar ({fotolar.length})
                </span>
                <span className="text-[11px] text-zinc-400">
                  Büyütmek için tıklayın
                </span>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {fotolar.map((f) => (
                  <a
                    key={f.id}
                    href={`/api/fotograf?key=${encodeURIComponent(f.key)}&token=${encodeURIComponent(token)}`}
                    target="_blank"
                    rel="noreferrer"
                    className="group block aspect-square overflow-hidden rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-100 dark:bg-zinc-800"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={`/api/fotograf?key=${encodeURIComponent(f.key)}&token=${encodeURIComponent(token)}`}
                      alt="İş fotoğrafı"
                      className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-105"
                    />
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Alt Bilgi */}
        <p className="text-xs text-zinc-400 text-center flex items-center justify-center gap-1.5 py-2">
          <ShieldCheck className="h-3.5 w-3.5" />
          Takora ile güvenle takip edin
        </p>
      </div>
    </div>
  );
}
