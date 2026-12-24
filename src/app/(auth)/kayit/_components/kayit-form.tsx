"use client";

import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { AlertCircle, ArrowRight, Car, Eye, EyeOff, Wrench } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { GoogleGirisButonu } from "@/components/google-giris-butonu";
import { cn } from "@/lib/utils";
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
  const [sifreGoster, setSifreGoster] = useState(false);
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
    if (
      hesapTipi === "ATOLYE" &&
      (!data.isletmeAdi || data.isletmeAdi.trim().length < 2)
    ) {
      setError("isletmeAdi", {
        message: "İşletme adı en az 2 karakter olmalıdır",
      });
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
    <Card className="w-full rounded-2xl border-zinc-200/80 dark:border-zinc-800/90 shadow-sm p-6 sm:p-8">
      <div className="mb-5">
        <h2 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-white">
          {hesapTipi === "ATOLYE"
            ? "İşletmenizi Kaydedin"
            : "Bireysel Hesap Açın"}
        </h2>
        <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
          {hesapTipi === "ATOLYE"
            ? "Atölye işlerinizi saniyeler içinde dijitalleştirin"
            : "Plakayla servis geçmişi sorgulayın veya ekibe katılın"}
        </p>
      </div>

      <div className="flex flex-col gap-4">
        <GoogleGirisButonu etiket="Google ile Hızlı Başla" />

        <div className="relative flex items-center">
          <div className="flex-grow border-t border-zinc-200 dark:border-zinc-800" />
          <span className="mx-3 shrink-0 text-[11px] font-medium uppercase tracking-wider text-zinc-400">
            veya e-posta ile
          </span>
          <div className="flex-grow border-t border-zinc-200 dark:border-zinc-800" />
        </div>

        {/* Hesap Tipi Seçici */}
        <div className="grid grid-cols-2 gap-1.5 rounded-xl bg-zinc-100 dark:bg-zinc-800/80 p-1">
          <button
            type="button"
            onClick={() => {
              setHesapTipi("ATOLYE");
              setSunucuHata(null);
            }}
            className={cn(
              "flex items-center justify-center gap-1.5 rounded-lg px-2.5 py-2 text-xs font-semibold transition-all",
              hesapTipi === "ATOLYE"
                ? "bg-white dark:bg-zinc-900 text-zinc-900 dark:text-white shadow-xs"
                : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white"
            )}
          >
            <Wrench className="h-3.5 w-3.5" />
            Atölye Sahibiyim
          </button>
          <button
            type="button"
            onClick={() => {
              setHesapTipi("ARAC_SAHIBI");
              setSunucuHata(null);
            }}
            className={cn(
              "flex items-center justify-center gap-1.5 rounded-lg px-2.5 py-2 text-xs font-semibold transition-all",
              hesapTipi === "ARAC_SAHIBI"
                ? "bg-white dark:bg-zinc-900 text-zinc-900 dark:text-white shadow-xs"
                : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white"
            )}
          >
            <Car className="h-3.5 w-3.5" />
            Araç Sahibi / Çalışan
          </button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-3.5">
          <Input
            label="Adınız Soyadınız"
            placeholder="Ahmet Yılmaz"
            autoComplete="name"
            className="h-11 rounded-xl"
            error={errors.adSoyad?.message}
            {...register("adSoyad")}
          />

          {hesapTipi === "ATOLYE" && (
            <Input
              label="İşletme / Servis Adı"
              placeholder="Yılmaz Oto Servis"
              className="h-11 rounded-xl"
              error={errors.isletmeAdi?.message}
              {...register("isletmeAdi")}
            />
          )}

          <Input
            label="E-posta Adresi"
            type="email"
            placeholder="ornek@servis.com"
            autoComplete="email"
            className="h-11 rounded-xl"
            error={errors.email?.message}
            {...register("email")}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="kayit-sifre"
                className="text-sm font-medium text-zinc-700 dark:text-zinc-300"
              >
                Şifre
              </label>
              <div className="relative flex items-center">
                <input
                  id="kayit-sifre"
                  type={sifreGoster ? "text" : "password"}
                  placeholder="En az 6 karakter"
                  autoComplete="new-password"
                  className={cn(
                    "flex h-11 w-full rounded-xl border border-zinc-200 bg-white px-3 pr-9 text-sm text-zinc-900 placeholder:text-zinc-400 transition-colors",
                    "focus:outline-none focus:ring-2 focus:ring-zinc-900 focus:border-transparent",
                    "dark:border-zinc-700 dark:bg-zinc-900 dark:text-white dark:placeholder:text-zinc-500",
                    errors.password && "border-red-500 focus:ring-red-500"
                  )}
                  {...register("password")}
                />
                <button
                  type="button"
                  tabIndex={-1}
                  onClick={() => setSifreGoster((prev) => !prev)}
                  aria-label={sifreGoster ? "Şifreyi gizle" : "Şifreyi göster"}
                  className="absolute right-2.5 p-1 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200"
                >
                  {sifreGoster ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
              {errors.password && (
                <p className="text-xs text-red-600">{errors.password.message}</p>
              )}
            </div>

            <Input
              label="Şifre Tekrar"
              type={sifreGoster ? "text" : "password"}
              placeholder="Tekrar girin"
              autoComplete="new-password"
              className="h-11 rounded-xl"
              error={errors.passwordConfirm?.message}
              {...register("passwordConfirm")}
            />
          </div>

          {sunucuHata && (
            <div className="flex flex-col gap-2 text-xs text-red-700 dark:text-red-300 bg-red-50 dark:bg-red-950/30 border border-red-200/80 dark:border-red-900/50 rounded-xl px-3.5 py-2.5">
              <div className="flex items-start gap-2">
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-red-600 dark:text-red-400" />
                <span>{sunucuHata}</span>
              </div>
              {destekLink && (
                <a
                  href={destekLink}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center justify-center rounded-lg border border-red-200 bg-white dark:bg-zinc-900 px-3 py-1.5 text-xs font-medium text-red-700 dark:text-red-300 hover:bg-red-50 transition-colors"
                >
                  Destek ile İletişime Geç
                </a>
              )}
            </div>
          )}

          <Button
            type="submit"
            loading={isPending}
            className="w-full h-11 rounded-xl font-semibold gap-2 mt-1"
          >
            Hesap Oluştur
            {!isPending && <ArrowRight className="h-4 w-4" />}
          </Button>
        </form>

        <div className="pt-2 border-t border-zinc-100 dark:border-zinc-800/80 text-center text-sm text-zinc-500 dark:text-zinc-400">
          Zaten hesabınız var mı?{" "}
          <Link
            href="/giris"
            className="font-semibold text-zinc-900 hover:underline underline-offset-4 dark:text-white"
          >
            Giriş yapın
          </Link>
        </div>
      </div>
    </Card>
  );
}
