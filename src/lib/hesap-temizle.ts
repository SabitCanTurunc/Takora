import { db } from "@/prisma/db";
import { logYaz } from "@/lib/audit";

export function suresiDolanKullaniciSayisi(
  kullanicilar: { kaliciSilinmeTarihi: Date | string | null }[]
): number {
  const simdi = Date.now();
  return kullanicilar.filter(
    (u) => u.kaliciSilinmeTarihi && new Date(u.kaliciSilinmeTarihi).getTime() <= simdi
  ).length;
}

export async function suresiDolanHesaplariTemizle(): Promise<{
  silinenKullaniciSayisi: number;
  silinenIsletmeSayisi: number;
}> {
  const simdi = Date.now();
  const tumKullanicilar = await db.orm.public.User.all();
  const suresiDolanlar = tumKullanicilar.filter(
    (u) => u.kaliciSilinmeTarihi && new Date(u.kaliciSilinmeTarihi).getTime() <= simdi
  );

  if (suresiDolanlar.length === 0) {
    return { silinenKullaniciSayisi: 0, silinenIsletmeSayisi: 0 };
  }

  const tumUyelikler = await db.orm.public.IsletmeUye.all();
  let silinenKullaniciSayisi = 0;
  let silinenIsletmeSayisi = 0;

  for (const user of suresiDolanlar) {
    const kullaniciUyelikleri = tumUyelikler.filter((u) => u.userId === user.id);

    for (const uyelik of kullaniciUyelikleri) {
      if (uyelik.rol === "SAHIP") {
        const baskaSahipVar = tumUyelikler.some(
          (diger) =>
            diger.isletmeId === uyelik.isletmeId &&
            diger.userId !== user.id &&
            diger.rol === "SAHIP" &&
            diger.aktif
        );
        if (!baskaSahipVar) {
          await db.orm.public.Isletme.where({ id: uyelik.isletmeId }).delete();
          silinenIsletmeSayisi += 1;
        }
      }
    }

    await db.orm.public.User.where({ id: user.id }).delete();
    silinenKullaniciSayisi += 1;

    await logYaz({
      eylem: "HESAP_KALICI_SILINDI",
      hedefTip: "USER",
      hedefId: user.id,
      detay: { email: user.email },
    });
  }

  return { silinenKullaniciSayisi, silinenIsletmeSayisi };
}
