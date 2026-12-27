"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { CalendarClock, Plus, Phone, Calendar, Clock, Trash2, Pencil, MessageCircle, ClipboardList } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import dynamic from "next/dynamic";
import { Input } from "@/components/ui/input";
import { whatsappLinkOlustur } from "@/lib/hatirlatma";
import { finansVeYonetimYetkisi } from "@/lib/roller";
import { randevuDurumGuncelle, randevuGuncelle, randevuSil, randevuyuIseCevir } from "./actions";

const YeniRandevuDialog = dynamic(() =>
  import("@/components/dialogs/yeni-randevu-dialog").then((m) => ({ default: m.YeniRandevuDialog }))
);

export type RandevuItem = {
  id: string;
  baslik: string;
  musteri: string;
  telefon: string;
  tarih: string;
  saat: string;
  durum: "BEKLIYOR" | "ONAYLANDI" | "TAMAMLANDI" | "IPTAL";
};

const durumBadge: Record<
  RandevuItem["durum"],
  { label: string; variant: "default" | "success" | "outline" | "warning" }
> = {
  BEKLIYOR: { label: "Bekliyor", variant: "default" },
  ONAYLANDI: { label: "Onaylandı", variant: "success" },
  TAMAMLANDI: { label: "Tamamlandı", variant: "outline" },
  IPTAL: { label: "İptal", variant: "warning" },
};

export default function RandevularView({
  randevular,
  isletmeAd = "Takora Servis",
  rol = "CALISAN",
}: {
  randevular: RandevuItem[];
  isletmeAd?: string;
  rol?: string;
}) {
  const yonetimAcik = finansVeYonetimYetkisi(rol);
  const router = useRouter();
  const [filtre, setFiltre] = useState<string>("TUMU");
  const [duzenleId, setDuzenleId] = useState<string | null>(null);
  const [silOnayId, setSilOnayId] = useState<string | null>(null);
  const [hata, setHata] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const filtrelenmis =
    filtre === "TUMU"
      ? randevular
      : randevular.filter((r) => r.durum === filtre);

  return (
    <div className="max-w-5xl flex flex-col gap-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold text-zinc-900 dark:text-white">Randevular</h1>
          <p className="text-sm text-zinc-500 mt-0.5">
            Müşteri servis randevuları ({randevular.length})
          </p>
        </div>
        <YeniRandevuDialog
          trigger={
            <Button size="sm">
              <Plus className="h-4 w-4" />
              Randevu Oluştur
            </Button>
          }
        />
      </div>

      <div className="flex gap-2 overflow-x-auto pb-1 text-xs">
        {[
          { key: "TUMU", label: "Tümü" },
          { key: "BEKLIYOR", label: "Bekleyenler" },
          { key: "ONAYLANDI", label: "Onaylananlar" },
          { key: "TAMAMLANDI", label: "Tamamlananlar" },
          { key: "IPTAL", label: "İptal Edilenler" },
        ].map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setFiltre(tab.key)}
            className={`px-3 py-1.5 rounded-lg font-medium transition-colors cursor-pointer shrink-0 ${
              filtre === tab.key
                ? "bg-zinc-900 text-white dark:bg-white dark:text-zinc-900"
                : "bg-zinc-100 text-zinc-600 hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-400"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {hata && (
        <p className="text-sm text-red-600 bg-red-50 rounded-lg px-3 py-2">{hata}</p>
      )}

      {filtrelenmis.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center border border-dashed border-zinc-200 dark:border-zinc-700 rounded-xl">
          <div className="p-4 bg-zinc-100 dark:bg-zinc-800 rounded-full mb-4">
            <CalendarClock className="h-8 w-8 text-zinc-400" />
          </div>
          <h3 className="text-base font-medium text-zinc-700 dark:text-zinc-300">
            Bu filtrede randevu yok
          </h3>
          <p className="text-sm text-zinc-500 max-w-xs mt-1">
            Gelecek servis randevularını planlayın ve müşterilerinize zamanında hizmet verin.
          </p>
          <div className="mt-5">
            <YeniRandevuDialog />
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtrelenmis.map((r) => {
            const badge = durumBadge[r.durum];
            return (
              <Card key={r.id} className="p-5 flex flex-col justify-between gap-4">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-semibold text-zinc-900 dark:text-white text-base">
                      {r.baslik}
                    </h3>
                    <div className="flex items-center gap-1.5">
                      <Badge variant={badge.variant}>{badge.label}</Badge>
                      <Button
                        type="button"
                        size="sm"
                        variant="ghost"
                        className="h-7 w-7 p-0"
                        onClick={() => setDuzenleId(duzenleId === r.id ? null : r.id)}
                        title="Düzenle"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </div>

                  {duzenleId === r.id ? (
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        const fd = new FormData(e.currentTarget);
                        startTransition(async () => {
                          const res = await randevuGuncelle(r.id, fd);
                          if (res?.hata) setHata(res.hata);
                          else {
                            setHata(null);
                            setDuzenleId(null);
                          }
                          router.refresh();
                        });
                      }}
                      className="flex flex-col gap-2.5 mt-3"
                    >
                      <Input
                        name="baslik"
                        label="Konu *"
                        defaultValue={r.baslik}
                        required
                      />
                      <div className="grid grid-cols-2 gap-2">
                        <Input
                          name="tarih"
                          label="Tarih *"
                          type="date"
                          defaultValue={r.tarih}
                          required
                        />
                        <Input
                          name="saat"
                          label="Saat *"
                          type="time"
                          defaultValue={r.saat}
                          required
                        />
                      </div>
                      <div className="flex justify-end gap-2">
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          onClick={() => setDuzenleId(null)}
                        >
                          Vazgeç
                        </Button>
                        <Button type="submit" size="sm" loading={isPending}>
                          Kaydet
                        </Button>
                      </div>
                    </form>
                  ) : (
                    <div className="flex flex-col gap-2 mt-3 text-xs text-zinc-600 dark:text-zinc-400">
                      <span className="font-medium text-zinc-800 dark:text-zinc-200">
                        Müşteri: {r.musteri}
                      </span>
                      {r.telefon && (
                        <a
                          href={`tel:${r.telefon}`}
                          className="flex items-center gap-2 hover:text-blue-600 dark:hover:text-blue-400"
                        >
                          <Phone className="h-3.5 w-3.5 text-zinc-400" />
                          {r.telefon}
                        </a>
                      )}
                      <div className="flex items-center gap-4 text-zinc-500 pt-1">
                        <span className="flex items-center gap-1.5">
                          <Calendar className="h-3.5 w-3.5 text-zinc-400" />
                          {r.tarih}
                        </span>
                        <span className="flex items-center gap-1.5">
                          <Clock className="h-3.5 w-3.5 text-zinc-400" />
                          {r.saat}
                        </span>
                      </div>
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-zinc-100 dark:border-zinc-800">
                  <select
                    value={r.durum}
                    disabled={isPending}
                    onChange={(e) => {
                      const yeniDurum = e.target.value as RandevuItem["durum"];
                      startTransition(async () => {
                        const res = await randevuDurumGuncelle(r.id, yeniDurum);
                        if (res?.hata) setHata(res.hata);
                        else setHata(null);
                        router.refresh();
                      });
                    }}
                    className="h-8 rounded-lg border border-zinc-200 bg-white px-2 text-xs text-zinc-900 dark:border-zinc-700 dark:bg-zinc-900 dark:text-white"
                  >
                    <option value="BEKLIYOR">Bekliyor</option>
                    <option value="ONAYLANDI">Onaylandı</option>
                    <option value="TAMAMLANDI">Tamamlandı</option>
                    <option value="IPTAL">İptal</option>
                  </select>

                  <div className="flex items-center gap-1.5">
                    {r.durum !== "IPTAL" && r.durum !== "TAMAMLANDI" && (() => {
                      const tarihLabel = new Date(`${r.tarih}T00:00:00`).toLocaleDateString("tr-TR");
                      const msg = `Sayın ${r.musteri}, ${tarihLabel} saat ${r.saat} tarihli "${r.baslik}" randevunuzu hatırlatmak isteriz. ${isletmeAd} iyi günler diler.`;
                      const waUrl = whatsappLinkOlustur(r.telefon, msg);
                      if (!waUrl) return null;
                      return (
                        <a href={waUrl} target="_blank" rel="noreferrer" title="WhatsApp ile randevu hatırlat">
                          <Button type="button" size="sm" variant="outline" className="h-8 px-2 text-xs">
                            <MessageCircle className="h-3.5 w-3.5 text-emerald-600" />
                            Hatırlat
                          </Button>
                        </a>
                      );
                    })()}

                    {(r.durum === "BEKLIYOR" || r.durum === "ONAYLANDI") && (
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        className="h-8 px-2 text-xs"
                        disabled={isPending}
                        onClick={() => {
                          startTransition(async () => {
                            const res = await randevuyuIseCevir(r.id);
                            if (res && "hata" in res && res.hata) {
                              setHata(res.hata);
                              return;
                            }
                            if (res && "isId" in res && res.isId) {
                              router.push(`/isler?isId=${res.isId}`);
                            }
                          });
                        }}
                        title="Randevuyu iş kaydına dönüştür"
                      >
                        <ClipboardList className="h-3.5 w-3.5" />
                        İşe Çevir
                      </Button>
                    )}

                    {yonetimAcik && (silOnayId !== r.id ? (
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      className="text-red-600 hover:text-red-700 h-8 px-2"
                      onClick={() => setSilOnayId(r.id)}
                      title="Randevuyu Sil"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  ) : (
                    <div className="flex items-center gap-1">
                      <Button
                        type="button"
                        size="sm"
                        variant="destructive"
                        className="h-8 text-xs"
                        disabled={isPending}
                        onClick={() => {
                          startTransition(async () => {
                            const res = await randevuSil(r.id);
                            if (res?.hata) setHata(res.hata);
                            else setHata(null);
                            setSilOnayId(null);
                            router.refresh();
                          });
                        }}
                      >
                        Sil
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        variant="ghost"
                        className="h-8 text-xs"
                        onClick={() => setSilOnayId(null)}
                      >
                        İptal
                      </Button>
                    </div>
                  ))}
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
