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
import { destekModundanCik, kendiAtolyemeDon } from "@/app/admin/actions";
import { cn } from "@/lib/utils";
import { rolKisaEtiketi } from "@/lib/roller";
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
  destekModu?: boolean;
}

export function AppHeader({
  kullaniciAd,
  atolyeVar,
  isAdmin = false,
  rol = null,
  isletmeAd = null,
  sidebarVar = false,
  destekModu = false,
}: AppHeaderProps) {
  const pathname = usePathname() || "";

  const garajAktif = pathname === "/garaj" || pathname.startsWith("/garaj/");
  const profilAktif = pathname === "/profil" || pathname.startsWith("/profil/");
  const loglarAktif = pathname.startsWith("/admin/loglar");
  const adminAktif = pathname === "/admin";
  const adminPanelinde = adminAktif || loglarAktif;

  const logoHref =
    isAdmin && !sidebarVar
      ? "/admin"
      : atolyeVar
      ? "/dashboard"
      : "/garaj";

  const profilHref =
    sidebarVar && !destekModu
      ? "/ayarlar#profil"
      : atolyeVar && !isAdmin
      ? "/ayarlar#profil"
      : "/profil";

  const atolyePaneliButonu = isAdmin ? (
    <form action={kendiAtolyemeDon}>
      <Button
        type="submit"
        size="sm"
        variant="outline"
        className="h-8 text-xs gap-1.5 px-2.5"
      >
        <LayoutDashboard className="h-3.5 w-3.5" />
        <span>Atölye Paneli</span>
      </Button>
    </form>
  ) : (
    <Link href="/dashboard">
      <Button
        size="sm"
        variant="outline"
        className="h-8 text-xs gap-1.5 px-2.5"
      >
        <LayoutDashboard className="h-3.5 w-3.5" />
        <span>Atölye Paneli</span>
      </Button>
    </Link>
  );

  return (
    <header className="h-14 border-b border-zinc-200 dark:border-zinc-800 bg-white/95 dark:bg-zinc-950/95 backdrop-blur-xs sticky top-0 z-20 shrink-0">
      <div
        className={cn(
          "h-full px-4 flex items-center justify-between gap-3",
          !sidebarVar && "max-w-6xl mx-auto"
        )}
      >
        {/* Sol Alan */}
        <div className="flex items-center gap-2.5 min-w-0">
          {sidebarVar && <MobileSidebar rol={rol || "CALISAN"} />}

          <TakoraLogo
            href={logoHref}
            className={cn(sidebarVar && "lg:hidden")}
          />

          {sidebarVar && isletmeAd && (
            <span className="hidden lg:inline text-sm font-semibold text-zinc-900 dark:text-white truncate max-w-[240px]">
              {isletmeAd}
            </span>
          )}

          {adminPanelinde && (
            <Badge variant="warning" className="hidden sm:inline-flex shrink-0">
              {loglarAktif ? "Denetim Logları" : "Süper Admin"}
            </Badge>
          )}
        </div>

        {/* Sağ Alan */}
        <nav className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {adminPanelinde ? (
            <>
              {adminAktif ? (
                <Link href="/admin/loglar">
                  <Button
                    size="sm"
                    variant="ghost"
                    className="h-8 text-xs gap-1.5 px-2.5"
                  >
                    <ScrollText className="h-3.5 w-3.5" />
                    <span>Loglar</span>
                  </Button>
                </Link>
              ) : (
                <Link href="/admin">
                  <Button
                    size="sm"
                    variant="ghost"
                    className="h-8 text-xs gap-1.5 px-2.5"
                  >
                    <ShieldAlert className="h-3.5 w-3.5 text-amber-600" />
                    <span>Admin</span>
                  </Button>
                </Link>
              )}

              {atolyeVar && atolyePaneliButonu}
            </>
          ) : (
            <>
              {!sidebarVar && atolyeVar && atolyePaneliButonu}

              {isAdmin &&
                (destekModu ? (
                  <form action={destekModundanCik}>
                    <Button
                      type="submit"
                      size="sm"
                      variant="outline"
                      className="h-8 text-xs gap-1.5 px-2.5"
                    >
                      <ShieldAlert className="h-3.5 w-3.5 text-amber-600" />
                      <span>Admin</span>
                    </Button>
                  </form>
                ) : (
                  <Link href="/admin">
                    <Button
                      size="sm"
                      variant="outline"
                      className="h-8 text-xs gap-1.5 px-2.5"
                    >
                      <ShieldAlert className="h-3.5 w-3.5 text-amber-600" />
                      <span>Admin</span>
                    </Button>
                  </Link>
                ))}

              {!atolyeVar && !isAdmin && !garajAktif && (
                <Link href="/garaj">
                  <Button
                    size="sm"
                    variant="outline"
                    className="h-8 text-xs gap-1.5 px-2.5"
                  >
                    <Search className="h-3.5 w-3.5" />
                    <span>Garajım</span>
                  </Button>
                </Link>
              )}
            </>
          )}

          {sidebarVar && <BildirimMenu />}

          {sidebarVar ? (
            <Link
              href={profilHref}
              className="hidden sm:inline-flex items-center gap-2 text-sm font-medium text-zinc-900 dark:text-white hover:underline ml-1"
              title="Profilim"
            >
              <span className="truncate max-w-[160px]">{kullaniciAd}</span>
              {rol && (
                <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300 shrink-0">
                  {rolKisaEtiketi(rol)}
                </span>
              )}
            </Link>
          ) : profilAktif ? (
            <span className="hidden sm:inline text-sm font-medium text-zinc-900 dark:text-white truncate max-w-[160px] ml-1">
              {kullaniciAd}
            </span>
          ) : (
            <Link
              href={profilHref}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-zinc-900 dark:text-white hover:underline px-1.5 py-1 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 sm:hover:bg-transparent sm:px-0 sm:py-0 sm:ml-1"
              title="Profilim"
            >
              <User className="h-4 w-4 sm:hidden" />
              <span className="hidden sm:inline truncate max-w-[160px]">
                {kullaniciAd}
              </span>
            </Link>
          )}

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
