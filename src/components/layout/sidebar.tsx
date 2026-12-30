"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  ClipboardList,
  Users,
  Car,
  CalendarClock,
  Settings,
  UserCircle,
  Wallet,
  Crown,
  Search,
  ShieldAlert,
  X,
  Menu,
} from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { finansVeYonetimYetkisi } from "@/lib/roller";
import { TakoraLogo } from "./takora-logo";

export { TakoraLogo };

function getNavItems(rol: string) {
  const yonetimAcik = finansVeYonetimYetkisi(rol);

  return [
    { href: "/dashboard", label: "Genel Bakış", icon: LayoutDashboard, goster: true },
    { href: "/isler", label: "İşler", icon: ClipboardList, goster: true },
    { href: "/musteriler", label: "Müşteriler", icon: Users, goster: true },
    { href: "/araclar", label: "Araçlar", icon: Car, goster: true },
    { href: "/randevular", label: "Randevular", icon: CalendarClock, goster: true },
    { href: "/borc-defteri", label: "Borç Defteri", icon: Wallet, goster: yonetimAcik },
    { href: "/garaj", label: "Plaka Sorgula", icon: Search, goster: true },
    { href: "/planlar", label: "Planlar", icon: Crown, goster: yonetimAcik },
    {
      href: "/ayarlar",
      label: yonetimAcik ? "Ayarlar" : "Profilim",
      icon: yonetimAcik ? Settings : UserCircle,
      goster: true,
    },
  ].filter((item) => item.goster);
}

function NavLink({
  href,
  label,
  icon: Icon,
  onClick,
}: {
  href: string;
  label: string;
  icon: React.ElementType;
  onClick?: () => void;
}) {
  const pathname = usePathname();
  const active = pathname === href || pathname.startsWith(href + "/");
  return (
    <Link
      href={href}
      onClick={onClick}
      className={cn(
        "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
        active
          ? "bg-zinc-900 text-white dark:bg-white dark:text-zinc-900"
          : "text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-white"
      )}
    >
      <Icon className="h-4 w-4 shrink-0" />
      {label}
    </Link>
  );
}

export function Sidebar({
  isAdmin = false,
  rol = "CALISAN",
}: {
  isAdmin?: boolean;
  rol?: string;
}) {
  return (
    <aside className="hidden lg:flex flex-col w-56 shrink-0 border-r border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 h-full">
      <SidebarContent isAdmin={isAdmin} rol={rol} />
    </aside>
  );
}

export function MobileSidebar({
  isAdmin = false,
  rol = "CALISAN",
}: {
  isAdmin?: boolean;
  rol?: string;
}) {
  const [open, setOpen] = useState(false);
  const items = getNavItems(rol);

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="lg:hidden p-2 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800"
        aria-label="Menüyü aç"
      >
        <Menu className="h-5 w-5" />
      </button>

      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-black/40"
            onClick={() => setOpen(false)}
          />
          <div className="absolute left-0 top-0 bottom-0 w-64 bg-white dark:bg-zinc-950 shadow-xl">
            <div className="h-14 px-4 flex items-center justify-between border-b border-zinc-200 dark:border-zinc-800">
              <TakoraLogo />
              <button
                onClick={() => setOpen(false)}
                className="p-1.5 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="p-3 flex flex-col gap-1">
              {items.map((item) => (
                <NavLink
                  key={item.href}
                  href={item.href}
                  label={item.label}
                  icon={item.icon}
                  onClick={() => setOpen(false)}
                />
              ))}
              {isAdmin && (
                <NavLink
                  href="/admin"
                  label="Süper Admin"
                  icon={ShieldAlert}
                  onClick={() => setOpen(false)}
                />
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}

function SidebarContent({
  isAdmin = false,
  rol = "CALISAN",
}: {
  isAdmin?: boolean;
  rol?: string;
}) {
  const items = getNavItems(rol);
  return (
    <>
      <div className="h-14 px-4 flex items-center border-b border-zinc-200 dark:border-zinc-800 shrink-0">
        <TakoraLogo />
      </div>
      <nav className="flex-1 p-3 flex flex-col gap-1 overflow-y-auto">
        {items.map((item) => (
          <NavLink
            key={item.href}
            href={item.href}
            label={item.label}
            icon={item.icon}
          />
        ))}
        {isAdmin && (
          <NavLink href="/admin" label="Süper Admin" icon={ShieldAlert} />
        )}
      </nav>
    </>
  );
}
