import Link from "next/link";
import { LogOut, ShieldAlert, Search, LayoutDashboard, ScrollText, User } from "lucide-react";
import { signOut } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { TakoraLogo } from "./takora-logo";

interface PortalHeaderProps {
  aktifSayfa: "garaj" | "profil" | "admin" | "loglar";
  kullaniciAd: string;
  isAdmin: boolean;
  atolyeVar: boolean;
}

export function PortalHeader({
  aktifSayfa,
  kullaniciAd,
  isAdmin,
  atolyeVar,
}: PortalHeaderProps) {
  return (
    <header className="h-14 border-b border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 sticky top-0 z-20">
      <div className="max-w-6xl mx-auto px-4 h-full flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <TakoraLogo href={isAdmin ? "/admin" : atolyeVar ? "/dashboard" : "/garaj"} />
          <Badge
            variant={aktifSayfa === "admin" || aktifSayfa === "loglar" ? "warning" : "outline"}
            className="hidden sm:inline-flex"
          >
            {aktifSayfa === "garaj"
              ? "Garajım"
              : aktifSayfa === "profil"
              ? "Profilim"
              : aktifSayfa === "loglar"
              ? "Denetim Logları"
              : "Süper Admin"}
          </Badge>
        </div>

        <nav className="flex items-center gap-1.5">
          {atolyeVar && (
            <Link href="/dashboard">
              <Button size="sm" variant="ghost" className="h-8 text-xs gap-1.5">
                <LayoutDashboard className="h-3.5 w-3.5" />
                <span className="hidden md:inline">Atölye Paneli</span>
              </Button>
            </Link>
          )}

          <Link href="/garaj">
            <Button
              size="sm"
              variant={aktifSayfa === "garaj" ? "secondary" : "ghost"}
              className="h-8 text-xs gap-1.5"
            >
              <Search className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Garajım</span>
            </Button>
          </Link>

          <Link href={atolyeVar && !isAdmin ? "/ayarlar#profil" : "/profil"}>
            <Button
              size="sm"
              variant={aktifSayfa === "profil" ? "secondary" : "ghost"}
              className="h-8 text-xs gap-1.5"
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
                  variant={aktifSayfa === "admin" ? "secondary" : "ghost"}
                  className="h-8 text-xs gap-1.5"
                >
                  <ShieldAlert className="h-3.5 w-3.5 text-amber-600" />
                  <span className="hidden sm:inline">Admin</span>
                </Button>
              </Link>
              <Link href="/admin/loglar">
                <Button
                  size="sm"
                  variant={aktifSayfa === "loglar" ? "secondary" : "ghost"}
                  className="h-8 text-xs gap-1.5"
                >
                  <ScrollText className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Loglar</span>
                </Button>
              </Link>
            </>
          )}

          <div className="h-4 w-px bg-zinc-200 dark:bg-zinc-800 mx-1 hidden sm:block" />

          <Link
            href={atolyeVar && !isAdmin ? "/ayarlar#profil" : "/profil"}
            className="hidden sm:inline text-sm font-medium text-zinc-900 dark:text-white max-w-[160px] truncate hover:underline"
          >
            {kullaniciAd}
          </Link>

          <form
            action={async () => {
              "use server";
              await signOut({ redirectTo: "/giris" });
            }}
          >
            <Button variant="ghost" size="icon" type="submit" title="Çıkış yap">
              <LogOut className="h-4 w-4" />
            </Button>
          </form>
        </nav>
      </div>
    </header>
  );
}
