import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { BORROWER_TYPE_LABELS, effectiveLoanStatus, formatDate } from "@/lib/domain";
import { LoanStatusBadge } from "@/components/status-badge";
import { ConfirmSubmit } from "@/components/confirm-submit";
import { Button } from "@/components/ui/button";
import { deleteBorrowerAction } from "@/lib/actions/borrowers";

export const dynamic = "force-dynamic";

export default async function PrestatarioDetallePage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const { id } = await params;
  const { error } = await searchParams;

  const borrower = await prisma.borrower.findUnique({
    where: { id },
    include: {
      loans: {
        orderBy: { checkoutAt: "desc" },
        include: { asset: { select: { tag: true, name: true } } },
      },
    },
  });
  if (!borrower) notFound();

  const now = new Date();

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold text-slate-900">{borrower.fullName}</h1>
          <p className="text-sm text-slate-600">
            {borrower.idNumber} · {BORROWER_TYPE_LABELS[borrower.type]}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button asChild size="lg">
            <Link href={`/prestamos/nuevo?borrowerId=${borrower.id}`}>Nuevo préstamo</Link>
          </Button>
          <Button asChild variant="outline" size="lg">
            <Link href={`/prestatarios/${borrower.id}/editar`}>Editar</Link>
          </Button>
        </div>
      </div>

      {error && (
        <p role="alert" className="rounded-md bg-red-50 p-3 text-sm text-red-700">
          {error}
        </p>
      )}

      <dl className="grid gap-4 rounded-lg border border-slate-200 bg-white p-5 text-sm sm:grid-cols-2">
        <div>
          <dt className="text-slate-500">Correo</dt>
          <dd className="font-medium text-slate-900">{borrower.email || "—"}</dd>
        </div>
        <div>
          <dt className="text-slate-500">Teléfono</dt>
          <dd className="font-medium text-slate-900">{borrower.phone || "—"}</dd>
        </div>
        <div className="sm:col-span-2">
          <dt className="text-slate-500">Notas</dt>
          <dd className="font-medium text-slate-900">{borrower.notes || "—"}</dd>
        </div>
      </dl>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold text-slate-900">Historial de préstamos</h2>
        {borrower.loans.length === 0 ? (
          <p className="rounded-lg border border-dashed border-slate-300 p-4 text-sm text-slate-500">Sin préstamos registrados.</p>
        ) : (
          <ul className="space-y-2">
            {borrower.loans.map((loan) => (
              <li key={loan.id}>
                <Link href={`/prestamos/${loan.id}`} className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 bg-white px-4 py-3 hover:bg-slate-50">
                  <div className="min-w-0 text-sm">
                    <p className="truncate font-medium text-slate-900">
                      {loan.asset.tag} · {loan.asset.name}
                    </p>
                    <p className="text-slate-600">
                      Desde {formatDate(loan.checkoutAt)} · {loan.returnedAt ? `devuelto ${formatDate(loan.returnedAt)}` : `vence ${formatDate(loan.dueAt)}`}
                    </p>
                  </div>
                  <LoanStatusBadge status={effectiveLoanStatus(loan, now)} />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="space-y-3 border-t border-slate-200 pt-6">
        <form action={deleteBorrowerAction} className="flex flex-wrap items-center gap-3">
          <input type="hidden" name="id" value={borrower.id} />
          <ConfirmSubmit message={`¿Eliminar a ${borrower.fullName}? Esta acción no se puede deshacer.`}>
            Eliminar prestatario
          </ConfirmSubmit>
          <span className="text-xs text-slate-500">Solo si no tiene préstamos registrados.</span>
        </form>
      </section>
    </div>
  );
}
