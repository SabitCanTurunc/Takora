"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { googleIleGirisYap } from "@/app/(auth)/google-action";

export function GoogleGirisButonu({ etiket = "Google ile Devam Et" }: { etiket?: string }) {
  const [isPending, startTransition] = useTransition();
  const [hata, setHata] = useState<string | null>(null);

  function handleClick() {
    setHata(null);
    startTransition(async () => {
      const sonuc = await googleIleGirisYap();
      if (sonuc?.hata) {
        setHata(sonuc.hata);
      }
    });
  }

  return (
    <div className="flex flex-col gap-2">
      <Button
        type="button"
        variant="outline"
        loading={isPending}
        onClick={handleClick}
        className="w-full h-11 rounded-xl gap-2.5 font-medium border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 hover:bg-zinc-50 dark:hover:bg-zinc-800/80 shadow-2xs"
      >
        {!isPending && (
          <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
            <path
              d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              fill="#4285F4"
            />
            <path
              d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              fill="#34A853"
            />
            <path
              d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
              fill="#FBBC05"
            />
            <path
              d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
              fill="#EA4335"
            />
          </svg>
        )}
        {etiket}
      </Button>
      {hata && (
        <p className="text-xs text-amber-700 bg-amber-50 dark:bg-amber-950/30 dark:text-amber-300 rounded-lg px-3 py-2">
          {hata}
        </p>
      )}
    </div>
  );
}
