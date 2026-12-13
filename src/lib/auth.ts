import { cache } from "react";
import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { z } from "zod";
import bcrypt from "bcryptjs";

import { db } from "@/prisma/db";
import { logYaz } from "@/lib/audit";

const { handlers, auth: rawAuth, signIn, signOut } = NextAuth({
  trustHost: true,
  session: { strategy: "jwt" },
  pages: {
    signIn: "/giris",
    error: "/giris",
  },
  providers: [
    Credentials({
      name: "E-posta ve Şifre",
      credentials: {
        email: { label: "E-posta", type: "email" },
        password: { label: "Şifre", type: "password" },
      },
      async authorize(credentials) {
        const parsed = z
          .object({
            email: z.string().email(),
            password: z.string().min(6),
          })
          .safeParse(credentials);

        if (!parsed.success) return null;

        const user = await db.orm.public.User.where({
          email: parsed.data.email,
        }).first();

        if (!user || !user.passwordHash) return null;
        if (user.silinmeTalepTarihi) return null;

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
        };
      },
    }),
  ],
  callbacks: {
    jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.name = user.name;
        token.email = user.email;
        token.isletmeId = user.isletmeId;
        token.hesapTipi = user.hesapTipi;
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
      return session;
    },
  },
});

export { handlers, signIn, signOut };
export const auth = cache(rawAuth);