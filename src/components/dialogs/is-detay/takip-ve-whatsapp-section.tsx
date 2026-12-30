"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { whatsappLinkOlustur } from "@/lib/hatirlatma";
import {
  takipLinkiOlustur,
  takipLinkiIptal,
} from "@/app/(app)/isler/actions";

interface Props {
  isId: string;
  baslik: string;
  telefon?: string | null;
  takipToken?: string | null;
  yonetimYetkisi?: boolean;
}

export function TakipVeWhatsappSection({
  isId,
  baslik,
  telefon,
  takipToken,
  yonetimYetkisi = false,
}: Props) {
  const router = useRouter();
  const [takipUrl, setTakipUrl] = useState<string | null>(() =>
    takipToken && typeof window !== "undefined"
      ? `${window.location.origin}/takip/${takipToken}`
      : null
  );
  const [takipPending, startTakipTransition] = useTransition();

  function handleTakipOlustur() {
    startTakipTransition(async () => {
      const sonuc = await takipLinkiOlustur(isId);
      if (sonuc?.url) {
        setTakipUrl(`${window.location.origin}${sonuc.url}`);
      }
      router.refresh();
    });
  }

  function handleTakipIptal() {
    startTakipTransition(async () => {
      await takipLinkiIptal(isId);
      setTakipUrl(null);
      router.refresh();
    });
  }

  if (!takipUrl && !yonetimYetkisi) {
    return null;
  }

  const paylasLink = takipUrl
    ? whatsappLinkOlustur(
        telefon,
        `Merhaba, ${baslik} işinizin durumunu buradan takip edebilirsiniz: ${takipUrl}`
      )
    : null;

  return (
    <div className="flex flex-col gap-2 pt-1">
      <span className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
        Müşteri Takip Linki
      </span>
      {takipUrl ? (
        <div className="flex flex-col gap-2">
          <input
            readOnly
            value={takipUrl}
            className="text-xs border border-zinc-200 dark:border-zinc-700 rounded px-2 py-1 bg-zinc-50 dark:bg-zinc-800"
          />
          <div className="flex flex-wrap gap-2">
            <Button
              size="sm"
              variant="outline"
              onClick={async () => {
                try {
                  if (navigator.clipboard?.writeText) {
                    await navigator.clipboard.writeText(takipUrl);
                    return;
                  }
                } catch {
                  // fallback below
                }
                try {
                  const ta = document.createElement("textarea");
                  ta.value = takipUrl;
                  ta.style.position = "fixed";
                  ta.style.opacity = "0";
                  document.body.appendChild(ta);
                  ta.focus();
                  ta.select();
                  document.execCommand("copy");
                  document.body.removeChild(ta);
                } catch {
                  // ignore
                }
              }}
            >
              Kopyala
            </Button>
            {paylasLink && (
              <a href={paylasLink} target="_blank" rel="noreferrer">
                <Button size="sm" variant="outline" type="button">
                  WhatsApp&apos;ta Paylaş
                </Button>
              </a>
            )}
            {yonetimYetkisi && (
              <Button
                size="sm"
                variant="ghost"
                disabled={takipPending}
                onClick={handleTakipIptal}
              >
                İptal Et
              </Button>
            )}
          </div>
        </div>
      ) : (
        <Button
          size="sm"
          variant="outline"
          disabled={takipPending}
          onClick={handleTakipOlustur}
        >
          Takip Linki Oluştur
        </Button>
      )}
    </div>
  );
}
