"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import {
  takipLinkiOlustur,
  takipLinkiIptal,
  whatsappMesajGonder,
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
  const [whatsappPending, startWhatsappTransition] = useTransition();
  const [whatsappSonuc, setWhatsappSonuc] = useState<string | null>(null);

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

  return (
    <>
      {/* Takip Linki */}
      {(takipUrl || yonetimYetkisi) && (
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
              {telefon && (
                <a
                  href={`https://wa.me/${(() => {
                    const temiz = telefon.replace(/\D/g, "");
                    if (temiz.startsWith("90")) return temiz;
                    if (temiz.startsWith("0")) return `90${temiz.slice(1)}`;
                    return `90${temiz}`;
                  })()}?text=${encodeURIComponent(
                    `Merhaba, ${baslik} işinizin durumunu buradan takip edebilirsiniz: ${takipUrl}`
                  )}`}
                  target="_blank"
                  rel="noreferrer"
                >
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
      )}

      {/* WhatsApp */}
      <div className="flex flex-col gap-2 pt-1">
        <span className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
          WhatsApp Mesajı
        </span>
        <div className="flex gap-2">
          <Button
            size="sm"
            variant="outline"
            disabled={whatsappPending}
            onClick={() => {
              startWhatsappTransition(async () => {
                const sonuc = await whatsappMesajGonder(isId, "DURUM_GUNCELLEME");
                setWhatsappSonuc(sonuc?.hata || "Mesaj gönderildi.");
              });
            }}
          >
            Durum Gönder
          </Button>
          <Button
            size="sm"
            variant="outline"
            disabled={whatsappPending}
            onClick={() => {
              startWhatsappTransition(async () => {
                const sonuc = await whatsappMesajGonder(isId, "TESLIME_HAZIR");
                setWhatsappSonuc(sonuc?.hata || "Mesaj gönderildi.");
              });
            }}
          >
            Teslime Hazır
          </Button>
        </div>
        {whatsappSonuc && (
          <p className="text-xs text-zinc-500">{whatsappSonuc}</p>
        )}
        <p className="text-[10px] text-zinc-400">
          Provider yapılandırılmamışsa mesaj kuyrukta kalır (gönderilmez).
        </p>
      </div>
    </>
  );
}
