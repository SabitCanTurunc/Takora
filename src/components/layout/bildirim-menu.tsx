"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Bell, CheckCheck, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { BILDIRIM_YENILE_EVENT } from "@/lib/bildirim-istemci";

type Bildirim = {
  id: string;
  tip: string;
  baslik: string;
  mesaj: string;
  link: string | null;
  okundu: boolean;
  createdAt: string;
};

export function BildirimMenu() {
  const router = useRouter();
  const kapsayici = useRef<HTMLDivElement>(null);
  const [acik, setAcik] = useState(false);
  const [bildirimler, setBildirimler] = useState<Bildirim[]>([]);
  const [okunmamis, setOkunmamis] = useState(0);
  const [yukleniyor, setYukleniyor] = useState(true);
  const [islemde, setIslemde] = useState<string | null>(null);

  const yukle = useCallback(async () => {
    try {
      const cevap = await fetch("/api/bildirimler", { cache: "no-store" });
      if (!cevap.ok) return;
      const veri = (await cevap.json()) as {
        bildirimler: Bildirim[];
        okunmamis: number;
      };
      setBildirimler(veri.bildirimler);
      setOkunmamis(veri.okunmamis);
    } catch {
      // Sessizce yoksay; bildirimler kritik değil.
    } finally {
      setYukleniyor(false);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    yukle();
    const zamanlayici = window.setInterval(yukle, 60000);
    return () => window.clearInterval(zamanlayici);
  }, [yukle]);

  useEffect(() => {
    function yenile() {
      void yukle();
    }
    window.addEventListener(BILDIRIM_YENILE_EVENT, yenile);
    return () => window.removeEventListener(BILDIRIM_YENILE_EVENT, yenile);
  }, [yukle]);

  useEffect(() => {
    if (!acik) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    yukle();

    function disariTikla(event: MouseEvent) {
      if (
        kapsayici.current &&
        !kapsayici.current.contains(event.target as Node)
      ) {
        setAcik(false);
      }
    }
    document.addEventListener("mousedown", disariTikla);
    return () => document.removeEventListener("mousedown", disariTikla);
  }, [acik, yukle]);

  async function okuVeGit(bildirim: Bildirim) {
    setIslemde(bildirim.id);
    try {
      await fetch("/api/bildirimler/oku", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: bildirim.id }),
      });
      setBildirimler((mevcut) =>
        mevcut.map((b) => (b.id === bildirim.id ? { ...b, okundu: true } : b))
      );
      setOkunmamis((sayi) => Math.max(0, sayi - (bildirim.okundu ? 0 : 1)));
      if (bildirim.link) {
        setAcik(false);
        router.push(bildirim.link);
      }
    } finally {
      setIslemde(null);
    }
  }

  async function tumunuOku() {
    setIslemde("hepsi");
    try {
      const cevap = await fetch("/api/bildirimler/oku", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({}),
      });
      if (cevap.ok) {
        setBildirimler((mevcut) => mevcut.map((b) => ({ ...b, okundu: true })));
        setOkunmamis(0);
      }
    } finally {
      setIslemde(null);
    }
  }

  return (
    <div ref={kapsayici} className="relative">
      <button
        type="button"
        onClick={() => setAcik((deger) => !deger)}
        className="relative flex h-9 w-9 items-center justify-center rounded-lg text-zinc-600 transition-colors hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-white"
        title="Bildirimler"
        aria-label={`Bildirimler${okunmamis > 0 ? `, ${okunmamis} okunmamış` : ""}`}
        aria-expanded={acik}
      >
        <Bell className="h-4 w-4" />
        {okunmamis > 0 && (
          <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-600 px-1 text-[10px] font-bold text-white">
            {okunmamis > 9 ? "9+" : okunmamis}
          </span>
        )}
      </button>

      {acik && (
        <div className="absolute right-0 top-11 z-50 w-80 overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-xl dark:border-zinc-800 dark:bg-zinc-950">
          <div className="flex items-center justify-between border-b border-zinc-100 px-3.5 py-2.5 dark:border-zinc-800">
            <div>
              <p className="text-sm font-semibold">Bildirimler</p>
              <p className="text-[11px] text-zinc-500">
                {okunmamis > 0
                  ? `${okunmamis} okunmamış bildirim`
                  : "Tümü okundu"}
              </p>
            </div>
            {okunmamis > 0 && (
              <button
                type="button"
                onClick={tumunuOku}
                disabled={islemde === "hepsi"}
                className="flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium text-zinc-600 transition-colors hover:bg-zinc-100 disabled:opacity-50 dark:text-zinc-300 dark:hover:bg-zinc-800"
              >
                <CheckCheck className="h-3.5 w-3.5" />
                Tümünü oku
              </button>
            )}
          </div>

          <div className="max-h-80 overflow-y-auto">
            {yukleniyor && bildirimler.length === 0 ? (
              <div className="flex items-center justify-center gap-2 py-10 text-xs text-zinc-500">
                <Loader2 className="h-4 w-4 animate-spin" />
                Yükleniyor...
              </div>
            ) : bildirimler.length === 0 ? (
              <div className="px-4 py-10 text-center">
                <Bell className="mx-auto mb-2 h-6 w-6 text-zinc-300 dark:text-zinc-600" />
                <p className="text-xs text-zinc-500">Henüz bildirim yok.</p>
              </div>
            ) : (
              <ul className="divide-y divide-zinc-100 dark:divide-zinc-800">
                {bildirimler.map((b) => (
                  <li key={b.id}>
                    <button
                      type="button"
                      onClick={() => okuVeGit(b)}
                      disabled={islemde === b.id}
                      className={cn(
                        "flex w-full items-start gap-2.5 px-3.5 py-3 text-left transition-colors hover:bg-zinc-50 disabled:opacity-60 dark:hover:bg-zinc-900",
                        !b.okundu && "bg-blue-50/50 dark:bg-blue-950/20"
                      )}
                    >
                      <span
                        className={cn(
                          "mt-1.5 h-2 w-2 shrink-0 rounded-full",
                          b.tip === "BASARI" && "bg-green-500",
                          b.tip === "HATA" && "bg-red-500",
                          b.tip === "UYARI" && "bg-amber-500",
                          !["BASARI", "HATA", "UYARI"].includes(b.tip) &&
                            "bg-blue-500",
                          b.okundu && "opacity-30"
                        )}
                      />
                      <span className="min-w-0 flex-1">
                        <span className="flex items-baseline justify-between gap-2">
                          <span
                            className={cn(
                              "truncate text-xs",
                              b.okundu
                                ? "font-medium text-zinc-600 dark:text-zinc-400"
                                : "font-semibold text-zinc-900 dark:text-white"
                            )}
                          >
                            {b.baslik}
                          </span>
                          <span className="shrink-0 text-[10px] text-zinc-400">
                            {new Date(b.createdAt).toLocaleDateString("tr-TR", {
                              day: "2-digit",
                              month: "2-digit",
                            })}
                          </span>
                        </span>
                        <span className="mt-0.5 block text-[11px] leading-snug text-zinc-500 line-clamp-2">
                          {b.mesaj}
                        </span>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
