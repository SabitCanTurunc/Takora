"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { TelefonInput } from "@/components/ui/telefon-input";
import { aracEkle, ruhsatOcr } from "@/app/(app)/araclar/actions";
import { Plus, Camera, Loader2 } from "lucide-react";
import { useToast } from "@/components/ui/toast";

interface Props {
  trigger?: React.ReactNode;
  onSuccess?: () => void;
}

export function YeniAracDialog({ trigger, onSuccess }: Props) {
  const router = useRouter();
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [hata, setHata] = useState<string | null>(null);
  const [ocrPending, startOcrTransition] = useTransition();
  const [ocrHata, setOcrHata] = useState<string | null>(null);

  const [plaka, setPlaka] = useState("");
  const [marka, setMarka] = useState("");
  const [model, setModel] = useState("");
  const [yil, setYil] = useState("");
  const [km, setKm] = useState("");
  const [muayeneTarihi, setMuayeneTarihi] = useState("");
  const [musteri, setMusteri] = useState("");
  const [telefon, setTelefon] = useState("");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!plaka.trim() || !musteri.trim()) return;
    if (plaka.trim() === "-" || musteri.trim() === "-") {
      setHata("Lütfen '-' olarak işaretlenen plaka ve müşteri adı alanlarını doldurun.");
      return;
    }

    const fd = new FormData();
    fd.set("plaka", plaka.trim());
    fd.set("marka", marka.trim());
    fd.set("model", model.trim());
    fd.set("yil", yil.trim());
    fd.set("km", km.trim());
    fd.set("muayeneTarihi", muayeneTarihi.trim());
    fd.set("musteri", musteri.trim());
    fd.set("telefon", telefon.trim());

    startTransition(async () => {
      const sonuc = await aracEkle(fd);
      if (sonuc?.hata) {
        setHata(sonuc.hata);
        toast({ baslik: "Araç eklenemedi", aciklama: sonuc.hata, varyant: "hata" });
        return;
      }
      toast({
        baslik: "Araç eklendi",
        aciklama: `${plaka.trim()} — ${musteri.trim()}`,
        varyant: "basari",
      });
      setPlaka("");
      setMarka("");
      setModel("");
      setYil("");
      setKm("");
      setMuayeneTarihi("");
      setMusteri("");
      setTelefon("");
      setHata(null);
      setOpen(false);
      router.refresh();
      onSuccess?.();
    });
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger || (
          <Button size="sm">
            <Plus className="h-4 w-4" />
            Araç Ekle
          </Button>
        )}
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Yeni Araç Kaydı</DialogTitle>
          <DialogDescription>Müşteri aracını plaka ve temel bilgilerle kaydedin.</DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="flex flex-col gap-3.5 pt-2">
          <div className="flex flex-col gap-1.5">
            <div className="flex items-end gap-2">
              <div className="flex-1">
                <Input
                  label="Araç Plakası *"
                  placeholder="34 ABC 123"
                  value={plaka}
                  onChange={(e) => setPlaka(e.target.value.toLocaleUpperCase("tr-TR"))}
                  required
                />
              </div>
              <label
                title="Ruhsat veya araç fotoğrafından OCR ile tara"
                className="flex items-center gap-1.5 h-10 px-3 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800/60 cursor-pointer hover:bg-zinc-100 dark:hover:bg-zinc-800 text-xs font-medium text-zinc-700 dark:text-zinc-200 shrink-0 transition-colors"
              >
                <input
                  type="file"
                  accept="image/*"
                  capture="environment"
                  className="hidden"
                  disabled={ocrPending}
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    e.target.value = "";
                    if (!file) return;
                    const fd = new FormData();
                    fd.set("foto", file);
                    startOcrTransition(async () => {
                      setOcrHata(null);
                      try {
                        const sonuc = await ruhsatOcr(fd);
                        if (sonuc?.hata) {
                          setOcrHata(sonuc.hata);
                          return;
                        }
                        const v = sonuc?.veri;
                        if (v) {
                          setPlaka(v.plaka || "-");
                          setMarka(v.marka || "-");
                          setModel(v.model || "-");
                          if (v.yil && /^\d{4}$/.test(v.yil)) {
                            setYil(v.yil);
                          }
                          if (!musteri.trim()) {
                            setMusteri(v.musteriAd || "-");
                          }
                        }
                      } catch {
                        setOcrHata("Fotoğraf taranırken beklenmeyen bir hata oluştu.");
                      }
                    });
                  }}
                />
                {ocrPending ? (
                  <Loader2 className="h-4 w-4 animate-spin text-zinc-500" />
                ) : (
                  <Camera className="h-4 w-4 text-zinc-600 dark:text-zinc-300" />
                )}
                <span>{ocrPending ? "Taranıyor..." : "OCR Tara"}</span>
              </label>
            </div>
            <p className="text-[11px] text-zinc-500">
              Ruhsat veya araç fotoğrafı seçerek plaka, marka, model ve yılı otomatik doldurabilirsiniz.
            </p>
            {ocrHata && <p className="text-xs text-red-600">{ocrHata}</p>}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input
              label="Marka"
              placeholder="RENAULT"
              value={marka}
              onChange={(e) => setMarka(e.target.value.toLocaleUpperCase("tr-TR"))}
            />
            <Input
              label="Model"
              placeholder="MEGANE"
              value={model}
              onChange={(e) => setModel(e.target.value.toLocaleUpperCase("tr-TR"))}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <Input
              label="Model Yılı"
              type="number"
              placeholder="2020"
              value={yil}
              onChange={(e) => setYil(e.target.value)}
            />
            <Input
              label="Güncel Km"
              type="number"
              placeholder="78500"
              value={km}
              onChange={(e) => setKm(e.target.value)}
            />
            <Input
              label="Muayene Tarihi"
              type="date"
              value={muayeneTarihi}
              onChange={(e) => setMuayeneTarihi(e.target.value)}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input
              label="Müşteri Adı Soyadı *"
              placeholder="Ahmet Yılmaz"
              value={musteri}
              onChange={(e) => setMusteri(e.target.value)}
              required
            />
            <TelefonInput
              label="Müşteri Telefonu"
              value={telefon}
              onValueChange={setTelefon}
            />
          </div>

          {hata && (
            <p className="text-sm text-red-600 bg-red-50 rounded-lg px-3 py-2">
              {hata}
            </p>
          )}

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Vazgeç
            </Button>
            <Button type="submit" loading={isPending}>
              Aracı Kaydet
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}