"use client";

import { useState, useTransition } from "react";
import { useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { AlertCircle, ArrowRight, Eye, EyeOff, Lock, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { GoogleGirisButonu } from "@/components/google-giris-butonu";
import { cn } from "@/lib/utils";
import { girisYap } from "../actions";

const schema = z.object({
  email: z.string().email("Geçerli bir e-posta adresi girin"),
  password: z.string().min(6, "Şifre en az 6 karakter olmalıdır"),
});

type FormData = z.infer<typeof schema>;

export default function GirisForm() {
  const searchParams = useSearchParams();
  const urlHata = searchParams.get("hata");
  const [sifreGoster, setSifreGoster] = useState(false);
  const [sunucuHata, setSunucuHata] = useState<string | null>(
    urlHata === "siliniyor"
      ? "Bu hesap silinme sürecinde olduğu için giriş yapılamaz."
      : urlHata === "google_eposta"
      ? "Google hesabınızdan doğrulanmış e-posta alınamadı."
      : null
  );
  const [isPending, startTransition] = useTransition();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormData>({ resolver: zodResolver(schema) });

  async function onSubmit(data: FormData) {
    setSunucuHata(null);
    const fd = new FormData();
    fd.set("email", data.email);
    fd.set("password", data.password);

    startTransition(async () => {
      const sonuc = await girisYap(fd);
      if (sonuc?.hata) {
        setSunucuHata(sonuc.hata);
      }
    });
  }

  return (
    <Card className="w-full rounded-2xl border-zinc-200/80 dark:border-zinc-800/90 shadow-sm p-6 sm:p-8">
      <div className="mb-6">
        <h2 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-white">
          Tekrar hoş geldiniz
        </h2>
        <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
          Atölye panelinize veya Garajım hesabınıza giriş yapın
        </p>
      </div>

      <div className="flex flex-col gap-5">
        <GoogleGirisButonu etiket="Google ile Giriş Yap" />

        <div className="relative flex items-center">
          <div className="flex-grow border-t border-zinc-200 dark:border-zinc-800" />
          <span className="mx-3 shrink-0 text-[11px] font-medium uppercase tracking-wider text-zinc-400">
            veya e-posta ile
          </span>
          <div className="flex-grow border-t border-zinc-200 dark:border-zinc-800" />
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
          {/* E-posta */}
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="giris-email"
              className="text-sm font-medium text-zinc-700 dark:text-zinc-300"
            >
              E-posta Adresi
            </label>
            <div className="relative flex items-center">
              <Mail className="h-4 w-4 text-zinc-400 absolute left-3.5 pointer-events-none" />
              <input
                id="giris-email"
                type="email"
                placeholder="ornek@servis.com"
                autoComplete="email"
                className={cn(
                  "flex h-11 w-full rounded-xl border border-zinc-200 bg-zinc-50/50 pl-10 pr-3.5 text-sm text-zinc-900 placeholder:text-zinc-400 transition-all",
                  "focus:bg-white focus:outline-none focus:ring-2 focus:ring-zinc-900 focus:border-transparent",
                  "dark:border-zinc-800 dark:bg-zinc-950/60 dark:text-white dark:placeholder:text-zinc-500 dark:focus:bg-zinc-900 dark:focus:ring-white",
                  errors.email && "border-red-500 focus:ring-red-500"
                )}
                {...register("email")}
              />
            </div>
            {errors.email && (
              <p className="text-xs text-red-600">{errors.email.message}</p>
            )}
          </div>

          {/* Şifre */}
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between">
              <label
                htmlFor="giris-password"
                className="text-sm font-medium text-zinc-700 dark:text-zinc-300"
              >
                Şifre
              </label>
              <Link
                href="/sifremi-unuttum"
                className="text-xs font-medium text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white transition-colors"
              >
                Şifremi unuttum?
              </Link>
            </div>
            <div className="relative flex items-center">
              <Lock className="h-4 w-4 text-zinc-400 absolute left-3.5 pointer-events-none" />
              <input
                id="giris-password"
                type={sifreGoster ? "text" : "password"}
                placeholder="••••••••"
                autoComplete="current-password"
                className={cn(
                  "flex h-11 w-full rounded-xl border border-zinc-200 bg-zinc-50/50 pl-10 pr-10 text-sm text-zinc-900 placeholder:text-zinc-400 transition-all",
                  "focus:bg-white focus:outline-none focus:ring-2 focus:ring-zinc-900 focus:border-transparent",
                  "dark:border-zinc-800 dark:bg-zinc-950/60 dark:text-white dark:placeholder:text-zinc-500 dark:focus:bg-zinc-900 dark:focus:ring-white",
                  errors.password && "border-red-500 focus:ring-red-500"
                )}
                {...register("password")}
              />
              <button
                type="button"
                tabIndex={-1}
                onClick={() => setSifreGoster((prev) => !prev)}
                aria-label={sifreGoster ? "Şifreyi gizle" : "Şifreyi göster"}
                className="absolute right-3 p-1 rounded-md text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 transition-colors"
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

          {sunucuHata && (
            <div className="flex items-start gap-2.5 text-xs text-red-700 dark:text-red-300 bg-red-50 dark:bg-red-950/30 border border-red-200/80 dark:border-red-900/50 rounded-xl px-3.5 py-2.5">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-red-600 dark:text-red-400" />
              <span>{sunucuHata}</span>
            </div>
          )}

          <Button
            type="submit"
            loading={isPending}
            className="w-full h-11 rounded-xl font-semibold gap-2 mt-1"
          >
            Giriş Yap
            {!isPending && <ArrowRight className="h-4 w-4" />}
          </Button>
        </form>

        <div className="pt-2 border-t border-zinc-100 dark:border-zinc-800/80 text-center text-sm text-zinc-500 dark:text-zinc-400">
          Hesabınız yok mu?{" "}
          <Link
            href="/kayit"
            className="font-semibold text-zinc-900 hover:underline underline-offset-4 dark:text-white"
          >
            Ücretsiz kayıt olun
          </Link>
        </div>
      </div>
    </Card>
  );
}
