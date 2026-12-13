"use client";

import {
  createContext,
  useCallback,
  useContext,
  useState,
  type ReactNode,
} from "react";
import { AlertCircle, CheckCircle2, Info, TriangleAlert, X } from "lucide-react";
import { cn } from "@/lib/utils";

export type ToastVaryant = "basari" | "hata" | "uyari" | "bilgi";

export type ToastGirdi = {
  baslik: string;
  aciklama?: string;
  varyant?: ToastVaryant;
};

type ToastKaydi = ToastGirdi & { id: number; varyant: ToastVaryant };

type ToastContextTipi = {
  toast: (girdi: ToastGirdi) => void;
};

const ToastContext = createContext<ToastContextTipi | null>(null);

let sayac = 0;

const ikonlar = {
  basari: CheckCircle2,
  hata: AlertCircle,
  uyari: TriangleAlert,
  bilgi: Info,
} as const;

const renkler: Record<ToastVaryant, string> = {
  basari:
    "border-green-200 bg-green-50 text-green-900 dark:border-green-900/60 dark:bg-green-950/40 dark:text-green-100",
  hata: "border-red-200 bg-red-50 text-red-900 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-100",
  uyari:
    "border-amber-200 bg-amber-50 text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-100",
  bilgi:
    "border-zinc-200 bg-white text-zinc-900 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100",
};

const ikonRenkleri: Record<ToastVaryant, string> = {
  basari: "text-green-600 dark:text-green-400",
  hata: "text-red-600 dark:text-red-400",
  uyari: "text-amber-600 dark:text-amber-400",
  bilgi: "text-zinc-500 dark:text-zinc-400",
};

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toastlar, setToastlar] = useState<ToastKaydi[]>([]);

  const kapat = useCallback((id: number) => {
    setToastlar((mevcut) => mevcut.filter((t) => t.id !== id));
  }, []);

  const toast = useCallback(
    (girdi: ToastGirdi) => {
      const id = ++sayac;
      setToastlar((mevcut) => [
        ...mevcut,
        { ...girdi, id, varyant: girdi.varyant || "bilgi" },
      ]);
      setTimeout(() => kapat(id), 4500);
    },
    [kapat]
  );

  return (
    <ToastContext.Provider value={{ toast }}>
      {children}
      <div
        aria-live="polite"
        className="pointer-events-none fixed inset-x-0 bottom-4 z-[100] flex flex-col items-center gap-2 px-4 sm:items-end sm:right-4 sm:left-auto"
      >
        {toastlar.map((t) => {
          const Ikon = ikonlar[t.varyant];
          return (
            <div
              key={t.id}
              role="status"
              className={cn(
                "pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-xl border p-3.5 shadow-lg shadow-black/5 backdrop-blur",
                renkler[t.varyant]
              )}
            >
              <Ikon className={cn("mt-0.5 h-5 w-5 shrink-0", ikonRenkleri[t.varyant])} />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold leading-tight">{t.baslik}</p>
                {t.aciklama && (
                  <p className="mt-1 text-xs opacity-80">{t.aciklama}</p>
                )}
              </div>
              <button
                type="button"
                onClick={() => kapat(t.id)}
                className="shrink-0 rounded p-0.5 opacity-60 transition-opacity hover:opacity-100"
                aria-label="Bildirimi kapat"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error("useToast, ToastProvider içerisinde kullanılmalıdır.");
  }
  return context;
}
