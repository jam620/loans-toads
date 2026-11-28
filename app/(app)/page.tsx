import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { Button } from "@/components/ui/button";
import { LoanRow } from "@/components/loan-row";
import { formatDate } from "@/lib/domain";
import { ArrowRight, Plus } from "lucide-react";

export const dynamic = "force-dynamic";

type ActiveLoan = {
  id: string;
  dueAt: Date;
  checkoutAt: Date;
  asset: { tag: string; name: string };
  borrower: { id: string; fullName: string };
};

/** Agrupa préstamos activos por prestatario, del que más equipos tiene al que menos. */
function groupByBorrower(loans: ActiveLoan[]) {
  const map = new Map<string, { id: string; fullName: string; loans: ActiveLoan[] }>();
  for (const loan of loans) {
    const group = map.get(loan.borrower.id) ?? { id: loan.borrower.id, fullName: loan.borrower.fullName, loans: [] };
    group.loans.push(loan);
    map.set(loan.borrower.id, group);
  }
  return [...map.values()].sort(
    (a, b) => b.loans.length - a.loans.length || a.fullName.localeCompare(b.fullName, "es"),
  );
}

function diasDesde(date: Date, now: Date): number {
  return Math.floor((now.getTime() - date.getTime()) / 86_400_000);
}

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

  const [disponibles, prestados, activos, vencidos, listaVencidos, listaActivos, todosActivos] = await Promise.all([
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
    prisma.loan.findMany({
      where: { status: "ACTIVO" },
      orderBy: { checkoutAt: "asc" },
      select: {
        id: true,
        dueAt: true,
        checkoutAt: true,
        asset: { select: { tag: true, name: true } },
        borrower: { select: { id: true, fullName: true } },
      },
    }),
  ]);

  const grupos = groupByBorrower(todosActivos);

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
        <h2 className="text-lg font-semibold text-slate-900">Quién tiene equipos prestados</h2>
        {grupos.length === 0 ? (
          <p className="rounded-lg border border-dashed border-slate-300 p-4 text-sm text-slate-500">Nadie tiene equipos prestados.</p>
        ) : (
          <ul className="space-y-3">
            {grupos.slice(0, 10).map((g) => (
              <li key={g.id} className="rounded-lg border border-slate-200 bg-white p-4">
                <div className="flex items-center justify-between gap-3">
                  <Link href={`/prestatarios/${g.id}`} className="font-medium text-slate-900 hover:underline">
                    {g.fullName}
                  </Link>
                  <span className="shrink-0 rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-800">
                    {g.loans.length} equipo{g.loans.length === 1 ? "" : "s"}
                  </span>
                </div>
                <ul className="mt-3 divide-y divide-slate-100">
                  {g.loans.map((loan) => {
                    const dias = diasDesde(loan.checkoutAt, now);
                    const vencido = loan.dueAt < now;
                    return (
                      <li key={loan.id} className="flex items-center justify-between gap-3 py-2 text-sm">
                        <Link href={`/prestamos/${loan.id}`} className="min-w-0 truncate text-slate-800 hover:underline">
                          {loan.asset.tag} · {loan.asset.name}
                        </Link>
                        <span className={vencido ? "shrink-0 font-medium text-red-700" : "shrink-0 text-slate-600"}>
                          desde {formatDate(loan.checkoutAt)} ·{" "}
                          {dias === 0 ? "hoy" : `hace ${dias} día${dias === 1 ? "" : "s"}`}
                          {vencido ? " · vencido" : ""}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              </li>
            ))}
          </ul>
        )}
        {grupos.length > 10 && (
          <p className="text-sm text-slate-600">Mostrando 10 de {grupos.length} prestatarios con equipos prestados.</p>
        )}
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
