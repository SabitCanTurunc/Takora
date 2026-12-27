"use client";

import Link from "next/link";
import { Session } from "next-auth";
import { MobileSidebar, TakoraLogo } from "./sidebar";
import { Button } from "@/components/ui/button";
import { LogOut, ShieldAlert } from "lucide-react";
import { cikisYap } from "@/app/(app)/actions";
import { rolKisaEtiketi } from "@/lib/roller";
import { BildirimMenu } from "./bildirim-menu";

interface TopbarProps {
  session: Session | null;
  isAdmin?: boolean;
  rol?: string;
}

export function Topbar({ session, isAdmin = false, rol = "CALISAN" }: TopbarProps) {
  return (
    <header className="h-14 border-b border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 flex items-center px-4 gap-3 shrink-0">
      <div className="flex items-center gap-2 lg:hidden">
        <MobileSidebar isAdmin={isAdmin} rol={rol} />
        <TakoraLogo />
      </div>

      <div className="flex-1" />

      <div className="flex items-center gap-2">
        {isAdmin && (
          <Link href="/admin">
            <Button variant="outline" size="sm" className="h-8 text-xs gap-1.5">
              <ShieldAlert className="h-3.5 w-3.5 text-amber-600" />
              Admin
            </Button>
          </Link>
        )}
        {session?.user && <BildirimMenu />}
        {session?.user && (
          <div className="flex items-center gap-2">
            <Link
              href="/ayarlar#profil"
              className="flex items-center gap-2 text-sm font-medium text-zinc-900 dark:text-white hover:underline"
              title="Profilim"
            >
              <span className="hidden sm:inline leading-none">
                {session.user.name || session.user.email}
              </span>
              <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
                {rolKisaEtiketi(rol)}
              </span>
            </Link>
            <form action={cikisYap}>
              <Button variant="ghost" size="icon" type="submit" title="Çıkış yap">
                <LogOut className="h-4 w-4" />
              </Button>
            </form>
          </div>
        )}
      </div>
    </header>
  );
}
