import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { effectiveLoanStatus, formatDate, formatDateTime } from "@/lib/domain";
import { AssetStatusBadge, LoanStatusBadge } from "@/components/status-badge";
import { ReturnForm } from "@/components/return-form";
import { Button } from "@/components/ui/button";

export const dynamic = "force-dynamic";

export default async function PrestamoDetallePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  const loan = await prisma.loan.findUnique({
    where: { id },
    include: {
      asset: { include: { category: { select: { name: true } } } },
      borrower: { select: { id: true, fullName: true, idNumber: true } },
      checkoutBy: { select: { name: true } },
      checkinBy: { select: { name: true } },
    },
  });
  if (!loan) notFound();

  const now = new Date();
  const status = effectiveLoanStatus(loan, now);
  const isOpen = loan.status === "ACTIVO";
  const diasVencido = isOpen && loan.dueAt < now ? Math.floor((now.getTime() - loan.dueAt.getTime()) / 86_400_000) : 0;

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <Link href="/prestamos" className="text-sm text-slate-600 underline">
          ← Volver a préstamos
        </Link>
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-2xl font-semibold text-slate-900">{loan.asset.tag} · {loan.asset.name}</h1>
          <LoanStatusBadge status={status} />
        </div>
        {diasVencido > 0 && (
          <p className="rounded-md bg-red-50 p-3 text-sm font-medium text-red-700">
            Vencido hace {diasVencido} día{diasVencido === 1 ? "" : "s"}.
          </p>
        )}
      </div>

      <dl className="grid gap-4 rounded-lg border border-slate-200 bg-white p-5 text-sm sm:grid-cols-2">
        <div>
          <dt className="text-slate-500">Prestatario</dt>
          <dd className="font-medium text-slate-900">
            <Link href={`/prestatarios/${loan.borrower.id}`} className="underline">
              {loan.borrower.fullName}
            </Link>{" "}
            <span className="text-slate-500">({loan.borrower.idNumber})</span>
          </dd>
        </div>
        <div>
          <dt className="text-slate-500">Equipo</dt>
          <dd className="font-medium text-slate-900">
            <Link href={`/equipos/${loan.asset.id}`} className="underline">
              {loan.asset.tag}
            </Link>{" "}
            · {loan.asset.category.name} <AssetStatusBadge status={loan.asset.status} />
          </dd>
        </div>
        <div>
          <dt className="text-slate-500">Entregado</dt>
          <dd className="font-medium text-slate-900">
            {formatDateTime(loan.checkoutAt)} {loan.selfService ? "· registrado por el prestatario (autoservicio)" : `por ${loan.checkoutBy?.name ?? "—"}`}
          </dd>
        </div>
        <div>
          <dt className="text-slate-500">Fecha de devolución</dt>
          <dd className="font-medium text-slate-900">{formatDate(loan.dueAt)}</dd>
        </div>
        <div>
          <dt className="text-slate-500">Condición al entregar</dt>
          <dd className="font-medium text-slate-900">{loan.conditionOut || "—"}</dd>
        </div>
        <div>
          <dt className="text-slate-500">Notas</dt>
          <dd className="font-medium text-slate-900">{loan.notes || "—"}</dd>
        </div>
        {!isOpen && (
          <>
            <div>
              <dt className="text-slate-500">Devuelto</dt>
              <dd className="font-medium text-slate-900">
                {loan.returnedAt ? formatDateTime(loan.returnedAt) : "—"}
                {loan.checkinBy ? ` por ${loan.checkinBy.name}` : ""}
              </dd>
            </div>
            <div>
              <dt className="text-slate-500">Condición al recibir</dt>
              <dd className="font-medium text-slate-900">{loan.conditionIn || "—"}</dd>
            </div>
          </>
        )}
      </dl>

      {isOpen ? (
        <section className="space-y-3 rounded-lg border border-slate-200 bg-white p-5">
          <h2 className="text-lg font-semibold text-slate-900">Registrar devolución</h2>
          <ReturnForm loanId={loan.id} />
        </section>
      ) : (
        <div className="flex gap-2">
          <Button asChild variant="outline">
            <Link href={`/equipos/${loan.asset.id}`}>Ver equipo</Link>
          </Button>
        </div>
      )}
    </div>
  );
}
