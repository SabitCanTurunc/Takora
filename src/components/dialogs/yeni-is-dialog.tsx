"use client";

import { useState, useTransition, useEffect, useRef, useCallback } from "react";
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
import { Textarea } from "@/components/ui/textarea";
import { isEkle, musteriAra, aracAra, plakaOcr, aktifRolGetir } from "@/app/(app)/isler/actions";
import { fiyatGormeYetkisi } from "@/lib/roller";
import { Plus, ArrowRight } from "lucide-react";
import { useToast } from "@/components/ui/toast";
import { bildirimleriYenile } from "@/lib/bildirim-istemci";

interface Props {
  trigger?: React.ReactNode;
  onSuccess?: () => void;
  rol?: string;
}

type AktifIsBilgi = {
  id: string;
  baslik: string;
  asama: string;
};

type AracSecenek = {
  id: string;
  plaka: string | null;
  marka: string | null;
  model: string | null;
};

export function YeniIsDialog({ trigger, onSuccess, rol }: Props) {
  const router = useRouter();
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [sunucuRol, setSunucuRol] = useState<string | null>(rol ?? null);
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    if (rol || !open) return;
    let active = true;
    aktifRolGetir()
      .then((r) => {
        if (active) setSunucuRol(r);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [rol, open]);

  const fiyatAcik = fiyatGormeYetkisi(rol ?? sunucuRol);
  const [isSearching, startSearch] = useTransition();
  const [ocrPending, startOcrTransition] = useTransition();
  const [hata, setHata] = useState<string | null>(null);

  const [baslik, setBaslik] = useState("");
  const [musteri, setMusteri] = useState("");
  const [telefon, setTelefon] = useState("");
  const [plaka, setPlaka] = useState("");
  const [marka, setMarka] = useState("");
  const [model, setModel] = useState("");
  const [tahminiTutar, setTahminiTutar] = useState("");
  const [km, setKm] = useState("");
  const [sonrakiBakimTarihi, setSonrakiBakimTarihi] = useState("");
  const [asama, setAsama] = useState("BEKLIYOR");
  const [aciklama, setAciklama] = useState("");

  const [araclar, setAraclar] = useState<AracSecenek[]>([]);
  const [seciliAracId, setSeciliAracId] = useState<string>("");
  const [aktifIsBilgi, setAktifIsBilgi] = useState<AktifIsBilgi | null>(null);
  const sonArananPlakaRef = useRef("");

  function temizle() {
    sonArananPlakaRef.current = "";
    setBaslik("");
    setMusteri("");
    setTelefon("");
    setPlaka("");
    setMarka("");
    setModel("");
    setTahminiTutar("");
    setKm("");
    setSonrakiBakimTarihi("");
    setAciklama("");
    setAsama("BEKLIYOR");
    setAraclar([]);
    setSeciliAracId("");
    setAktifIsBilgi(null);
    setHata(null);
  }

  function handleTelefonBlur() {
    if (!telefon.trim()) return;
    startSearch(async () => {
      const sonuc = await musteriAra(telefon.trim());
      if (sonuc.musteri) {
        setMusteri(sonuc.musteri.ad);
        setAraclar(sonuc.araclar);
        if (sonuc.araclar.length === 1) {
          setSeciliAracId(sonuc.araclar[0].id);
          setPlaka(sonuc.araclar[0].plaka || "");
          setMarka(sonuc.araclar[0].marka || "");
          setModel(sonuc.araclar[0].model || "");
        } else {
          setSeciliAracId("");
        }
      } else {
        setAraclar([]);
        setSeciliAracId("");
      }
    });
  }

  const plakadanAraVeDoldur = useCallback((plakaDegeri: string) => {
    const temiz = plakaDegeri.replace(/[^A-Z0-9]/gi, "").toUpperCase();
    if (temiz.length < 5 || sonArananPlakaRef.current === temiz) return;
    sonArananPlakaRef.current = temiz;
    startSearch(async () => {
      const sonuc = await aracAra(plakaDegeri.trim());
      if (sonuc.arac) {
        setPlaka(sonuc.arac.plaka || "");
        setMarka(sonuc.arac.marka || "");
        setModel(sonuc.arac.model || "");
        if (sonuc.musteri) {
          setMusteri(sonuc.musteri.ad);
          if (sonuc.musteri.telefon) setTelefon(sonuc.musteri.telefon);
        }
      }
      if (sonuc.aktifIs) {
        setAktifIsBilgi(sonuc.aktifIs);
      } else {
        setAktifIsBilgi(null);
      }
    });
  }, []);

  useEffect(() => {
    const temiz = plaka.replace(/[^A-Z0-9]/gi, "").toUpperCase();
    if (temiz.length < 5 || sonArananPlakaRef.current === temiz) return;
    const timer = setTimeout(() => {
      plakadanAraVeDoldur(plaka);
    }, 400);
    return () => clearTimeout(timer);
  }, [plaka, plakadanAraVeDoldur]);

  function handlePlakaBlur() {
    if (!plaka.trim()) return;
    plakadanAraVeDoldur(plaka);
  }

  function handleAracSecimi(id: string) {
    setSeciliAracId(id);
    if (!id) {
      setPlaka("");
      setMarka("");
      setModel("");
      return;
    }
    const arac = araclar.find((a) => a.id === id);
    if (arac) {
      setPlaka(arac.plaka || "");
      setMarka(arac.marka || "");
      setModel(arac.model || "");
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!baslik.trim() || !musteri.trim() || !plaka.trim()) return;
    if (musteri.trim() === "-" || plaka.trim() === "-") {
      setHata("Lütfen '-' olarak işaretlenen müşteri adı ve plaka alanlarını doldurun.");
      return;
    }

    const fd = new FormData();
    fd.set("baslik", baslik.trim());
    fd.set("musteri", musteri.trim());
    fd.set("telefon", telefon.trim());
    // Seçili araç varsa onun plakası/markası kullanılır
    const seciliArac = araclar.find((a) => a.id === seciliAracId);
    fd.set("plaka", (seciliArac?.plaka || plaka).trim());
    fd.set("marka", (seciliArac?.marka || marka).trim());
    fd.set("model", (seciliArac?.model || model).trim());
    fd.set("tahminiTutar", tahminiTutar.trim());
    fd.set("km", km.trim());
    fd.set("sonrakiBakimTarihi", sonrakiBakimTarihi.trim());
    fd.set("asama", asama);
    fd.set("aciklama", aciklama.trim());

    startTransition(async () => {
      const sonuc = await isEkle(fd);
      if (sonuc?.hata) {
        setHata(sonuc.hata);
        toast({ baslik: "İş kaydı açılamadı", aciklama: sonuc.hata, varyant: "hata" });
        return;
      }
      toast({
        baslik: "İş kaydı açıldı",
        aciklama: `${baslik.trim()} — ${musteri.trim()}`,
        varyant: "basari",
      });
      bildirimleriYenile();
      temizle();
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
            Yeni İş
          </Button>
        )}
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Yeni İş Kaydı Oluştur</DialogTitle>
          <DialogDescription>
            Servise gelen araç için yeni iş emri. Telefon veya plaka girerek mevcut müşteri/araç otomatik doldurulur.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="flex flex-col gap-3.5 pt-2">
          <Input
            label="Yapılacak İş / Şikayet *"
            placeholder="Örn: 10.000 Bakımı, Yağ & Filtre Değişimi"
            value={baslik}
            onChange={(e) => setBaslik(e.target.value)}
            required
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <TelefonInput
              label="Müşteri Telefonu"
              value={telefon}
              onValueChange={setTelefon}
              onBlur={handleTelefonBlur}
            />
            <Input
              label="Müşteri Adı Soyadı *"
              placeholder="Ahmet Yılmaz"
              value={musteri}
              onChange={(e) => setMusteri(e.target.value)}
              required
            />
          </div>

          {isSearching && (
            <p className="text-xs text-zinc-400">Müşteri/araç bilgileri aranıyor...</p>
          )}

          {araclar.length > 0 && (
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
                Müşterinin Aracı
              </label>
              <select
                className="flex h-10 w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 focus:outline-hidden focus:ring-2 focus:ring-zinc-900 dark:border-zinc-700 dark:bg-zinc-900 dark:text-white"
                value={seciliAracId}
                onChange={(e) => handleAracSecimi(e.target.value)}
              >
                <option value="">+ Yeni / farklı araç gir</option>
                {araclar.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.plaka || "Plaka yok"} {[a.marka, a.model].filter(Boolean).length > 0 ? `— ${[a.marka, a.model].filter(Boolean).join(" ")}` : ""}
                  </option>
                ))}
              </select>
            </div>
          )}

          {(araclar.length === 0 || seciliAracId === "") && (
            <div className="flex flex-col gap-2">
              <div className="flex items-end gap-2">
                <div className="flex-1">
                  <Input
                    label="Araç Plakası *"
                    placeholder="34 ABC 123"
                    value={plaka}
                    onChange={(e) => {
                      setPlaka(e.target.value);
                      setAktifIsBilgi(null);
                    }}
                    onBlur={handlePlakaBlur}
                    required
                  />
                </div>
                <label
                  title="Araç veya ruhsat fotoğrafından bilgileri doldur"
                  className="flex items-center justify-center h-10 px-3 rounded-lg border border-zinc-200 dark:border-zinc-700 cursor-pointer hover:bg-zinc-50 dark:hover:bg-zinc-800/50"
                >
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      e.target.value = "";
                      if (!file) return;
                      const fd = new FormData();
                      fd.set("foto", file);
                      startOcrTransition(async () => {
                        setHata(null);
                        try {
                          const sonuc = await plakaOcr(fd);
                          if ("hata" in sonuc && sonuc.hata) {
                            setHata(sonuc.hata);
                            return;
                          }
                          const ocrPlaka = "plaka" in sonuc && sonuc.plaka ? sonuc.plaka : "-";
                          const ocrMarka = "marka" in sonuc && sonuc.marka ? sonuc.marka : "-";
                          const ocrModel = "model" in sonuc && sonuc.model ? sonuc.model : "-";
                          const ocrMusteri =
                            "musteriAd" in sonuc && sonuc.musteriAd ? sonuc.musteriAd : "-";

                          if (ocrPlaka !== "-") {
                            sonArananPlakaRef.current = ocrPlaka
                              .replace(/[^A-Z0-9]/gi, "")
                              .toUpperCase();
                            const dbSonuc = await aracAra(ocrPlaka);
                            if (dbSonuc.arac) {
                              setPlaka(dbSonuc.arac.plaka || ocrPlaka);
                              setMarka(dbSonuc.arac.marka || ocrMarka);
                              setModel(dbSonuc.arac.model || ocrModel);
                              if (dbSonuc.musteri) {
                                setMusteri(dbSonuc.musteri.ad);
                                if (dbSonuc.musteri.telefon) {
                                  setTelefon(dbSonuc.musteri.telefon);
                                }
                              } else if (!musteri.trim()) {
                                setMusteri(ocrMusteri);
                              }
                              if (dbSonuc.aktifIs) {
                                setAktifIsBilgi(dbSonuc.aktifIs);
                              } else {
                                setAktifIsBilgi(null);
                              }
                              return;
                            }
                          }

                          setPlaka(ocrPlaka);
                          setMarka(ocrMarka);
                          setModel(ocrModel);
                          if (!musteri.trim()) {
                            setMusteri(ocrMusteri);
                          }
                        } catch {
                          setHata("Fotoğraftan bilgiler okunurken beklenmeyen bir hata oluştu.");
                        }
                      });
                    }}
                  />
                  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-zinc-500">
                    <path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z" />
                    <circle cx="12" cy="13" r="3" />
                  </svg>
                </label>
              </div>
              {ocrPending && (
                <p className="text-xs text-zinc-400">Fotoğraftan bilgiler okunuyor...</p>
              )}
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
            </div>
          )}

          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
              Başlangıç Aşaması
            </label>
            <select
              className="flex h-10 w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 focus:outline-hidden focus:ring-2 focus:ring-zinc-900 dark:border-zinc-700 dark:bg-zinc-900 dark:text-white"
              value={asama}
              onChange={(e) => setAsama(e.target.value)}
            >
              <option value="BEKLIYOR">Sırada / Bekliyor</option>
              <option value="DEVAM_EDIYOR">İşlem Başladı (Devam Ediyor)</option>
              <option value="TAMAMLANDI">İşlem Bitti (Hazır)</option>
            </select>
          </div>

          <div className={`grid grid-cols-1 ${fiyatAcik ? "sm:grid-cols-2" : ""} gap-3`}>
            <Input
              label="Araç Kilometresi"
              type="number"
              placeholder="Örn: 78500"
              value={km}
              onChange={(e) => setKm(e.target.value)}
            />
            {fiyatAcik && (
              <Input
                label="Tahmini Tutar (₺)"
                type="number"
                placeholder="Örn: 2500"
                value={tahminiTutar}
                onChange={(e) => setTahminiTutar(e.target.value)}
              />
            )}
          </div>

          <div className="flex items-end gap-2">
            <div className="flex-1">
              <Input
                label="Sonraki Bakım Hatırlatma"
                type="date"
                value={sonrakiBakimTarihi}
                onChange={(e) => setSonrakiBakimTarihi(e.target.value)}
              />
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="h-10 shrink-0"
              onClick={() => {
                const dt = new Date();
                dt.setFullYear(dt.getFullYear() + 1);
                setSonrakiBakimTarihi(dt.toISOString().split("T")[0]);
              }}
            >
              +1 Yıl
            </Button>
          </div>

          <Textarea
            label="Usta Notları / Detaylar"
            placeholder="Kullanılacak parçalar, özel istekler..."
            value={aciklama}
            onChange={(e) => setAciklama(e.target.value)}
          />

          {aktifIsBilgi && (
            <div className="flex flex-col gap-2 text-sm text-amber-800 bg-amber-50 border border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800 rounded-lg px-3 py-2.5">
              <p>
                Bu araç için henüz teslim edilmemiş aktif bir iş kaydı bulunuyor:{" "}
                <strong>&quot;{aktifIsBilgi.baslik}&quot;</strong> ({aktifIsBilgi.asama}). Yeni iş açmadan önce mevcut işi teslim edin veya iptal edin.
              </p>
              <div>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    const hedefId = aktifIsBilgi.id;
                    setOpen(false);
                    router.push(`/isler?isId=${hedefId}`);
                  }}
                >
                  İşe Git
                  <ArrowRight className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>
          )}

          {hata && (
            <p className="text-sm text-red-600 bg-red-50 rounded-lg px-3 py-2">
              {hata}
            </p>
          )}

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Vazgeç
            </Button>
            <Button type="submit" loading={isPending} disabled={Boolean(aktifIsBilgi)}>
              İş Kaydını Aç
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}