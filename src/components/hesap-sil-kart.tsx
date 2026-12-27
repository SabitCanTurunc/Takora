"use client";

import { useState, useTransition } from "react";
import { AlertTriangle } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { hesabimiSil } from "@/app/actions/hesap";

export function HesapSilKart({ sifreVarMi = true }: { sifreVarMi?: boolean }) {
  const [acik, setAcik] = useState(false);
  const [password, setPassword] = useState("");
  const [onay, setOnay] = useState("");
  const [hata, setHata] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setHata(null);
    const fd = new FormData();
    fd.set("password", password);
    fd.set("onay", onay);

    startTransition(async () => {
      const sonuc = await hesabimiSil(fd);
      if (sonuc?.hata) {
        setHata(sonuc.hata);
      }
    });
  }

  if (!acik) {
    return (
      <div className="pt-2">
        <button
          type="button"
          onClick={() => setAcik(true)}
          className="text-xs text-zinc-400 hover:text-red-600 dark:hover:text-red-400 underline-offset-4 hover:underline transition-colors"
        >
          Hesabı kapat / sil
        </button>
      </div>
    );
  }

  return (
    <Card className="p-4 border-red-200 dark:border-red-900/50 mt-2">
      <div className="flex flex-col gap-1">
        <h3 className="text-sm font-semibold text-red-600 dark:text-red-400 flex items-center gap-1.5">
          <AlertTriangle className="h-4 w-4" />
          Hesabı Sil
        </h3>
        <p className="text-xs text-zinc-500">
          Hesabınız kapatılır; bilgileriniz 30 gün boyunca korunur, ardından veritabanından kalıcı olarak silinir.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="mt-3 pt-3 border-t border-red-200 dark:border-red-900/40 flex flex-col gap-3"
      >
        <div className={`grid grid-cols-1 ${sifreVarMi ? "sm:grid-cols-2" : ""} gap-3`}>
          {sifreVarMi && (
            <Input
              label="Mevcut Şifreniz"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Şifrenizi girin"
              required
            />
          )}
          <Input
            label="Onay için SIL yazın"
            type="text"
            value={onay}
            onChange={(e) => setOnay(e.target.value)}
            placeholder="SIL"
            required
          />
        </div>

        {hata && (
          <p className="text-xs text-red-600 bg-red-50 dark:bg-red-950/30 rounded-lg px-3 py-2">
            {hata}
          </p>
        )}

        <div className="flex items-center justify-end gap-2">
          <Button
            type="button"
            size="sm"
            variant="ghost"
            disabled={isPending}
            onClick={() => {
              setAcik(false);
              setHata(null);
            }}
          >
            Vazgeç
          </Button>
          <Button
            type="submit"
            size="sm"
            variant="destructive"
            loading={isPending}
          >
            Hesabımı Sil
          </Button>
        </div>
      </form>
    </Card>
  );
}
