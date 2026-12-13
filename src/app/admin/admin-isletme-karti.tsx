"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Check, ChevronDown, Clock, Crown, ExternalLink } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { isletmePlanGuncelle } from "./actions";

export type PaketSecenegi = "FREE" | "DEMO" | "AYLIK" | "YILLIK";

export interface AdminIsletmeItem {
  id: string;
  ad: string;
  aktifPremium: boolean;
  mevcutPaket: PaketSecenegi;
  etiket: string;
  kalanGun: number | null;
  planBitisStr: string | null;
  sahipBilgi: string;
  uyeSayisi: number;
  isSayisi: number;
  kayitTarihiStr: string;
}

const PAKET_SECENEKLERI: { kod: PaketSecenegi; ad: string }[] = [
  { kod: "FREE", ad: "Free" },
  { kod: "DEMO", ad: "14 Günlük Demo" },
  { kod: "AYLIK", ad: "Aylık Premium" },
  { kod: "YILLIK", ad: "Yıllık Premium" },
];

export function AdminIsletmeKarti({ isletme }: { isletme: AdminIsletmeItem }) {
  const router = useRouter();
  const [menuAcik, setMenuAcik] = useState(false);
  const [isPending, startTransition] = useTransition();
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!menuAcik) return;
    function handleOutside(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuAcik(false);
      }
    }
    function handleEsc(e: KeyboardEvent) {
      if (e.key === "Escape") setMenuAcik(false);
    }
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleEsc);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleEsc);
    };
  }, [menuAcik]);

  function handlePlan(paket: PaketSecenegi) {
    if (paket === isletme.mevcutPaket) {
      setMenuAcik(false);
      return;
    }
    const fd = new FormData();
    fd.set("isletmeId", isletme.id);
    fd.set("paket", paket);
    startTransition(async () => {
      await isletmePlanGuncelle(fd);
      setMenuAcik(false);
      router.refresh();
    });
  }

  return (
    <Card className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
      <div className="flex flex-col gap-1">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="font-semibold text-zinc-900 dark:text-white">
            {isletme.ad}
          </h2>
          <Badge variant={isletme.aktifPremium ? "success" : "outline"}>
            {isletme.etiket}
          </Badge>
          {isletme.aktifPremium && isletme.kalanGun !== null && isletme.planBitisStr && (
            <span className="text-xs text-zinc-500">
              ({isletme.kalanGun} gün kaldı · Bitiş: {isletme.planBitisStr})
            </span>
          )}
        </div>
        <div className="text-xs text-zinc-500 flex flex-wrap gap-3">
          <span>Sahip: {isletme.sahipBilgi}</span>
          <span>Üye: {isletme.uyeSayisi}</span>
          <span>İş: {isletme.isSayisi}</span>
          <span>Kayıt: {isletme.kayitTarihiStr}</span>
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        <div className="relative" ref={menuRef}>
          <Button
            type="button"
            size="sm"
            variant="outline"
            disabled={isPending}
            className="h-8 w-40 justify-between text-xs gap-1.5"
            onClick={() => setMenuAcik((prev) => !prev)}
          >
            <span className="flex items-center gap-1.5 min-w-0">
              {isletme.mevcutPaket === "DEMO" ? (
                <Clock className="h-3.5 w-3.5 shrink-0 text-amber-500" />
              ) : isletme.aktifPremium ? (
                <Crown className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
              ) : (
                <span className="h-2 w-2 shrink-0 rounded-full bg-zinc-400" />
              )}
              <span className="truncate">
                {isPending ? "Güncelleniyor..." : isletme.etiket}
              </span>
            </span>
            <ChevronDown className="h-3.5 w-3.5 shrink-0 opacity-70" />
          </Button>

          {menuAcik && (
            <div className="absolute right-0 mt-1.5 w-48 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 shadow-lg py-1 z-30">
              {PAKET_SECENEKLERI.map((secenek) => {
                const secili = secenek.kod === isletme.mevcutPaket;
                return (
                  <button
                    key={secenek.kod}
                    type="button"
                    disabled={isPending}
                    onClick={() => handlePlan(secenek.kod)}
                    className={`w-full px-3 py-2 text-left text-xs flex items-center justify-between transition-colors ${
                      secili
                        ? "bg-zinc-100 dark:bg-zinc-800/80 font-semibold text-zinc-900 dark:text-white"
                        : "text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-900"
                    }`}
                  >
                    <span>{secenek.ad}</span>
                    {secili && <Check className="h-3.5 w-3.5 text-emerald-600" />}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <form method="POST" action="/api/admin/destek" target="_blank">
          <input type="hidden" name="isletmeId" value={isletme.id} />
          <Button type="submit" size="sm" className="h-8 text-xs gap-1.5">
            Atölyeye Gir
            <ExternalLink className="h-3.5 w-3.5" />
          </Button>
        </form>
      </div>
    </Card>
  );
}
