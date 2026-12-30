"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  LogOut,
  ScrollText,
  Search,
  ShieldAlert,
  User,
} from "lucide-react";
import { cikisYap } from "@/app/(app)/actions";
import { cn } from "@/lib/utils";
import { rolEtiketi, rolKisaEtiketi } from "@/lib/roller";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { BildirimMenu } from "./bildirim-menu";
import { MobileSidebar } from "./sidebar";
import { TakoraLogo } from "./takora-logo";

export interface AppHeaderProps {
  kullaniciAd: string;
  atolyeVar: boolean;
  isAdmin?: boolean;
  rol?: string | null;
  isletmeAd?: string | null;
  sidebarVar?: boolean;
}

const ATOLYE_ROTALARI = [
  "/dashboard",
  "/isler",
  "/musteriler",
  "/araclar",
  "/randevular",
  "/borc-defteri",
  "/planlar",
  "/ayarlar",
];

export function AppHeader({
  kullaniciAd,
  atolyeVar,
  isAdmin = false,
  rol = null,
  isletmeAd = null,
  sidebarVar = false,
}: AppHeaderProps) {
  const pathname = usePathname() || "";

  const garajAktif = pathname === "/garaj" || pathname.startsWith("/garaj/");
  const profilAktif = pathname === "/profil" || pathname.startsWith("/profil/");
  const loglarAktif = pathname.startsWith("/admin/loglar");
  const adminAktif = pathname === "/admin";
  const atolyeAktif = ATOLYE_ROTALARI.some(
    (r) => pathname === r || pathname.startsWith(r + "/")
  );

  const logoHref =
    isAdmin && !atolyeVar ? "/admin" : atolyeVar ? "/dashboard" : "/garaj";
  const profilHref = atolyeVar && !isAdmin ? "/ayarlar#profil" : "/profil";

  const rozetMetni =
    adminAktif || loglarAktif
      ? loglarAktif
        ? "Denetim Logları"
        : "Süper Admin"
      : atolyeVar
      ? rolEtiketi(rol)
      : "Araç Sahibi";

  const rozetVaryant =
    adminAktif || loglarAktif
      ? ("warning" as const)
      : ("outline" as const);

  return (
    <header className="h-14 border-b border-zinc-200 dark:border-zinc-800 bg-white/95 dark:bg-zinc-950/95 backdrop-blur-xs sticky top-0 z-20 shrink-0">
      <div
        className={cn(
          "h-full px-4 flex items-center justify-between gap-3",
          !sidebarVar && "max-w-6xl mx-auto"
        )}
      >
        {/* Sol Alan: Mobil Menü (sadece atölye) + Logo + Bağlam/Rol Rozeti */}
        <div className="flex items-center gap-2.5 min-w-0">
          {atolyeVar && (
            <MobileSidebar isAdmin={isAdmin} rol={rol || "CALISAN"} />
          )}

          <TakoraLogo
            href={logoHref}
            className={cn(sidebarVar && "lg:hidden")}
          />

          {sidebarVar && isletmeAd && (
            <span className="hidden lg:inline text-sm font-semibold text-zinc-900 dark:text-white truncate max-w-[220px]">
              {isletmeAd}
            </span>
          )}

          <Badge variant={rozetVaryant} className="hidden sm:inline-flex shrink-0">
            {rozetMetni}
          </Badge>
        </div>

        {/* Sağ Alan: Kullanıcı Tipine Göre Tek Ortak Navigasyon */}
        <nav className="flex items-center gap-1 sm:gap-1.5 shrink-0">
          {atolyeVar && (
            <Link href="/dashboard">
              <Button
                size="sm"
                variant={atolyeAktif ? "secondary" : "ghost"}
                className="h-8 text-xs gap-1.5 px-2.5"
              >
                <LayoutDashboard className="h-3.5 w-3.5" />
                <span className="hidden md:inline">Atölye Paneli</span>
              </Button>
            </Link>
          )}

          <Link href="/garaj">
            <Button
              size="sm"
              variant={garajAktif ? "secondary" : "ghost"}
              className="h-8 text-xs gap-1.5 px-2.5"
            >
              <Search className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">
                {atolyeVar ? "Plaka Sorgula" : "Garajım"}
              </span>
            </Button>
          </Link>

          <Link href={profilHref}>
            <Button
              size="sm"
              variant={profilAktif ? "secondary" : "ghost"}
              className="h-8 text-xs gap-1.5 px-2.5"
            >
              <User className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Profil</span>
            </Button>
          </Link>

          {isAdmin && (
            <>
              <Link href="/admin">
                <Button
                  size="sm"
                  variant={adminAktif ? "secondary" : "ghost"}
                  className="h-8 text-xs gap-1.5 px-2.5"
                >
                  <ShieldAlert className="h-3.5 w-3.5 text-amber-600" />
                  <span className="hidden sm:inline">Admin</span>
                </Button>
              </Link>
              <Link href="/admin/loglar">
                <Button
                  size="sm"
                  variant={loglarAktif ? "secondary" : "ghost"}
                  className="h-8 text-xs gap-1.5 px-2.5"
                >
                  <ScrollText className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Loglar</span>
                </Button>
              </Link>
            </>
          )}

          {atolyeVar && <BildirimMenu />}

          <div className="h-4 w-px bg-zinc-200 dark:bg-zinc-800 mx-1 hidden sm:block" />

          <Link
            href={profilHref}
            className="hidden sm:inline-flex items-center gap-1.5 text-sm font-medium text-zinc-900 dark:text-white max-w-[160px] hover:underline"
            title={atolyeVar ? `${kullaniciAd} (${rolKisaEtiketi(rol)})` : kullaniciAd}
          >
            <span className="truncate">{kullaniciAd}</span>
          </Link>

          <form action={cikisYap}>
            <Button variant="ghost" size="icon" type="submit" title="Çıkış yap">
              <LogOut className="h-4 w-4" />
            </Button>
          </form>
        </nav>
      </div>
    </header>
  );
}
