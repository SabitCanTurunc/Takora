"use client";

import { useState, useMemo, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Users, Plus, Phone, Mail, Car, ClipboardList, Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { TelefonInput } from "@/components/ui/telefon-input";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import dynamic from "next/dynamic";
import type { IsDetay } from "@/components/dialogs/is-detay-dialog";
import { finansVeYonetimYetkisi } from "@/lib/roller";
import { musteriGuncelle, musteriSil } from "./actions";

const YeniMusteriDialog = dynamic(() =>
  import("@/components/dialogs/yeni-musteri-dialog").then((m) => ({ default: m.YeniMusteriDialog }))
);
const IsDetayDialog = dynamic(
  () => import("@/components/dialogs/is-detay-dialog").then((m) => ({ default: m.IsDetayDialog })),
  { ssr: false }
);

type Musteri = {
  id: string;
  ad: string;
  soyad: string | null;
  telefon: string | null;
  email: string | null;
  notlar: string | null;
};

type Arac = {
  id: string;
  musteriId: string;
  plaka: string | null;
  marka: string | null;
  model: string | null;
  yil: number | null;
  km: number | null;
};

interface Props {
  musteriler: Musteri[];
  araclar: Arac[];
  isler: IsDetay[];
  odemeler: { id: string; musteriId: string; isId: string | null; tutar: number; tarih: string; notlar: string | null }[];
  rol?: string;
}

export default function MusterilerView({
  musteriler,
  araclar,
  isler,
  odemeler,
  rol = "CALISAN",
}: Props) {
  const yonetimAcik = finansVeYonetimYetkisi(rol);
  const router = useRouter();
  const [seciliMusteriId, setSeciliMusteriId] = useState<string | null>(null);
  const [seciliIsId, setSeciliIsId] = useState<string | null>(null);
  const [arama, setArama] = useState("");
  const [gorunenSayi, setGorunenSayi] = useState(24);
  const [duzenleModu, setDuzenleModu] = useState(false);
  const [silOnay, setSilOnay] = useState(false);
  const [islemHata, setIslemHata] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const filtrelenmisMusteriler = useMemo(() => {
    const term = arama.trim().toLowerCase();
    if (!term) return musteriler;
    return musteriler.filter((m) => {
      const adSoyad = `${m.ad} ${m.soyad || ""}`.toLowerCase();
      return (
        adSoyad.includes(term) ||
        (m.telefon || "").toLowerCase().includes(term) ||
        (m.email || "").toLowerCase().includes(term) ||
        (m.notlar || "").toLowerCase().includes(term)
      );
    });
  }, [musteriler, arama]);

  const seciliMusteri = musteriler.find((m) => m.id === seciliMusteriId) || null;
  const musteriAraclar = seciliMusteri
    ? araclar.filter((a) => a.musteriId === seciliMusteri.id)
    : [];
  const musteriIsler = seciliMusteri
    ? isler.filter((i) => i.musteriId === seciliMusteri.id)
    : [];
  const seciliIs = isler.find((i) => i.id === seciliIsId) || null;

  const asamaLabel: Record<string, string> = {
    BEKLIYOR: "Bekliyor",
    DEVAM_EDIYOR: "Devam Ediyor",
    TAMAMLANDI: "Tamamlandı",
    TESLIM_EDILDI: "Teslim Edildi",
    IPTAL: "İptal",
  };

  return (
    <div className="max-w-5xl flex flex-col gap-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold text-zinc-900 dark:text-white">Müşteriler</h1>
          <p className="text-sm text-zinc-500 mt-0.5">
            Kayıtlı müşteri profilleri ({musteriler.length})
          </p>
        </div>
        <YeniMusteriDialog
          trigger={
            <Button size="sm">
              <Plus className="h-4 w-4" />
              Müşteri Ekle
            </Button>
          }
        />
      </div>

      <input
        type="search"
        placeholder="Müşteri adı, telefon veya e-posta ara..."
        value={arama}
        onChange={(e) => setArama(e.target.value)}
        className="h-10 rounded-lg border border-zinc-200 bg-white px-3 text-sm dark:border-zinc-700 dark:bg-zinc-900"
      />

      {filtrelenmisMusteriler.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center border border-dashed border-zinc-200 dark:border-zinc-700 rounded-xl">
          <div className="p-4 bg-zinc-100 dark:bg-zinc-800 rounded-full mb-4">
            <Users className="h-8 w-8 text-zinc-400" />
          </div>
          <h3 className="text-base font-medium text-zinc-700 dark:text-zinc-300">Henüz müşteri yok</h3>
          <div className="mt-5">
            <YeniMusteriDialog />
          </div>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filtrelenmisMusteriler.slice(0, gorunenSayi).map((m) => (
              <Card
                key={m.id}
                className="p-5 flex flex-col justify-between gap-4 cursor-pointer hover:shadow-md transition-shadow"
                onClick={() => setSeciliMusteriId(m.id)}
              >
                <div>
                  <h3 className="font-semibold text-zinc-900 dark:text-white text-base">
                    {m.ad} {m.soyad || ""}
                  </h3>
                  <div className="flex flex-col gap-1.5 mt-3 text-xs text-zinc-600 dark:text-zinc-400">
                    {m.telefon && (
                      <span className="flex items-center gap-2">
                        <Phone className="h-3.5 w-3.5 text-zinc-400" />
                        {m.telefon}
                      </span>
                    )}
                    {m.email && (
                      <span className="flex items-center gap-2">
                        <Mail className="h-3.5 w-3.5 text-zinc-400" />
                        {m.email}
                      </span>
                    )}
                  </div>
                  {m.notlar && (
                    <p className="mt-3 text-xs text-zinc-500 bg-zinc-50 dark:bg-zinc-800/40 p-2.5 rounded-lg">
                      {m.notlar}
                    </p>
                  )}
                </div>
              </Card>
            ))}
          </div>
          {filtrelenmisMusteriler.length > gorunenSayi && (
            <div className="flex justify-center">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setGorunenSayi((n) => n + 24)}
              >
                Daha fazla göster ({filtrelenmisMusteriler.length - gorunenSayi} kaldı)
              </Button>
            </div>
          )}
        </>
      )}

      {/* Müşteri Detay Dialog */}
      <Dialog
        open={Boolean(seciliMusteri)}
        onOpenChange={(acik) => {
          if (!acik) {
            setSeciliMusteriId(null);
            setDuzenleModu(false);
            setSilOnay(false);
            setIslemHata(null);
          }
        }}
      >
        {seciliMusteri && (
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <div className="flex items-start justify-between gap-3 pr-6">
                <div>
                  <DialogTitle className="text-xl">
                    {seciliMusteri.ad} {seciliMusteri.soyad || ""}
                  </DialogTitle>
                  <DialogDescription className="text-sm text-zinc-500 mt-1">
                    Müşteri Profili
                  </DialogDescription>
                </div>
                <div className="flex items-center gap-1.5">
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      setDuzenleModu((v) => !v);
                      setSilOnay(false);
                      setIslemHata(null);
                    }}
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    {duzenleModu ? "İptal" : "Düzenle"}
                  </Button>
                  {yonetimAcik &&
                    (!silOnay ? (
                      <Button
                        type="button"
                        size="sm"
                        variant="ghost"
                        className="text-red-600 hover:text-red-700"
                        onClick={() => setSilOnay(true)}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    ) : (
                      <Button
                        type="button"
                        size="sm"
                        variant="destructive"
                        disabled={isPending}
                        onClick={() => {
                          startTransition(async () => {
                            const res = await musteriSil(seciliMusteri.id);
                            if (res?.hata) {
                              setIslemHata(res.hata);
                              setSilOnay(false);
                              return;
                            }
                            setSeciliMusteriId(null);
                            setSilOnay(false);
                            router.refresh();
                          });
                        }}
                      >
                        Evet, Sil
                      </Button>
                    ))}
                </div>
              </div>
            </DialogHeader>

            {islemHata && (
              <p className="text-sm text-red-600 bg-red-50 rounded-lg px-3 py-2">
                {islemHata}
              </p>
            )}

            {duzenleModu ? (
              <form
                key={seciliMusteri.id}
                onSubmit={(e) => {
                  e.preventDefault();
                  const fd = new FormData(e.currentTarget);
                  startTransition(async () => {
                    const res = await musteriGuncelle(seciliMusteri.id, fd);
                    if (res?.hata) {
                      setIslemHata(res.hata);
                      return;
                    }
                    setIslemHata(null);
                    setDuzenleModu(false);
                    router.refresh();
                  });
                }}
                className="flex flex-col gap-3 mb-4"
              >
                <Input
                  name="adSoyad"
                  label="Ad Soyad *"
                  defaultValue={`${seciliMusteri.ad}${seciliMusteri.soyad ? ` ${seciliMusteri.soyad}` : ""}`}
                  required
                />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <TelefonInput
                    name="telefon"
                    label="Telefon *"
                    defaultValue={seciliMusteri.telefon || ""}
                    required
                  />
                  <Input
                    name="email"
                    label="E-posta"
                    type="email"
                    defaultValue={seciliMusteri.email || ""}
                  />
                </div>
                <Textarea
                  name="notlar"
                  label="Notlar"
                  defaultValue={seciliMusteri.notlar || ""}
                />
                <div className="flex justify-end gap-2">
                  <Button type="button" variant="outline" size="sm" onClick={() => setDuzenleModu(false)}>
                    Vazgeç
                  </Button>
                  <Button type="submit" size="sm" loading={isPending}>
                    Kaydet
                  </Button>
                </div>
              </form>
            ) : (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
                  <div className="p-3 border border-zinc-200 dark:border-zinc-800 rounded-lg">
                    <span className="text-xs text-zinc-500 block mb-1">Telefon</span>
                    <p className="text-sm font-medium">{seciliMusteri.telefon || "-"}</p>
                  </div>
                  <div className="p-3 border border-zinc-200 dark:border-zinc-800 rounded-lg">
                    <span className="text-xs text-zinc-500 block mb-1">E-posta</span>
                    <p className="text-sm font-medium">{seciliMusteri.email || "-"}</p>
                  </div>
                </div>

                {seciliMusteri.notlar && (
                  <div className="p-3 bg-zinc-50 dark:bg-zinc-800/40 rounded-lg text-sm mb-4">
                    {seciliMusteri.notlar}
                  </div>
                )}
              </>
            )}

            {/* Araçlar */}
            <div className="mb-4">
              <h3 className="text-sm font-semibold text-zinc-700 dark:text-zinc-300 mb-2 flex items-center gap-2">
                <Car className="h-4 w-4" /> Araçlar ({musteriAraclar.length})
              </h3>
              {musteriAraclar.length === 0 ? (
                <p className="text-xs text-zinc-400">Kayıtlı araç yok.</p>
              ) : (
                <div className="flex flex-col gap-2">
                  {musteriAraclar.map((a) => (
                    <div
                      key={a.id}
                      className="p-3 border border-zinc-200 dark:border-zinc-800 rounded-lg flex items-center justify-between"
                    >
                      <div>
                        <span className="font-mono text-sm font-bold">{a.plaka}</span>
                        {(a.marka || a.model) && (
                          <span className="text-xs text-zinc-500 ml-2">
                            {[a.marka, a.model].filter(Boolean).join(" ")}
                          </span>
                        )}
                      </div>
                      {a.km != null && (
                        <span className="text-xs text-zinc-400">{a.km.toLocaleString("tr-TR")} km</span>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Borç Durumu — Yalnızca İşletme Sahibi ve Muhasebe */}
            {yonetimAcik &&
              (() => {
                const toplam = musteriIsler.reduce((s, i) => s + (i.gercekTutar ?? i.tahminiTutar ?? 0), 0);
                const musteriOdemeler = odemeler.filter((o) => o.musteriId === seciliMusteri.id);
                const odenen = musteriOdemeler.reduce((s, o) => s + o.tutar, 0);
                const kalan = toplam - odenen;
                return (
                  <div className="mb-4">
                    <h3 className="text-sm font-semibold text-zinc-700 dark:text-zinc-300 mb-2 flex items-center gap-2">
                      <ClipboardList className="h-4 w-4" /> Borç Durumu
                    </h3>
                    <div className="grid grid-cols-3 gap-2 text-center mb-2">
                      <div className="p-2 bg-zinc-50 dark:bg-zinc-800/60 rounded-lg">
                        <span className="text-[10px] text-zinc-500 block">Toplam</span>
                        <span className="text-sm font-semibold">{toplam.toLocaleString("tr-TR")} ₺</span>
                      </div>
                      <div className="p-2 bg-green-50 dark:bg-green-900/20 rounded-lg">
                        <span className="text-[10px] text-zinc-500 block">Ödenen</span>
                        <span className="text-sm font-semibold text-green-600">{odenen.toLocaleString("tr-TR")} ₺</span>
                      </div>
                      <div className="p-2 bg-red-50 dark:bg-red-900/20 rounded-lg">
                        <span className="text-[10px] text-zinc-500 block">Kalan</span>
                        <span className="text-sm font-semibold text-red-600">{kalan.toLocaleString("tr-TR")} ₺</span>
                      </div>
                    </div>
                    {musteriOdemeler.length > 0 && (
                      <ul className="flex flex-col gap-1">
                        {musteriOdemeler.map((o) => (
                          <li key={o.id} className="text-xs flex justify-between p-2 bg-zinc-50 dark:bg-zinc-800/40 rounded-lg">
                            <span>{o.tutar.toLocaleString("tr-TR")} ₺ {o.notlar ? `— ${o.notlar}` : ""}</span>
                            <span className="text-zinc-400">{o.tarih}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                );
              })()}

            {/* İş Geçmişi */}
            <div>
              <h3 className="text-sm font-semibold text-zinc-700 dark:text-zinc-300 mb-2 flex items-center gap-2">
                <ClipboardList className="h-4 w-4" /> İş Geçmişi ({musteriIsler.length})
              </h3>
              {musteriIsler.length === 0 ? (
                <p className="text-xs text-zinc-400">İş kaydı yok.</p>
              ) : (
                <ul className="divide-y divide-zinc-100 dark:divide-zinc-800 border border-zinc-200 dark:border-zinc-800 rounded-lg">
                  {musteriIsler.map((is) => (
                    <li key={is.id}>
                      <button
                        type="button"
                        onClick={() => setSeciliIsId(is.id)}
                        className="w-full text-left flex items-center gap-3 px-3 py-2.5 hover:bg-zinc-50 dark:hover:bg-zinc-800/50 cursor-pointer"
                      >
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium truncate">{is.baslik}</p>
                          <p className="text-xs text-zinc-500">
                            {is.plaka} {is.markaModel ? `(${is.markaModel})` : ""}
                          </p>
                        </div>
                        <Badge variant={is.asama === "DEVAM_EDIYOR" ? "info" : is.asama === "TAMAMLANDI" ? "success" : "default"}>
                          {asamaLabel[is.asama] || is.asama}
                        </Badge>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </DialogContent>
        )}
      </Dialog>

      <IsDetayDialog
        isKaydi={seciliIs}
        rol={rol}
        open={Boolean(seciliIs)}
        onOpenChange={(acik) => {
          if (!acik) setSeciliIsId(null);
        }}
      />
    </div>
  );
}