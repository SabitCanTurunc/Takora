import { Suspense } from "react";
import type { Metadata } from "next";
import { EpostaDogrulaForm } from "./_components/eposta-dogrula-form";

export const metadata: Metadata = { title: "E-posta Doğrulama" };

export default function EpostaDogrulaPage() {
  return (
    <Suspense fallback={<div className="w-full max-w-sm h-72 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 animate-pulse" />}>
      <EpostaDogrulaForm />
    </Suspense>
  );
}
