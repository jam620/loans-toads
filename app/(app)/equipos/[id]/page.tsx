import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { formatDate, effectiveLoanStatus } from "@/lib/domain";
import { AssetStatusBadge, LoanStatusBadge } from "@/components/status-badge";
import { ConfirmSubmit } from "@/components/confirm-submit";
import { Button } from "@/components/ui/button";
import { deleteAssetAction } from "@/lib/actions/assets";

export const dynamic = "force-dynamic";

export default async function EquipoDetallePage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const { id } = await params;
  const { error } = await searchParams;

  const asset = await prisma.asset.findUnique({
    where: { id },
    include: {
      category: { select: { name: true } },
      loans: {
        orderBy: { checkoutAt: "desc" },
        include: { borrower: { select: { id: true, fullName: true } } },
      },
    },
  });
  if (!asset) notFound();

  const now = new Date();
  const activeLoan = asset.loans.find((l) => l.status === "ACTIVO");

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-2">
          <p className="text-sm font-mono text-slate-500">{asset.tag}</p>
          <h1 className="text-2xl font-semibold text-slate-900">{asset.name}</h1>
          <AssetStatusBadge status={asset.status} />
        </div>
        <div className="flex flex-wrap gap-2">
          {asset.status === "DISPONIBLE" && (
            <Button asChild size="lg">
              <Link href={`/prestamos/nuevo?assetId=${asset.id}`}>Prestar</Link>
            </Button>
          )}
          {activeLoan && (
            <Button asChild size="lg">
              <Link href={`/prestamos/${activeLoan.id}`}>Ver préstamo / devolver</Link>
            </Button>
          )}
          <Button asChild variant="outline" size="lg">
            <Link href={`/equipos/${asset.id}/editar`}>Editar</Link>
          </Button>
        </div>
      </div>

      {error && (
        <p role="alert" className="rounded-md bg-red-50 p-3 text-sm text-red-700">
          {error}
        </p>
      )}

      <dl className="grid gap-4 rounded-lg border border-slate-200 bg-white p-5 text-sm sm:grid-cols-2">
        <Dato label="Categoría" value={asset.category.name} />
        <Dato label="Modelo" value={asset.model} />
        <Dato label="Número de serie" value={asset.serialNumber} />
        <Dato label="Ubicación" value={asset.location} />
        <Dato label="Registrado" value={formatDate(asset.createdAt)} />
        <Dato label="Notas" value={asset.notes} wide />
      </dl>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold text-slate-900">Historial de préstamos</h2>
        {asset.loans.length === 0 ? (
          <p className="rounded-lg border border-dashed border-slate-300 p-4 text-sm text-slate-500">Este equipo aún no tiene préstamos.</p>
        ) : (
          <ul className="space-y-2">
            {asset.loans.map((loan) => (
              <li key={loan.id}>
                <Link href={`/prestamos/${loan.id}`} className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 bg-white px-4 py-3 hover:bg-slate-50">
                  <div className="min-w-0 text-sm">
                    <p className="truncate font-medium text-slate-900">{loan.borrower.fullName}</p>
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
        <h2 className="text-sm font-medium text-slate-700">Zona de eliminación</h2>
        <form action={deleteAssetAction} className="flex flex-wrap items-center gap-3">
          <input type="hidden" name="id" value={asset.id} />
          <ConfirmSubmit message={`¿Eliminar el equipo ${asset.tag}? Esta acción no se puede deshacer.`}>
            Eliminar equipo
          </ConfirmSubmit>
          <span className="text-xs text-slate-500">
            Solo si no tiene préstamos. Si tiene historial, márcalo como «De baja».
          </span>
        </form>
      </section>

    </div>
  );
}

function Dato({ label, value, wide }: { label: string; value: string | null | undefined; wide?: boolean }) {
  return (
    <div className={wide ? "sm:col-span-2" : undefined}>
      <dt className="text-slate-500">{label}</dt>
      <dd className="font-medium text-slate-900">{value || "—"}</dd>
    </div>
  );
}
