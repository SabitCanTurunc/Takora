import "next-auth";
import "next-auth/jwt";

declare module "next-auth" {
  interface User {
    isletmeId?: string;
    hesapTipi?: "ATOLYE" | "ARAC_SAHIBI";
  }

  interface Session {
    user: {
      id?: string;
      name?: string | null;
      email?: string | null;
      image?: string | null;
      isletmeId?: string;
      hesapTipi?: "ATOLYE" | "ARAC_SAHIBI";
    };
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    isletmeId?: string;
    hesapTipi?: "ATOLYE" | "ARAC_SAHIBI";
  }
}