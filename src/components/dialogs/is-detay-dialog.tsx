"use client";

import { useState, useTransition, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  isAsamaGuncelle,
  isGuncelle,
  isSil,
  aktifYetkiVePlanGetir,
} from "@/app/(app)/isler/actions";
import { formatPara } from "@/lib/utils";
import { finansVeYonetimYetkisi, fiyatGormeYetkisi } from "@/lib/roller";
import type { AsamaTipi, IsDetay } from "@/types/isler";
import { Phone, Car, Trash2, Pencil } from "lucide-react";
import { TakipVeWhatsappSection } from "./is-detay/takip-ve-whatsapp-section";
import { FotoSection } from "./is-detay/foto-section";
import { OdemeSection } from "./is-detay/odeme-section";
import { NotlarSection } from "./is-detay/notlar-section";

export type { IsDetay };

interface Props {
  isKaydi: IsDetay | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  rol?: string;
}

const asamaBadge: Record<
  AsamaTipi,
  { label: string; variant: "default" | "warning" | "info" | "success" | "outline" }
> = {
  BEKLIYOR: { label: "Sırada / Bekliyor", variant: "default" },
  DEVAM_EDIYOR: { label: "Devam Ediyor", variant: "info" },
  TAMAMLANDI: { label: "Tamamlandı (Teslime Hazır)", variant: "success" },
  TESLIM_EDILDI: { label: "Müşteriye Teslim Edildi", variant: "outline" },
  IPTAL: { label: "İptal Edildi", variant: "warning" },
};

export function IsDetayDialog({ isKaydi, open, onOpenChange, rol }: Props) {
  if (!isKaydi || !open) return null;
  return (
    <IsDetayDialogIcerik
      key={isKaydi.id}
      isKaydi={isKaydi}
      open={open}
      onOpenChange={onOpenChange}
      baslangicRol={rol}
    />
  );
}

function IsDetayDialogIcerik({
  isKaydi,
  open,
  onOpenChange,
  baslangicRol,
}: {
  isKaydi: IsDetay;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  baslangicRol?: string;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [rol, setRol] = useState<string | null>(baslangicRol ?? null);
  const [faturaYukleme, setFaturaYukleme] = useState(false);
  const [duzenleModu, setDuzenleModu] = useState(false);
  const [silOnay, setSilOnay] = useState(false);
  const [islemHata, setIslemHata] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    aktifYetkiVePlanGetir()
      .then((res) => {
        if (active) {
          setRol(res.rol);
          setFaturaYukleme(res.faturaYukleme);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const etkinRol = rol ?? baslangicRol ?? "CALISAN";
  const finansAcik = finansVeYonetimYetkisi(etkinRol);
  const fiyatAcik = fiyatGormeYetkisi(etkinRol);
  const musteriAd = isKaydi.musteriAd || isKaydi.musteri || "Müşteri";
  const badge = asamaBadge[isKaydi.asama];

  function handleAsama(asama: AsamaTipi) {
    startTransition(async () => {
      await isAsamaGuncelle(isKaydi.id, asama);
      router.refresh();
    });
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <div className="flex items-start justify-between gap-3 pr-6">
            <div>
              <DialogTitle className="text-xl">{isKaydi.baslik}</DialogTitle>
              <DialogDescription className="text-sm text-zinc-500 mt-1">
                İş Kayıt No: #{isKaydi.id.slice(-6)}
              </DialogDescription>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant={badge.variant}>{badge.label}</Badge>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => {
                  setDuzenleModu((v) => !v);
                  setSilOnay(false);
                  setIslemHata(null);
                }}
                title="İşi Düzenle"
              >
                <Pencil className="h-3.5 w-3.5" />
              </Button>
              {finansAcik &&
                (!silOnay ? (
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    className="text-red-600 hover:text-red-700"
                    onClick={() => setSilOnay(true)}
                    title="İşi Sil"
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
                        const res = await isSil(isKaydi.id);
                        if (res?.hata) {
                          setIslemHata(res.hata);
                          setSilOnay(false);
                          return;
                        }
                        onOpenChange(false);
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

        {duzenleModu && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const fd = new FormData(e.currentTarget);
              startTransition(async () => {
                const res = await isGuncelle(isKaydi.id, fd);
                if (res?.hata) {
                  setIslemHata(res.hata);
                  return;
                }
                setIslemHata(null);
                setDuzenleModu(false);
                router.refresh();
              });
            }}
            className="flex flex-col gap-3 p-3.5 border border-zinc-200 dark:border-zinc-800 rounded-xl"
          >
            <Input
              name="baslik"
              label="İş Başlığı *"
              defaultValue={isKaydi.baslik}
              required
            />
            <div className={`grid grid-cols-1 ${fiyatAcik ? "sm:grid-cols-2" : ""} gap-3`}>
              {fiyatAcik && (
                <Input
                  name="tahminiTutar"
                  label="Tahmini Tutar (₺)"
                  type="number"
                  defaultValue={isKaydi.tahminiTutar ?? ""}
                />
              )}
              <Input
                name="km"
                label="Kilometre"
                type="number"
                defaultValue={isKaydi.km ?? ""}
              />
            </div>
            <Input
              name="sonrakiBakimTarihi"
              label="Sonraki Bakım Tarihi"
              type="date"
              defaultValue={isKaydi.sonrakiBakimTarihi || ""}
            />
            <Textarea
              name="aciklama"
              label="Açıklama / Detay"
              defaultValue={isKaydi.aciklama || ""}
            />
            <div className="flex justify-end gap-2">
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => setDuzenleModu(false)}
              >
                Vazgeç
              </Button>
              <Button type="submit" size="sm" loading={isPending}>
                Kaydet
              </Button>
            </div>
          </form>
        )}

        <div className="flex flex-col gap-2 p-3.5 bg-zinc-50 dark:bg-zinc-800/60 rounded-xl">
          <label className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
            Aşama Güncelle
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {(
              [
                "BEKLIYOR",
                "DEVAM_EDIYOR",
                "TAMAMLANDI",
                "TESLIM_EDILDI",
              ] as AsamaTipi[]
            ).map((a) => (
              <Button
                key={a}
                size="sm"
                variant={isKaydi.asama === a ? "default" : "outline"}
                disabled={isPending}
                onClick={() => handleAsama(a)}
              >
                {a === "BEKLIYOR"
                  ? "Bekliyor"
                  : a === "DEVAM_EDIYOR"
                  ? "İşlemde"
                  : a === "TAMAMLANDI"
                  ? "Hazır"
                  : "Teslim Et"}
              </Button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
          <div className="p-3 border border-zinc-200 dark:border-zinc-800 rounded-lg">
            <span className="text-xs text-zinc-500 block mb-1">
              Müşteri Bilgisi
            </span>
            <p className="font-semibold text-zinc-900 dark:text-white">
              {musteriAd}
            </p>
            {isKaydi.telefon && (
              <a
                href={`tel:${isKaydi.telefon}`}
                className="text-xs text-blue-600 dark:text-blue-400 flex items-center gap-1 mt-1 hover:underline"
              >
                <Phone className="h-3 w-3" />
                {isKaydi.telefon}
              </a>
            )}
          </div>

          <div className="p-3 border border-zinc-200 dark:border-zinc-800 rounded-lg">
            <span className="text-xs text-zinc-500 block mb-1">
              {fiyatAcik ? "Araç & Tutar" : "Araç Bilgisi"}
            </span>
            <div className="flex items-center gap-1.5 font-semibold text-zinc-900 dark:text-white">
              <Car className="h-3.5 w-3.5 text-zinc-500" />
              <span>{isKaydi.plaka || "Plaka Belirtilmedi"}</span>
            </div>
            {fiyatAcik && (
              <p className="text-xs text-zinc-500 mt-1">
                Tahmini:{" "}
                {isKaydi.tahminiTutar
                  ? formatPara(isKaydi.tahminiTutar)
                  : "Belirtilmedi"}
              </p>
            )}
            {isKaydi.km != null && (
              <p className="text-xs text-zinc-500 mt-1">
                Kilometre: {isKaydi.km.toLocaleString("tr-TR")} km
              </p>
            )}
          </div>
        </div>

        {isKaydi.aciklama && (
          <div className="text-sm p-3 bg-zinc-50 dark:bg-zinc-800/40 rounded-lg">
            <span className="text-xs font-semibold text-zinc-500 block mb-1">
              Açıklama / Detay
            </span>
            <p className="text-zinc-700 dark:text-zinc-300">
              {isKaydi.aciklama}
            </p>
          </div>
        )}

        <TakipVeWhatsappSection
          isId={isKaydi.id}
          baslik={isKaydi.baslik}
          telefon={isKaydi.telefon}
          takipToken={isKaydi.takipToken}
          yonetimYetkisi={fiyatAcik}
        />

        <FotoSection
          isId={isKaydi.id}
          tip="FOTO"
          fotolar={isKaydi.fotolar || []}
        />

        {finansAcik && (
          <FotoSection
            isId={isKaydi.id}
            tip="FATURA"
            fotolar={isKaydi.fotolar || []}
            kilitli={!faturaYukleme}
          />
        )}

        {finansAcik && (
          <OdemeSection
            isId={isKaydi.id}
            tahminiTutar={isKaydi.tahminiTutar}
            gercekTutar={isKaydi.gercekTutar}
            odemeler={isKaydi.odemeler || []}
          />
        )}

        <NotlarSection isId={isKaydi.id} notlar={isKaydi.notlar} />
      </DialogContent>
    </Dialog>
  );
}
