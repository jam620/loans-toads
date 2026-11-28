import Link from "next/link";
import { effectiveLoanStatus, formatDate } from "@/lib/domain";
import { LoanStatusBadge } from "@/components/status-badge";

export type LoanRowData = {
  id: string;
  dueAt: Date;
  checkoutAt: Date;
  status: "ACTIVO" | "DEVUELTO" | "VENCIDO";
  asset: { tag: string; name: string };
  borrower: { fullName: string };
};

/** Fila de préstamo: tocable en móvil, con estado derivado (VENCIDO) y fecha de devolución. */
export function LoanRow({ loan, now }: { loan: LoanRowData; now: Date }) {
  const status = effectiveLoanStatus(loan, now);
  return (
    <li>
      <Link
        href={`/prestamos/${loan.id}`}
        className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 bg-white px-4 py-3 hover:bg-slate-50"
      >
        <div className="min-w-0 space-y-0.5">
          <p className="truncate font-medium text-slate-900">
            {loan.asset.tag} · {loan.asset.name}
          </p>
          <p className="truncate text-sm text-slate-600">
            {loan.borrower.fullName} · Devolver el {formatDate(loan.dueAt)}
          </p>
        </div>
        <LoanStatusBadge status={status} />
      </Link>
    </li>
  );
}
