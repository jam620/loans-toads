import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { Button } from "@/components/ui/button";
import { LoanRow } from "@/components/loan-row";
import { ArrowRight, Plus } from "lucide-react";

export const dynamic = "force-dynamic";

function Kpi({ label, value, tone, hint }: { label: string; value: number; tone: string; hint?: string }) {
  return (
    <div className={`rounded-lg border p-4 ${tone}`}>
      <p className="text-sm font-medium opacity-80">{label}</p>
      <p className="mt-1 text-3xl font-semibold tabular-nums">{value}</p>
      {hint && <p className="mt-1 text-xs opacity-70">{hint}</p>}
    </div>
  );
}

export default async function DashboardPage() {
  const now = new Date();

  const [disponibles, prestados, activos, vencidos, listaVencidos, listaActivos] = await Promise.all([
    prisma.asset.count({ where: { status: "DISPONIBLE" } }),
    prisma.asset.count({ where: { status: "PRESTADO" } }),
    prisma.loan.count({ where: { status: "ACTIVO" } }),
    prisma.loan.count({ where: { status: "ACTIVO", dueAt: { lt: now } } }),
    prisma.loan.findMany({
      where: { status: "ACTIVO", dueAt: { lt: now } },
      orderBy: { dueAt: "asc" },
      take: 10,
      select: {
        id: true,
        dueAt: true,
        checkoutAt: true,
        status: true,
        asset: { select: { tag: true, name: true } },
        borrower: { select: { fullName: true } },
      },
    }),
    prisma.loan.findMany({
      where: { status: "ACTIVO", dueAt: { gte: now } },
      orderBy: { dueAt: "asc" },
      take: 10,
      select: {
        id: true,
        dueAt: true,
        checkoutAt: true,
        status: true,
        asset: { select: { tag: true, name: true } },
        borrower: { select: { fullName: true } },
      },
    }),
  ]);

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-2xl font-semibold text-slate-900">Inicio</h1>
        <div className="flex gap-2">
          <Button asChild size="lg" className="flex-1 sm:flex-none">
            <Link href="/prestamos/nuevo">
              <Plus className="size-4" /> Nuevo préstamo
            </Link>
          </Button>
        </div>
      </div>

      <section className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Kpi label="Disponibles" value={disponibles} tone="border-green-200 bg-green-50 text-green-900" />
        <Kpi label="Prestados" value={prestados} tone="border-amber-200 bg-amber-50 text-amber-900" />
        <Kpi label="Préstamos activos" value={activos} tone="border-slate-200 bg-white text-slate-900" hint="Incluye vencidos" />
        <Kpi label="Vencidos" value={vencidos} tone="border-red-200 bg-red-50 text-red-900" />
      </section>

      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-red-700">Vencidos</h2>
          {vencidos > 10 && (
            <Link href="/prestamos?estado=VENCIDO" className="flex items-center gap-1 text-sm font-medium text-slate-700 underline">
              Ver todos ({vencidos}) <ArrowRight className="size-3.5" />
            </Link>
          )}
        </div>
        {listaVencidos.length === 0 ? (
          <p className="rounded-lg border border-dashed border-slate-300 p-4 text-sm text-slate-500">No hay préstamos vencidos.</p>
        ) : (
          <ul className="space-y-2">
            {listaVencidos.map((loan) => (
              <LoanRow key={loan.id} loan={loan} now={now} />
            ))}
          </ul>
        )}
      </section>

      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-slate-900">Préstamos activos</h2>
          <Link href="/prestamos?estado=ACTIVO" className="flex items-center gap-1 text-sm font-medium text-slate-700 underline">
            Ver todos <ArrowRight className="size-3.5" />
          </Link>
        </div>
        {listaActivos.length === 0 ? (
          <p className="rounded-lg border border-dashed border-slate-300 p-4 text-sm text-slate-500">No hay préstamos activos.</p>
        ) : (
          <ul className="space-y-2">
            {listaActivos.map((loan) => (
              <LoanRow key={loan.id} loan={loan} now={now} />
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
