import { cache } from "react";
import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import Google from "next-auth/providers/google";
import { z } from "zod";
import bcrypt from "bcryptjs";

import { db } from "@/prisma/db";
import { logYaz } from "@/lib/audit";
import { adminMi } from "@/lib/admin-utils";
import { otomatikGirisTokenDogrula } from "@/lib/otp-utils";

export function googleAuthAktifMi(): boolean {
  return Boolean(
    process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
  );
}

const { handlers, auth: rawAuth, signIn, signOut } = NextAuth({
  trustHost: true,
  session: { strategy: "jwt" },
  pages: {
    signIn: "/giris",
    error: "/giris",
  },
  providers: [
    ...(googleAuthAktifMi()
      ? [
          Google({
            clientId: process.env.GOOGLE_CLIENT_ID!,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
          }),
        ]
      : []),
    Credentials({
      name: "E-posta ve Şifre",
      credentials: {
        email: { label: "E-posta", type: "email" },
        password: { label: "Şifre", type: "password" },
        autoLoginToken: { label: "Oto Giriş", type: "text" },
      },
      async authorize(credentials) {
        // 1. E-posta doğrulama veya şifre sıfırlama sonrası tek kullanımlık imzalı giriş
        const autoToken =
          typeof credentials?.autoLoginToken === "string"
            ? credentials.autoLoginToken
            : "";
        if (autoToken) {
          const userId = otomatikGirisTokenDogrula(autoToken);
          if (!userId) return null;

          const user = await db.orm.public.User.where({ id: userId }).first();
          if (!user || user.silinmeTalepTarihi || !user.emailVerified) {
            return null;
          }

          const uyelik = await db.orm.public.IsletmeUye.where({
            userId: user.id,
            aktif: true,
          }).first();

          await logYaz({
            isletmeId: uyelik?.isletmeId ?? null,
            userId: user.id,
            eylem: "GIRIS_BASARILI",
            hedefTip: "USER",
            hedefId: user.id,
            detay: { email: user.email, hesapTipi: user.hesapTipi, yontem: "otp" },
          });

          return {
            id: user.id,
            email: user.email,
            name: user.name,
            isletmeId: uyelik?.isletmeId,
            hesapTipi: user.hesapTipi,
            kurulumTamamlandi: user.kurulumTamamlandi,
          };
        }

        // 2. Standart E-posta + Şifre girişi
        const parsed = z
          .object({
            email: z.string().email(),
            password: z.string().min(6),
          })
          .safeParse(credentials);

        if (!parsed.success) return null;

        const email = parsed.data.email.trim().toLowerCase();
        const user = await db.orm.public.User.where({ email }).first();

        if (!user || !user.passwordHash) return null;
        if (user.silinmeTalepTarihi) return null;
        if (!user.emailVerified) return null;

        const valid = await bcrypt.compare(
          parsed.data.password,
          user.passwordHash
        );
        if (!valid) return null;

        const uyelik = await db.orm.public.IsletmeUye.where({
          userId: user.id,
          aktif: true,
        }).first();

        await logYaz({
          isletmeId: uyelik?.isletmeId ?? null,
          userId: user.id,
          eylem: "GIRIS_BASARILI",
          hedefTip: "USER",
          hedefId: user.id,
          detay: { email: user.email, hesapTipi: user.hesapTipi },
        });

        return {
          id: user.id,
          email: user.email,
          name: user.name,
          isletmeId: uyelik?.isletmeId,
          hesapTipi: user.hesapTipi,
          kurulumTamamlandi: user.kurulumTamamlandi,
        };
      },
    }),
  ],
  callbacks: {
    async signIn({ user, account, profile }) {
      if (account?.provider === "google") {
        const rawEmail = profile?.email || user.email;
        if (!rawEmail || profile?.email_verified === false) {
          return "/giris?hata=google_eposta";
        }

        const email = rawEmail.trim().toLowerCase();
        let dbUser = await db.orm.public.User.where({ email }).first();

        if (dbUser?.silinmeTalepTarihi) {
          return "/giris?hata=siliniyor";
        }

        const picture =
          typeof profile?.picture === "string"
            ? profile.picture
            : user.image || null;

        if (dbUser) {
          if (!dbUser.emailVerified || (!dbUser.image && picture)) {
            await db.orm.public.User.where({ id: dbUser.id }).update({
              emailVerified: dbUser.emailVerified || new Date(),
              image: dbUser.image || picture,
            });
          }
        } else {
          dbUser = await db.orm.public.User.create({
            email,
            name: user.name || profile?.name || email.split("@")[0],
            image: picture,
            emailVerified: new Date(),
            hesapTipi: "ARAC_SAHIBI",
            kurulumTamamlandi: adminMi(email),
          });

          await logYaz({
            userId: dbUser.id,
            eylem: "KULLANICI_KAYIT",
            hedefTip: "USER",
            hedefId: dbUser.id,
            detay: { email, yontem: "google" },
          });
        }

        const mevcutAccount = await db.orm.public.Account.where({
          provider: "google",
          providerAccountId: account.providerAccountId,
        }).first();

        if (!mevcutAccount) {
          await db.orm.public.Account.create({
            userId: dbUser.id,
            type: account.type || "oauth",
            provider: "google",
            providerAccountId: account.providerAccountId,
            access_token: account.access_token ?? null,
            refresh_token: account.refresh_token ?? null,
            expires_at: account.expires_at ?? null,
            token_type: account.token_type ?? null,
            scope: account.scope ?? null,
            id_token: account.id_token ?? null,
          });
        }

        const uyelik = await db.orm.public.IsletmeUye.where({
          userId: dbUser.id,
          aktif: true,
        }).first();

        let kurulumTamamlandi = dbUser.kurulumTamamlandi;
        if (uyelik && !kurulumTamamlandi) {
          kurulumTamamlandi = true;
          await db.orm.public.User.where({ id: dbUser.id }).update({
            kurulumTamamlandi: true,
          });
        }

        await logYaz({
          isletmeId: uyelik?.isletmeId ?? null,
          userId: dbUser.id,
          eylem: "GIRIS_BASARILI",
          hedefTip: "USER",
          hedefId: dbUser.id,
          detay: { email, yontem: "google" },
        });

        user.id = dbUser.id;
        user.email = dbUser.email;
        user.name = dbUser.name;
        user.isletmeId = uyelik?.isletmeId;
        user.hesapTipi = dbUser.hesapTipi;
        user.kurulumTamamlandi = kurulumTamamlandi;
      }

      return true;
    },
    async jwt({ token, user, trigger }) {
      if (user) {
        token.id = user.id;
        token.name = user.name;
        token.email = user.email;
        token.isletmeId = user.isletmeId;
        token.hesapTipi = user.hesapTipi;
        token.kurulumTamamlandi = user.kurulumTamamlandi ?? true;
      } else if (
        token.id &&
        (token.kurulumTamamlandi === false || trigger === "update")
      ) {
        const [dbUser, uyelik] = await Promise.all([
          db.orm.public.User.where({ id: token.id as string }).first(),
          db.orm.public.IsletmeUye.where({
            userId: token.id as string,
            aktif: true,
          }).first(),
        ]);
        if (dbUser) {
          token.hesapTipi = dbUser.hesapTipi;
          token.kurulumTamamlandi = dbUser.kurulumTamamlandi;
          token.isletmeId = uyelik?.isletmeId;
        }
      }
      return token;
    },
    session({ session, token }) {
      if (token.id) {
        session.user.id = token.id as string;
      }
      if (token.name) {
        session.user.name = token.name as string;
      }
      if (token.email) {
        session.user.email = token.email as string;
      }
      if (token.isletmeId) {
        session.user.isletmeId = token.isletmeId as string;
      }
      if (token.hesapTipi) {
        session.user.hesapTipi = token.hesapTipi;
      }
      session.user.kurulumTamamlandi = token.kurulumTamamlandi ?? true;
      return session;
    },
  },
});

export { handlers, signIn, signOut };
export const auth = cache(rawAuth);
