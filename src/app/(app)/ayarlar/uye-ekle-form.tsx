"use client";

import { useActionState, useEffect, useRef } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { ROL_BILGILERI } from "@/lib/roller";
import { uyeEkleState, type UyeEkleSonuc } from "./actions";

export function UyeEkleForm({ isSahip = false }: { isSahip?: boolean }) {
  const { toast } = useToast();
  const formRef = useRef<HTMLFormElement>(null);
  const [durum, formAction, bekliyor] = useActionState<UyeEkleSonuc, FormData>(
    uyeEkleState,
    null
  );

  useEffect(() => {
    if (!durum) return;
    if ("hata" in durum) {
      toast({
        baslik: "Personel eklenemedi",
        aciklama: durum.hata,
        varyant: "hata",
      });
      return;
    }
    formRef.current?.reset();
    toast({
      baslik: "Personel eklendi",
      aciklama: "Yeni ekip üyesi seçilen yetkiyle işletmeye bağlandı.",
      varyant: "basari",
    });
  }, [durum, toast]);

  return (
    <form
      ref={formRef}
      action={formAction}
      className="flex flex-col gap-3 border-t border-zinc-200 dark:border-zinc-800 pt-4"
    >
      <div>
        <h3 className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
          Yeni Personel / Ekip Üyesi Ekle
        </h3>
        <p className="text-xs text-zinc-500 mt-0.5">
          Kullanıcı zaten kayıtlıysa yalnızca e-posta yeterlidir. Kayıtlı değilse Ad Soyad ve Geçici Şifre girerek doğrudan personel hesabı oluşturabilirsiniz.
        </p>
      </div>
      <Input
        label="Personel E-postası"
        name="email"
        type="email"
        placeholder="ornek@isletme.com"
        required
      />
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <Input
          label="Ad Soyad (yeni hesap için)"
          name="adSoyad"
          placeholder="Mehmet Usta"
        />
        <Input
          label="Geçici Şifre (yeni hesap için)"
          name="password"
          type="password"
          placeholder="En az 6 karakter"
        />
      </div>
      <div className="flex flex-col gap-1.5">
        <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
          Görev / Yetki Grubu
        </label>
        <select
          name="rol"
          className="flex h-10 w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 dark:border-zinc-700 dark:bg-zinc-900 dark:text-white"
          defaultValue="CALISAN"
        >
          <option value="CALISAN">
            {ROL_BILGILERI.CALISAN.etiket} — İş aşaması, not ve fotoğraf takibi
          </option>
          <option value="OPERATOR">
            {ROL_BILGILERI.OPERATOR.etiket} — Araç kabul, iş &amp; randevu takibi
          </option>
          <option value="YONETICI">
            {ROL_BILGILERI.YONETICI.etiket} — Borç defteri, tahsilat ve personel yönetimi
          </option>
          {isSahip && (
            <option value="SAHIP">
              {ROL_BILGILERI.SAHIP.etiket} — Tam yetki
            </option>
          )}
        </select>
      </div>
      <div className="flex justify-end">
        <Button type="submit" size="sm" disabled={bekliyor}>
          {bekliyor ? "Ekleniyor..." : "Personel Ekle"}
        </Button>
      </div>
    </form>
  );
}
