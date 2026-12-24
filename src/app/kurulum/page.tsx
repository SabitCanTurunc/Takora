import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { db } from "@/prisma/db";
import { TakoraLogo } from "@/components/layout/takora-logo";
import { KurulumForm } from "./kurulum-form";

export default async function KurulumPage() {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/giris");
  }

  const [user, uyelik] = await Promise.all([
    db.orm.public.User.where({ id: session.user.id }).first(),
    db.orm.public.IsletmeUye.where({
      userId: session.user.id,
      aktif: true,
    }).first(),
  ]);

  if (!user) {
    redirect("/giris");
  }

  if (user.kurulumTamamlandi) {
    redirect(uyelik ? "/dashboard" : "/garaj");
  }

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 flex flex-col items-center justify-center p-4 gap-6">
      <TakoraLogo href="/kurulum" />
      <KurulumForm kullaniciAd={user.name || ""} />
    </div>
  );
}
