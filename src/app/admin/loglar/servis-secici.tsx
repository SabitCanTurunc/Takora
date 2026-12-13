"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Check, ChevronDown, Search, X } from "lucide-react";

interface ServisOption {
  id: string;
  ad: string;
}

export function ServisSecici({
  servisler,
  initialIsletmeId = "",
  initialServisAdi = "",
}: {
  servisler: ServisOption[];
  initialIsletmeId?: string;
  initialServisAdi?: string;
}) {
  const router = useRouter();
  const seciliBaslangic = servisler.find((s) => s.id === initialIsletmeId);
  const [acik, setAcik] = useState(false);
  const [isletmeId, setIsletmeId] = useState(initialIsletmeId);
  const [arama, setArama] = useState(seciliBaslangic?.ad || initialServisAdi);
  const containerRef = useRef<HTMLDivElement>(null);

  function otomatikGetir(secilenId: string) {
    const form = containerRef.current?.closest("form");
    const eylem =
      form?.querySelector<HTMLSelectElement>('select[name="eylem"]')?.value || "";
    const qs = new URLSearchParams();
    qs.set("kapsam", secilenId ? "filtre" : "hepsi");
    if (secilenId) qs.set("isletmeId", secilenId);
    if (eylem) qs.set("eylem", eylem);
    qs.set("sayfa", "1");
    router.push(`/admin/loglar?${qs.toString()}`);
  }

  useEffect(() => {
    if (!acik) return;
    function handleOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setAcik(false);
      }
    }
    function handleEsc(e: KeyboardEvent) {
      if (e.key === "Escape") setAcik(false);
    }
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleEsc);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleEsc);
    };
  }, [acik]);

  const filtrelenmis = useMemo(() => {
    const q = arama.trim().toLowerCase();
    if (!q || (seciliBaslangic && arama === seciliBaslangic.ad && isletmeId)) {
      return servisler;
    }
    return servisler.filter((s) => s.ad.toLowerCase().includes(q));
  }, [arama, isletmeId, seciliBaslangic, servisler]);

  return (
    <div className="relative flex flex-col gap-1 min-w-[240px] flex-1" ref={containerRef}>
      <label className="text-xs font-medium text-zinc-500">
        Servis Seç veya Ara
      </label>

      <input type="hidden" name="isletmeId" value={isletmeId} />
      <input
        type="hidden"
        name="servisAdi"
        value={isletmeId ? "" : arama.trim()}
      />

      <div className="relative flex items-center">
        <Search className="h-3.5 w-3.5 text-zinc-400 absolute left-3 pointer-events-none" />
        <input
          type="text"
          value={arama}
          placeholder="Tüm servisler (yazarak ara veya seç)..."
          onFocus={() => setAcik(true)}
          onChange={(e) => {
            setArama(e.target.value);
            setIsletmeId("");
            setAcik(true);
          }}
          className="h-9 w-full rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 pl-8 pr-14 text-sm"
        />
        <div className="absolute right-1.5 flex items-center gap-0.5">
          {(arama || isletmeId) && (
            <button
              type="button"
              onClick={() => {
                setArama("");
                setIsletmeId("");
                setAcik(true);
              }}
              className="p-1 rounded text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200"
              title="Temizle"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
          <button
            type="button"
            onClick={() => setAcik((prev) => !prev)}
            className="p-1 rounded text-zinc-500 hover:text-zinc-900 dark:hover:text-white"
            title="Listeyi aç"
          >
            <ChevronDown className="h-4 w-4" />
          </button>
        </div>
      </div>

      {acik && (
        <div className="absolute top-full left-0 right-0 mt-1 max-h-60 overflow-y-auto rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 shadow-lg py-1 z-30">
          <button
            type="button"
            onClick={() => {
              setIsletmeId("");
              setArama("");
              setAcik(false);
              otomatikGetir("");
            }}
            className={`w-full px-3 py-2 text-left text-xs flex items-center justify-between transition-colors ${
              !isletmeId && !arama
                ? "bg-zinc-100 dark:bg-zinc-800/80 font-semibold"
                : "hover:bg-zinc-50 dark:hover:bg-zinc-900"
            }`}
          >
            <span>Tüm Servisler</span>
            {!isletmeId && !arama && (
              <Check className="h-3.5 w-3.5 text-emerald-600" />
            )}
          </button>

          {filtrelenmis.length === 0 ? (
            <div className="px-3 py-2 text-xs text-zinc-500">
              Eşleşen servis bulunamadı.
            </div>
          ) : (
            filtrelenmis.map((s) => {
              const secili = s.id === isletmeId;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => {
                    setIsletmeId(s.id);
                    setArama(s.ad);
                    setAcik(false);
                    otomatikGetir(s.id);
                  }}
                  className={`w-full px-3 py-2 text-left text-xs flex items-center justify-between transition-colors ${
                    secili
                      ? "bg-zinc-100 dark:bg-zinc-800/80 font-semibold text-zinc-900 dark:text-white"
                      : "text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-900"
                  }`}
                >
                  <span className="truncate">{s.ad}</span>
                  {secili && (
                    <Check className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                  )}
                </button>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}
