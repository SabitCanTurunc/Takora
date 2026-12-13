"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { isNotEkle } from "@/app/(app)/isler/actions";
import type { IsNotItem } from "@/types/isler";
import { Clock, Send } from "lucide-react";

interface Props {
  isId: string;
  notlar: IsNotItem[];
}

export function NotlarSection({ isId, notlar }: Props) {
  const router = useRouter();
  const [yeniNot, setYeniNot] = useState("");
  const [isPending, startTransition] = useTransition();

  function handleNotEkle(e: React.FormEvent) {
    e.preventDefault();
    if (!yeniNot.trim()) return;
    startTransition(async () => {
      await isNotEkle(isId, yeniNot.trim());
      setYeniNot("");
      router.refresh();
    });
  }

  return (
    <div className="flex flex-col gap-2 pt-1">
      <span className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
        Süreç Notları ({notlar.length})
      </span>

      <div className="flex flex-col gap-2 max-h-40 overflow-y-auto">
        {notlar.length === 0 ? (
          <p className="text-xs text-zinc-400 italic">Henüz not eklenmemiş.</p>
        ) : (
          notlar.map((not) => (
            <div
              key={not.id}
              className="p-2.5 bg-zinc-100 dark:bg-zinc-800 rounded-lg text-xs"
            >
              <p className="text-zinc-800 dark:text-zinc-200">{not.metin}</p>
              <span className="text-xs text-zinc-400 flex items-center gap-1 mt-1">
                <Clock className="h-2.5 w-2.5" />
                {not.tarih}
              </span>
            </div>
          ))
        )}
      </div>

      <form onSubmit={handleNotEkle} className="flex gap-2 mt-2">
        <Input
          placeholder="İşe yeni bir not ekle..."
          value={yeniNot}
          onChange={(e) => setYeniNot(e.target.value)}
          className="text-xs h-9"
        />
        <Button size="sm" type="submit" disabled={isPending}>
          <Send className="h-3.5 w-3.5" />
          Ekle
        </Button>
      </form>
    </div>
  );
}
