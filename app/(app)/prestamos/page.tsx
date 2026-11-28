import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { endOfDayBogota, startOfDayBogota } from "@/lib/domain";
import { LoanRow } from "@/components/loan-row";
import { Button } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/form-controls";
import { Plus } from "lucide-react";
import type { Prisma } from "@prisma/client";

export const dynamic = "force-dynamic";

const ESTADOS = ["ACTIVO", "VENCIDO", "DEVUELTO"] as const;
type Estado = (typeof ESTADOS)[number];
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

export default async function PrestamosPage({
  searchParams,
}: {
  searchParams: Promise<{ estado?: string; desde?: string; hasta?: string }>;
}) {
  const { estado = "", desde = "", hasta = "" } = await searchParams;
  const now = new Date();

  const where: Prisma.LoanWhereInput = {};
  const estadoValido = ESTADOS.includes(estado as Estado) ? (estado as Estado) : "";

  // VENCIDO y ACTIVO se derivan de dueAt; ambos son status ACTIVO en la BD.
  if (estadoValido === "VENCIDO") {
    where.status = "ACTIVO";
    where.dueAt = { lt: now };
  } else if (estadoValido === "ACTIVO") {
    where.status = "ACTIVO";
    where.dueAt = { gte: now };
  } else if (estadoValido === "DEVUELTO") {
    where.status = "DEVUELTO";
  }

  const checkoutAt: Prisma.DateTimeFilter = {};
  if (ISO_DATE.test(desde)) checkoutAt.gte = startOfDayBogota(desde);
  if (ISO_DATE.test(hasta)) checkoutAt.lte = endOfDayBogota(hasta);
  if (Object.keys(checkoutAt).length > 0) where.checkoutAt = checkoutAt;

  const loans = await prisma.loan.findMany({
    where,
    orderBy: [{ status: "asc" }, { dueAt: "asc" }],
    take: 200,
    select: {
      id: true,
      dueAt: true,
      checkoutAt: true,
      status: true,
      asset: { select: { tag: true, name: true } },
      borrower: { select: { fullName: true } },
    },
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-2xl font-semibold text-slate-900">Préstamos</h1>
        <Button asChild size="lg">
          <Link href="/prestamos/nuevo">
            <Plus className="size-4" /> Nuevo préstamo
          </Link>
        </Button>
      </div>

      <form className="grid gap-3 rounded-lg border border-slate-200 bg-white p-4 sm:grid-cols-[1fr_1fr_1fr_auto]">
        <Select name="estado" defaultValue={estadoValido} aria-label="Filtrar por estado">
          <option value="">Todos los estados</option>
          <option value="ACTIVO">Activos (en plazo)</option>
          <option value="VENCIDO">Vencidos</option>
          <option value="DEVUELTO">Devueltos</option>
        </Select>
        <div className="space-y-1">
          <label htmlFor="desde" className="text-xs text-slate-500">Entregado desde</label>
          <Input id="desde" type="date" name="desde" defaultValue={ISO_DATE.test(desde) ? desde : ""} />
        </div>
        <div className="space-y-1">
          <label htmlFor="hasta" className="text-xs text-slate-500">Entregado hasta</label>
          <Input id="hasta" type="date" name="hasta" defaultValue={ISO_DATE.test(hasta) ? hasta : ""} />
        </div>
        <Button type="submit" variant="secondary" className="self-end">
          Filtrar
        </Button>
      </form>

      <p className="text-sm text-slate-600">
        {loans.length} préstamo{loans.length === 1 ? "" : "s"}
        {loans.length === 200 ? " (se muestran los primeros 200)" : ""}
      </p>

      {loans.length === 0 ? (
        <p className="rounded-lg border border-dashed border-slate-300 p-6 text-center text-sm text-slate-500">No hay préstamos con esos filtros.</p>
      ) : (
        <ul className="space-y-2">
          {loans.map((loan) => (
            <LoanRow key={loan.id} loan={loan} now={now} />
          ))}
        </ul>
      )}
    </div>
  );
}
