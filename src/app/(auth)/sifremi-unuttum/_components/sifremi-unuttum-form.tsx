"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { KeyRound } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { sifreSifirlamaKoduGonder, sifreSifirlaVeGirisYap } from "../actions";

export function SifremiUnuttumForm() {
  const [adim, setAdim] = useState<1 | 2>(1);
  const [email, setEmail] = useState("");
  const [kod, setKod] = useState("");
  const [yeniSifre, setYeniSifre] = useState("");
  const [yeniSifreTekrar, setYeniSifreTekrar] = useState("");
  const [hata, setHata] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleKodIstek(e: React.FormEvent) {
    e.preventDefault();
    setHata(null);
    startTransition(async () => {
      const sonuc = await sifreSifirlamaKoduGonder(email);
      if (sonuc && "hata" in sonuc && sonuc.hata) {
        setHata(sonuc.hata);
        return;
      }
      setAdim(2);
    });
  }

  function handleSifreYenile(e: React.FormEvent) {
    e.preventDefault();
    setHata(null);
    if (yeniSifre.length < 6) {
      setHata("Yeni şifre en az 6 karakter olmalıdır.");
      return;
    }
    if (yeniSifre !== yeniSifreTekrar) {
      setHata("Şifreler eşleşmiyor.");
      return;
    }

    const fd = new FormData();
    fd.set("email", email);
    fd.set("kod", kod);
    fd.set("yeniSifre", yeniSifre);

    startTransition(async () => {
      const sonuc = await sifreSifirlaVeGirisYap(fd);
      if (sonuc?.hata) {
        setHata(sonuc.hata);
      }
    });
  }

  return (
    <Card className="w-full rounded-2xl border-zinc-200/80 dark:border-zinc-800/90 shadow-sm p-1 sm:p-2">
      <CardHeader>
        <div className="h-10 w-10 rounded-xl bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center mb-2">
          <KeyRound className="h-5 w-5 text-zinc-700 dark:text-zinc-200" />
        </div>
        <CardTitle>Şifremi Unuttum</CardTitle>
        <CardDescription>
          {adim === 1
            ? "E-posta adresinize 6 haneli şifre sıfırlama kodu göndereceğiz."
            : `${email} adresine gönderilen 6 haneli kodu ve yeni şifrenizi girin.`}
        </CardDescription>
      </CardHeader>
      <CardContent>
        {adim === 1 ? (
          <form onSubmit={handleKodIstek} className="flex flex-col gap-4">
            <Input
              label="E-posta Adresiniz"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="ornek@isletme.com"
              autoComplete="email"
              required
            />

            {hata && (
              <p className="text-xs text-red-600 bg-red-50 dark:bg-red-950/30 rounded-lg px-3 py-2">
                {hata}
              </p>
            )}

            <Button type="submit" loading={isPending} className="w-full">
              Sıfırlama Kodu Gönder
            </Button>

            <p className="text-center text-xs text-zinc-500">
              <Link href="/giris" className="hover:underline">
                Giriş ekranına dön
              </Link>
            </p>
          </form>
        ) : (
          <form onSubmit={handleSifreYenile} className="flex flex-col gap-3.5">
            <Input
              label="6 Haneli Kod"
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
            <Input
              label="Yeni Şifre"
              type="password"
              value={yeniSifre}
              onChange={(e) => setYeniSifre(e.target.value)}
              placeholder="En az 6 karakter"
              autoComplete="new-password"
              required
            />
            <Input
              label="Yeni Şifre Tekrar"
              type="password"
              value={yeniSifreTekrar}
              onChange={(e) => setYeniSifreTekrar(e.target.value)}
              placeholder="Yeni şifrenizi tekrar girin"
              autoComplete="new-password"
              required
            />

            {hata && (
              <p className="text-xs text-red-600 bg-red-50 dark:bg-red-950/30 rounded-lg px-3 py-2">
                {hata}
              </p>
            )}

            <Button
              type="submit"
              loading={isPending}
              disabled={kod.length !== 6}
              className="w-full mt-1"
            >
              Şifreyi Güncelle ve Giriş Yap
            </Button>

            <div className="flex items-center justify-between text-xs pt-1">
              <button
                type="button"
                onClick={() => {
                  setAdim(1);
                  setHata(null);
                }}
                className="text-zinc-500 hover:underline"
              >
                E-postayı değiştir
              </button>
              <Link href="/giris" className="text-zinc-500 hover:underline">
                Giriş ekranına dön
              </Link>
            </div>
          </form>
        )}
      </CardContent>
    </Card>
  );
}
