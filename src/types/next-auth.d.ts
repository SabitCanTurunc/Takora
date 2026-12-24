import "next-auth";
import "next-auth/jwt";

declare module "next-auth" {
  interface User {
    isletmeId?: string;
    hesapTipi?: "ATOLYE" | "ARAC_SAHIBI";
    kurulumTamamlandi?: boolean;
  }

  interface Session {
    user: {
      id?: string;
      name?: string | null;
      email?: string | null;
      image?: string | null;
      isletmeId?: string;
      hesapTipi?: "ATOLYE" | "ARAC_SAHIBI";
      kurulumTamamlandi?: boolean;
    };
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    isletmeId?: string;
    hesapTipi?: "ATOLYE" | "ARAC_SAHIBI";
    kurulumTamamlandi?: boolean;
  }
}
