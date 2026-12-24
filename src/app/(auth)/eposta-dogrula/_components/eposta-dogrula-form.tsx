"use client";

import { useEffect, useState, useTransition } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { MailCheck } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { dogrulamaKoduTekrarGonder, epostaKodunuDogrula } from "../actions";

export function EpostaDogrulaForm() {
  const searchParams = useSearchParams();
  const initialEmail = searchParams.get("email") || "";

  const [email, setEmail] = useState(initialEmail);
  const [kod, setKod] = useState("");
  const [hata, setHata] = useState<string | null>(null);
  const [bilgi, setBilgi] = useState<string | null>(null);
  const [beklemeSn, setBeklemeSn] = useState(45);
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    if (beklemeSn <= 0) return;
    const t = setTimeout(() => setBeklemeSn((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [beklemeSn]);

  function handleDogrula(e: React.FormEvent) {
    e.preventDefault();
    setHata(null);
    setBilgi(null);
    const fd = new FormData();
    fd.set("email", email);
    fd.set("kod", kod);

    startTransition(async () => {
      const sonuc = await epostaKodunuDogrula(fd);
      if (sonuc?.hata) {
        setHata(sonuc.hata);
      }
    });
  }

  function handleTekrarGonder() {
    setHata(null);
    setBilgi(null);
    startTransition(async () => {
      const sonuc = await dogrulamaKoduTekrarGonder(email);
      if (sonuc && "hata" in sonuc && sonuc.hata) {
        setHata(sonuc.hata);
        return;
      }
      setBilgi("Yeni 6 haneli doğrulama kodu e-posta adresinize gönderildi.");
      setBeklemeSn(45);
    });
  }

  return (
    <Card className="w-full rounded-2xl border-zinc-200/80 dark:border-zinc-800/90 shadow-sm p-1 sm:p-2">
      <CardHeader>
        <div className="h-10 w-10 rounded-xl bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center mb-2">
          <MailCheck className="h-5 w-5 text-zinc-700 dark:text-zinc-200" />
        </div>
        <CardTitle>E-postanızı Doğrulayın</CardTitle>
        <CardDescription>
          <strong>{email || "E-posta adresinize"}</strong> gönderilen 6 haneli doğrulama kodunu girin.{" "}
          <span className="text-xs text-zinc-400 block mt-1">
            Gelen kutusunda göremezseniz Spam / Gereksiz klasörünü kontrol edin.
          </span>
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleDogrula} className="flex flex-col gap-4">
          {!initialEmail && (
            <Input
              label="E-posta Adresiniz"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="ornek@isletme.com"
              required
            />
          )}

          <Input
            label="6 Haneli Doğrulama Kodu"
            type="text"
            inputMode="numeric"
            maxLength={6}
            value={kod}
            onChange={(e) => setKod(e.target.value.replace(/\D/g, "").slice(0, 6))}
            placeholder="123456"
            className="text-center tracking-[0.4em] font-bold text-lg"
            autoFocus
            required
          />

          {hata && (
            <p className="text-xs text-red-600 bg-red-50 dark:bg-red-950/30 rounded-lg px-3 py-2">
              {hata}
            </p>
          )}

          {bilgi && (
            <p className="text-xs text-emerald-700 bg-emerald-50 dark:bg-emerald-950/30 dark:text-emerald-300 rounded-lg px-3 py-2">
              {bilgi}
            </p>
          )}

          <Button
            type="submit"
            loading={isPending}
            disabled={kod.length !== 6}
            className="w-full"
          >
            Doğrula ve Giriş Yap
          </Button>

          <div className="flex items-center justify-between text-xs pt-1">
            <button
              type="button"
              disabled={isPending || beklemeSn > 0 || !email}
              onClick={handleTekrarGonder}
              className="text-zinc-600 dark:text-zinc-300 hover:underline disabled:opacity-50 disabled:no-underline"
            >
              {beklemeSn > 0
                ? `Tekrar gönder (${beklemeSn} sn)`
                : "Kodu tekrar gönder"}
            </button>

            <Link href="/giris" className="text-zinc-500 hover:underline">
              Giriş ekranına dön
            </Link>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
