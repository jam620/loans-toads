import { cn } from "@/lib/utils";
import {
  ASSET_STATUS_LABELS,
  LOAN_STATUS_LABELS,
  type AssetStatus,
  type LoanStatus,
} from "@/lib/domain";

const ASSET_STYLES: Record<AssetStatus, string> = {
  DISPONIBLE: "bg-green-100 text-green-800",
  PRESTADO: "bg-amber-100 text-amber-800",
  MANTENIMIENTO: "bg-slate-200 text-slate-700",
  BAJA: "bg-slate-100 text-slate-500 line-through",
};

const LOAN_STYLES: Record<LoanStatus, string> = {
  ACTIVO: "bg-amber-100 text-amber-800",
  VENCIDO: "bg-red-100 text-red-800",
  DEVUELTO: "bg-green-100 text-green-800",
};

const base = "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap";

export function AssetStatusBadge({ status }: { status: AssetStatus }) {
  return <span className={cn(base, ASSET_STYLES[status])}>{ASSET_STATUS_LABELS[status]}</span>;
}

export function LoanStatusBadge({ status }: { status: LoanStatus }) {
  return <span className={cn(base, LOAN_STYLES[status])}>{LOAN_STATUS_LABELS[status]}</span>;
}
