"use client";

import { useState, useMemo, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Wallet, User, Phone, ClipboardList, Pencil, Trash2, Download, Lock } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { odemeSil } from "@/app/(app)/isler/actions";
import { useToast } from "@/components/ui/toast";
import { bildirimleriYenile } from "@/lib/bildirim-istemci";
import { borcOdemeEkle, borcOdemeGuncelle } from "./actions";

type Musteri = {
  id: string;
  ad: string;
  telefon: string | null;
};

type Is = {
  id: string;
  musteriId: string | null;
  baslik: string;
  gercekTutar: number | null;
  tahminiTutar: number | null;
};

type Odeme = {
  id: string;
  musteriId: string;
  isId: string | null;
  tutar: number;
  tarih: string;
  tarihIso: string;
  notlar: string | null;
};

type Borc = {
  musteriId: string;
  toplam: number;
  odenen: number;
  kalan: number;
};

interface Props {
  borclar: Borc[];
  musteriler: Musteri[];
  isler: Is[];
  odemeler: Odeme[];
  isPremium?: boolean;
}

export default function BorcDefteriView({
  borclar,
  musteriler,
  isler,
  odemeler,
  isPremium = false,
}: Props) {
  const router = useRouter();
  const { toast } = useToast();
  const [seciliMusteriId, setSeciliMusteriId] = useState<string | null>(null);
  const [arama, setArama] = useState("");
  const [yeniTutar, setYeniTutar] = useState("");
  const [yeniIsId, setYeniIsId] = useState("");
  const [yeniTarih, setYeniTarih] = useState(() => new Date().toISOString().split("T")[0]);
  const [yeniNotlar, setYeniNotlar] = useState("");
  const [duzenleOdemeId, setDuzenleOdemeId] = useState<string | null>(null);
  const [hata, setHata] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const filtrelenmisBorclar = useMemo(() => {
    const term = arama.trim().toLowerCase();
    if (!term) return borclar;
    return borclar.filter((b) => {
      const m = musteriler.find((x) => x.id === b.musteriId);
      return (
        (m?.ad || "").toLowerCase().includes(term) ||
        (m?.telefon || "").toLowerCase().includes(term)
      );
    });
  }, [borclar, musteriler, arama]);

  const seciliBorc = borclar.find((b) => b.musteriId === seciliMusteriId) || null;
  const seciliMusteri = seciliMusteriId
    ? musteriler.find((m) => m.id === seciliMusteriId)
    : null;
  const musteriIsler = seciliMusteriId
    ? isler.filter((i) => i.musteriId === seciliMusteriId)
    : [];
  const musteriOdemeler = seciliMusteriId
    ? odemeler.filter((o) => o.musteriId === seciliMusteriId)
    : [];

  function csvIndir() {
    const satirlar = [
      ["Müşteri", "Telefon", "Toplam (TL)", "Ödenen (TL)", "Kalan Borç (TL)"].join(";"),
      ...filtrelenmisBorclar.map((b) => {
        const m = musteriler.find((x) => x.id === b.musteriId);
        return [
          `"${(m?.ad || "Müşteri").replace(/"/g, '""')}"`,
          `"${(m?.telefon || "-").replace(/"/g, '""')}"`,
          b.toplam.toFixed(2),
          b.odenen.toFixed(2),
          b.kalan.toFixed(2),
        ].join(";");
      }),
    ];
    const blob = new Blob(["\uFEFF" + satirlar.join("\n")], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `borc-defteri-${new Date().toISOString().split("T")[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="max-w-5xl flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-zinc-900 dark:text-white">Borç Defteri</h1>
          <p className="text-sm text-zinc-500 mt-0.5">
            Borcu kalan müşteriler ({borclar.length})
          </p>
        </div>
        {isPremium ? (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={csvIndir}
            disabled={filtrelenmisBorclar.length === 0}
          >
            <Download className="h-4 w-4" />
            CSV Dışa Aktar
          </Button>
        ) : (
          <Link href="/planlar">
            <Button type="button" variant="outline" size="sm">
              <Lock className="h-3.5 w-3.5 text-amber-500" />
              CSV Dışa Aktar (Premium)
            </Button>
          </Link>
        )}
      </div>

      {borclar.length > 0 && (
        <input
          type="search"
          placeholder="Müşteri adı veya telefon ara..."
          value={arama}
          onChange={(e) => setArama(e.target.value)}
          className="h-10 rounded-lg border border-zinc-200 bg-white px-3 text-sm dark:border-zinc-700 dark:bg-zinc-900"
        />
      )}

      {filtrelenmisBorclar.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center border border-dashed border-zinc-200 dark:border-zinc-700 rounded-xl">
          <div className="p-4 bg-zinc-100 dark:bg-zinc-800 rounded-full mb-4">
            <Wallet className="h-8 w-8 text-zinc-400" />
          </div>
          <h3 className="text-base font-medium text-zinc-700 dark:text-zinc-300">
            {borclar.length === 0 ? "Borcu kalan müşteri yok" : "Eşleşen müşteri bulunamadı"}
          </h3>
          <p className="text-sm text-zinc-500 max-w-xs mt-1">
            {borclar.length === 0
              ? "Tüm müşterilerin borçları kapatılmış."
              : "Farklı bir arama terimi deneyin."}
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {filtrelenmisBorclar.map((b) => {
            const musteri = musteriler.find((m) => m.id === b.musteriId);
            return (
              <Card
                key={b.musteriId}
                className="p-4 flex items-center justify-between cursor-pointer hover:shadow-md transition-shadow"
                onClick={() => {
                  setSeciliMusteriId(b.musteriId);
                  setDuzenleOdemeId(null);
                  setHata(null);
                }}
              >
                <div className="flex items-center gap-3">
                  <User className="h-5 w-5 text-zinc-400" />
                  <div>
                    <p className="font-medium text-zinc-900 dark:text-white">
                      {musteri?.ad || "Müşteri"}
                    </p>
                    <p className="text-xs text-zinc-500 flex items-center gap-1">
                      <Phone className="h-3 w-3" />
                      {musteri?.telefon || "-"}
                    </p>
                  </div>
                </div>
                <p className="text-base font-bold text-red-600">
                  {b.kalan.toLocaleString("tr-TR")} ₺
                </p>
              </Card>
            );
          })}
        </div>
      )}

      {/* Detay Modal */}
      <Dialog
        open={Boolean(seciliBorc && seciliMusteri)}
        onOpenChange={(acik) => {
          if (!acik) {
            setSeciliMusteriId(null);
            setDuzenleOdemeId(null);
            setHata(null);
          }
        }}
      >
        {seciliBorc && seciliMusteri && (
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle className="text-xl">{seciliMusteri.ad}</DialogTitle>
              <DialogDescription className="text-sm text-zinc-500">
                {seciliMusteri.telefon || "Telefon belirtilmedi"}
              </DialogDescription>
            </DialogHeader>

            <div className="grid grid-cols-3 gap-2 text-center mb-2">
              <div className="p-2 bg-zinc-50 dark:bg-zinc-800/60 rounded-lg">
                <span className="text-[10px] text-zinc-500 block">Toplam</span>
                <span className="text-sm font-semibold">{seciliBorc.toplam.toLocaleString("tr-TR")} ₺</span>
              </div>
              <div className="p-2 bg-green-50 dark:bg-green-900/20 rounded-lg">
                <span className="text-[10px] text-zinc-500 block">Ödenen</span>
                <span className="text-sm font-semibold text-green-600">{seciliBorc.odenen.toLocaleString("tr-TR")} ₺</span>
              </div>
              <div className="p-2 bg-red-50 dark:bg-red-900/20 rounded-lg">
                <span className="text-[10px] text-zinc-500 block">Kalan</span>
                <span className="text-sm font-semibold text-red-600">{seciliBorc.kalan.toLocaleString("tr-TR")} ₺</span>
              </div>
            </div>

            {hata && (
              <p className="text-sm text-red-600 bg-red-50 rounded-lg px-3 py-2">{hata}</p>
            )}

            {/* Yeni Ödeme / Tahsilat Ekle */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!yeniTutar.trim()) return;
                const fd = new FormData();
                fd.set("tutar", yeniTutar.trim());
                fd.set("isId", yeniIsId);
                fd.set("tarih", yeniTarih);
                fd.set("notlar", yeniNotlar.trim());
                startTransition(async () => {
                  const res = await borcOdemeEkle(seciliMusteri.id, fd);
                  if (res?.hata) {
                    setHata(res.hata);
                    toast({ baslik: "Tahsilat kaydedilemedi", aciklama: res.hata, varyant: "hata" });
                    return;
                  }
                  const kalanYeni = seciliBorc.kalan - Number(yeniTutar);
                  toast({
                    baslik: "Tahsilat kaydedildi",
                    aciklama:
                      kalanYeni <= 0
                        ? "Müşterinin borcu kapandı, defterden kaldırıldı."
                        : `Kalan borç: ${kalanYeni.toLocaleString("tr-TR")} ₺`,
                    varyant: kalanYeni <= 0 ? "basari" : "bilgi",
                  });
                  bildirimleriYenile();
                  setHata(null);
                  setYeniTutar("");
                  setYeniNotlar("");
                  setYeniIsId("");
                  router.refresh();
                });
              }}
              className="flex flex-col gap-2 p-3 rounded-xl bg-zinc-50 dark:bg-zinc-800/40 border border-zinc-200 dark:border-zinc-800"
            >
              <span className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
                Ödeme / Tahsilat Ekle
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <Input
                  placeholder="Tutar (₺) *"
                  type="number"
                  value={yeniTutar}
                  onChange={(e) => setYeniTutar(e.target.value)}
                  className="text-xs h-9"
                  required
                />
                <Input
                  type="date"
                  value={yeniTarih}
                  onChange={(e) => setYeniTarih(e.target.value)}
                  className="text-xs h-9"
                />
                <select
                  value={yeniIsId}
                  onChange={(e) => setYeniIsId(e.target.value)}
                  className="h-9 rounded-lg border border-zinc-200 bg-white px-2 text-xs text-zinc-900 dark:border-zinc-700 dark:bg-zinc-900 dark:text-white"
                >
                  <option value="">Genel Tahsilat</option>
                  {musteriIsler.map((is) => (
                    <option key={is.id} value={is.id}>
                      {is.baslik}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex gap-2">
                <Input
                  placeholder="Not (opsiyonel)"
                  value={yeniNotlar}
                  onChange={(e) => setYeniNotlar(e.target.value)}
                  className="text-xs h-9"
                />
                <Button size="sm" type="submit" disabled={isPending}>
                  {isPending ? "..." : "Tahsil Et"}
                </Button>
              </div>
            </form>

            <div>
              <h3 className="text-sm font-semibold text-zinc-700 dark:text-zinc-300 mb-2 flex items-center gap-2">
                <ClipboardList className="h-4 w-4" /> İşler
              </h3>
              <ul className="flex flex-col gap-1">
                {musteriIsler.map((is) => (
                  <li key={is.id} className="text-sm flex items-center justify-between p-2 bg-zinc-50 dark:bg-zinc-800/40 rounded-lg">
                    <span>{is.baslik}</span>
                    <span className="text-xs text-zinc-400">
                      {(is.gercekTutar ?? is.tahminiTutar ?? 0).toLocaleString("tr-TR")} ₺
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            {musteriOdemeler.length > 0 && (
              <div>
                <h3 className="text-sm font-semibold text-zinc-700 dark:text-zinc-300 mb-2">
                  Ödeme Geçmişi ({musteriOdemeler.length})
                </h3>
                <ul className="flex flex-col gap-1.5">
                  {musteriOdemeler.map((o) => {
                    const bagliIs = o.isId
                      ? musteriIsler.find((i) => i.id === o.isId)
                      : null;
                    return (
                      <li key={o.id} className="text-xs p-2.5 bg-zinc-50 dark:bg-zinc-800/40 rounded-lg">
                        {duzenleOdemeId === o.id ? (
                          <form
                            onSubmit={(e) => {
                              e.preventDefault();
                              const fd = new FormData(e.currentTarget);
                              startTransition(async () => {
                                const res = await borcOdemeGuncelle(o.id, fd);
                                if (res?.hata) {
                                  setHata(res.hata);
                                  toast({ baslik: "Ödeme güncellenemedi", aciklama: res.hata, varyant: "hata" });
                                  return;
                                }
                                toast({ baslik: "Ödeme güncellendi", varyant: "basari" });
                                setHata(null);
                                setDuzenleOdemeId(null);
                                router.refresh();
                              });
                            }}
                            className="flex flex-col gap-2"
                          >
                            <div className="grid grid-cols-2 gap-2">
                              <Input
                                name="tutar"
                                type="number"
                                defaultValue={o.tutar}
                                className="text-xs h-8"
                                required
                              />
                              <Input
                                name="tarih"
                                type="date"
                                defaultValue={o.tarihIso}
                                className="text-xs h-8"
                              />
                            </div>
                            <div className="flex gap-2">
                              <Input
                                name="notlar"
                                placeholder="Not"
                                defaultValue={o.notlar || ""}
                                className="text-xs h-8"
                              />
                              <Button size="sm" type="submit" disabled={isPending} className="h-8">
                                Kaydet
                              </Button>
                              <Button
                                size="sm"
                                type="button"
                                variant="outline"
                                onClick={() => setDuzenleOdemeId(null)}
                                className="h-8"
                              >
                                İptal
                              </Button>
                            </div>
                          </form>
                        ) : (
                          <div className="flex items-center justify-between gap-2">
                            <div className="min-w-0">
                              <span className="font-medium">
                                {o.tutar.toLocaleString("tr-TR")} ₺
                              </span>
                              {bagliIs && (
                                <span className="text-zinc-500 ml-1.5">
                                  ({bagliIs.baslik})
                                </span>
                              )}
                              {o.notlar && (
                                <span className="text-zinc-500"> — {o.notlar}</span>
                              )}
                            </div>
                            <div className="flex items-center gap-2 shrink-0">
                              <span className="text-zinc-400">{o.tarih}</span>
                              <button
                                type="button"
                                onClick={() => setDuzenleOdemeId(o.id)}
                                className="text-zinc-500 hover:text-zinc-900 dark:hover:text-white"
                                title="Düzenle"
                              >
                                <Pencil className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                disabled={isPending}
                                onClick={() =>
                                  startTransition(async () => {
                                    const res = await odemeSil(o.id);
                                    if (res?.hata) {
                                      toast({ baslik: "Ödeme silinemedi", aciklama: res.hata, varyant: "hata" });
                                      return;
                                    }
                                    toast({ baslik: "Ödeme silindi", varyant: "bilgi" });
                                    router.refresh();
                                  })
                                }
                                className="text-red-500 hover:text-red-700"
                                title="Sil"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </div>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}
          </DialogContent>
        )}
      </Dialog>
    </div>
  );
}
