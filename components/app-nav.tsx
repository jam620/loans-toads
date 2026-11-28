"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowLeftRight,
  Cpu,
  LayoutDashboard,
  LogOut,
  ShieldCheck,
  UserRound,
  type LucideIcon,
} from "lucide-react";
import { logoutAction } from "@/lib/actions/auth";
import { cn } from "@/lib/utils";

type Item = { href: string; label: string; icon: LucideIcon };

export function AppNav({ userName, isAdmin }: { userName: string; isAdmin: boolean }) {
  const pathname = usePathname();

  const items: Item[] = [
    { href: "/", label: "Inicio", icon: LayoutDashboard },
    { href: "/equipos", label: "Equipos", icon: Cpu },
    { href: "/prestamos", label: "Préstamos", icon: ArrowLeftRight },
    { href: "/prestatarios", label: "Personas", icon: UserRound },
    ...(isAdmin ? [{ href: "/usuarios", label: "Usuarios", icon: ShieldCheck }] : []),
  ];

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  return (
    <>
      {/* Escritorio */}
      <header className="hidden border-b border-slate-200 bg-white md:block">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-6 px-4 py-3">
          <div className="flex items-center gap-6">
            <span className="font-semibold text-slate-900">Préstamos UTP</span>
            <nav className="flex gap-1">
              {items.map(({ href, label, icon: Icon }) => (
                <Link
                  key={href}
                  href={href}
                  className={cn(
                    "flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium",
                    isActive(href) ? "bg-slate-900 text-white" : "text-slate-600 hover:bg-slate-100",
                  )}
                >
                  <Icon className="size-4" />
                  {label}
                </Link>
              ))}
            </nav>
          </div>
          <div className="flex items-center gap-3 text-sm">
            <span className="text-slate-600">{userName}</span>
            <form action={logoutAction}>
              <button
                type="submit"
                className="flex cursor-pointer items-center gap-1.5 rounded-md px-3 py-2 text-slate-700 hover:bg-slate-100"
              >
                <LogOut className="size-4" />
                Salir
              </button>
            </form>
          </div>
        </div>
      </header>

      {/* Móvil: barra superior mínima */}
      <header className="flex items-center justify-between border-b border-slate-200 bg-white px-4 py-3 md:hidden">
        <span className="font-semibold text-slate-900">Préstamos UTP</span>
        <form action={logoutAction}>
          <button
            type="submit"
            aria-label="Cerrar sesión"
            className="cursor-pointer rounded-md p-2 text-slate-700 hover:bg-slate-100"
          >
            <LogOut className="size-5" />
          </button>
        </form>
      </header>

      {/* Móvil: navegación inferior con botones grandes */}
      <nav
        className="fixed inset-x-0 bottom-0 z-10 grid border-t border-slate-200 bg-white md:hidden"
        style={{ gridTemplateColumns: `repeat(${items.length}, minmax(0, 1fr))` }}
      >
        {items.map(({ href, label, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            className={cn(
              "flex flex-col items-center justify-center gap-1 py-2.5 text-[11px] font-medium",
              isActive(href) ? "text-slate-900" : "text-slate-500",
            )}
          >
            <Icon className="size-5" />
            {label}
          </Link>
        ))}
      </nav>
    </>
  );
}
