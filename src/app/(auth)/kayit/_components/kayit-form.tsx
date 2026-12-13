"use client";

import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { kayitOl } from "../actions";

const schema = z
  .object({
    adSoyad: z.string().min(2, "Ad soyad en az 2 karakter olmalıdır"),
    isletmeAdi: z.string().optional(),
    email: z.string().email("Geçerli bir e-posta adresi girin"),
    password: z.string().min(6, "Şifre en az 6 karakter olmalı"),
    passwordConfirm: z.string(),
  })
  .refine((data) => data.password === data.passwordConfirm, {
    message: "Şifreler eşleşmiyor",
    path: ["passwordConfirm"],
  });

type FormData = z.infer<typeof schema>;

export default function KayitForm() {
  const [hesapTipi, setHesapTipi] = useState<"ATOLYE" | "ARAC_SAHIBI">("ATOLYE");
  const [sunucuHata, setSunucuHata] = useState<string | null>(null);
  const [destekLink, setDestekLink] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<FormData>({ resolver: zodResolver(schema) });

  async function onSubmit(data: FormData) {
    setSunucuHata(null);
    setDestekLink(null);
    if (hesapTipi === "ATOLYE" && (!data.isletmeAdi || data.isletmeAdi.trim().length < 2)) {
      setError("isletmeAdi", { message: "İşletme adı en az 2 karakter olmalıdır" });
      return;
    }

    const fd = new FormData();
    fd.set("hesapTipi", hesapTipi);
    fd.set("adSoyad", data.adSoyad);
    if (hesapTipi === "ATOLYE" && data.isletmeAdi) {
      fd.set("isletmeAdi", data.isletmeAdi);
    }
    fd.set("email", data.email);
    fd.set("password", data.password);

    startTransition(async () => {
      const sonuc = await kayitOl(fd);
      if (sonuc?.hata) {
        setSunucuHata(sonuc.hata);
        if ("destekLink" in sonuc && sonuc.destekLink) {
          setDestekLink(sonuc.destekLink);
        }
      }
    });
  }

  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>
          {hesapTipi === "ATOLYE" ? "İşletmenizi Kaydedin" : "Bireysel Hesap Oluşturun"}
        </CardTitle>
        <CardDescription>
          {hesapTipi === "ATOLYE"
            ? "Takora ile atölye işlerinizi takip etmeye başlayın"
            : "Plakayla araç servis geçmişi sorgulayın veya ekibe katılın"}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 gap-1 rounded-lg bg-zinc-100 dark:bg-zinc-800 p-1 mb-4">
          <button
            type="button"
            onClick={() => {
              setHesapTipi("ATOLYE");
              setSunucuHata(null);
            }}
            className={`rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors ${
              hesapTipi === "ATOLYE"
                ? "bg-white dark:bg-zinc-900 text-zinc-900 dark:text-white shadow-sm"
                : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-900"
            }`}
          >
            Atölye Sahibiyim
          </button>
          <button
            type="button"
            onClick={() => {
              setHesapTipi("ARAC_SAHIBI");
              setSunucuHata(null);
            }}
            className={`rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors ${
              hesapTipi === "ARAC_SAHIBI"
                ? "bg-white dark:bg-zinc-900 text-zinc-900 dark:text-white shadow-sm"
                : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-900"
            }`}
          >
            Araç Sahibi / Çalışan
          </button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-3.5">
          <Input
            label="Adınız Soyadınız"
            placeholder="Ahmet Yılmaz"
            autoComplete="name"
            error={errors.adSoyad?.message}
            {...register("adSoyad")}
          />
          {hesapTipi === "ATOLYE" && (
            <Input
              label="İşletme / Servis Adı"
              placeholder="Yılmaz Oto Servis"
              error={errors.isletmeAdi?.message}
              {...register("isletmeAdi")}
            />
          )}
          <Input
            label="E-posta"
            type="email"
            placeholder="ornek@isletme.com"
            autoComplete="email"
            error={errors.email?.message}
            {...register("email")}
          />
          <Input
            label="Şifre"
            type="password"
            placeholder="En az 6 karakter"
            autoComplete="new-password"
            error={errors.password?.message}
            {...register("password")}
          />
          <Input
            label="Şifre Tekrar"
            type="password"
            placeholder="Şifrenizi tekrar girin"
            autoComplete="new-password"
            error={errors.passwordConfirm?.message}
            {...register("passwordConfirm")}
          />

          {sunucuHata && (
            <div className="text-sm text-red-600 bg-red-50 rounded-lg px-3 py-2 flex flex-col gap-2">
              <p>{sunucuHata}</p>
              {destekLink && (
                <a
                  href={destekLink}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center justify-center rounded-md border border-red-200 bg-white px-3 py-1.5 text-xs font-medium text-red-700 hover:bg-red-50 transition-colors"
                >
                  Destek ile İletişime Geç
                </a>
              )}
            </div>
          )}

          <Button type="submit" loading={isPending} className="w-full mt-2">
            Hesap Oluştur
          </Button>

          <p className="text-center text-sm text-zinc-500 pt-1">
            Zaten hesabınız var mı?{" "}
            <Link
              href="/giris"
              className="font-medium text-zinc-900 hover:underline dark:text-white"
            >
              Giriş yap
            </Link>
          </p>
        </form>
      </CardContent>
    </Card>
  );
}
