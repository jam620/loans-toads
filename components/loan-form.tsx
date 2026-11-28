"use client";

import { useActionState, useMemo, useState } from "react";
import Link from "next/link";
import { createLoan } from "@/lib/actions/loans";
import type { FormState } from "@/lib/actions/result";
import { BORROWER_TYPE_LABELS, type BorrowerType } from "@/lib/domain";
import { FormError, FormField } from "@/components/form-field";
import { Input, Textarea } from "@/components/ui/form-controls";
import { SubmitButton } from "@/components/submit-button";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type AssetOption = { id: string; tag: string; name: string; category: string };
type BorrowerOption = { id: string; fullName: string; idNumber: string; type: BorrowerType };

const MAX_RESULTS = 30;

export function LoanForm({
  assets,
  borrowers,
  defaultAssetId,
  defaultBorrowerId,
  defaultDueAt,
}: {
  assets: AssetOption[];
  borrowers: BorrowerOption[];
  defaultAssetId?: string;
  defaultBorrowerId?: string;
  defaultDueAt: string;
}) {
  const [state, formAction] = useActionState(createLoan, {} as FormState);
  const fe = state.fieldErrors ?? {};

  const [assetQuery, setAssetQuery] = useState("");
  const [assetId, setAssetId] = useState(defaultAssetId ?? "");
  const [borrowerQuery, setBorrowerQuery] = useState("");
  const [borrowerId, setBorrowerId] = useState(defaultBorrowerId ?? "");

  const filteredAssets = useMemo(() => {
    const q = assetQuery.trim().toLowerCase();
    return assets
      .filter((a) => !q || a.tag.toLowerCase().includes(q) || a.name.toLowerCase().includes(q) || a.category.toLowerCase().includes(q))
      .slice(0, MAX_RESULTS);
  }, [assets, assetQuery]);

  const filteredBorrowers = useMemo(() => {
    const q = borrowerQuery.trim().toLowerCase();
    return borrowers
      .filter((b) => !q || b.fullName.toLowerCase().includes(q) || b.idNumber.toLowerCase().includes(q))
      .slice(0, MAX_RESULTS);
  }, [borrowers, borrowerQuery]);

  const selectedAsset = assets.find((a) => a.id === assetId);
  const selectedBorrower = borrowers.find((b) => b.id === borrowerId);

  if (assets.length === 0) {
    return (
      <div className="space-y-4 rounded-lg border border-slate-200 bg-white p-6 text-center">
        <p className="text-slate-700">No hay equipos disponibles para prestar en este momento.</p>
        <Button asChild variant="outline">
          <Link href="/equipos">Ver equipos</Link>
        </Button>
      </div>
    );
  }

  return (
    <form action={formAction} className="space-y-6">
      {/* Equipo */}
      <section className="space-y-3">
        <FormField id="assetSearch" label="1. Equipo disponible" error={fe.assetId}>
          <Input
            id="assetSearch"
            type="search"
            placeholder="Buscar por etiqueta, nombre o categoría…"
            value={assetQuery}
            onChange={(e) => setAssetQuery(e.target.value)}
            autoComplete="off"
          />
        </FormField>
        {selectedAsset && (
          <p className="rounded-md bg-green-50 p-3 text-sm text-green-800">
            Seleccionado: <strong>{selectedAsset.tag}</strong> · {selectedAsset.name}
          </p>
        )}
        <ul className="max-h-64 divide-y divide-slate-100 overflow-y-auto rounded-md border border-slate-200 bg-white">
          {filteredAssets.length === 0 && <li className="p-3 text-sm text-slate-500">Sin resultados.</li>}
          {filteredAssets.map((a) => (
            <li key={a.id}>
              <button
                type="button"
                onClick={() => setAssetId(a.id)}
                aria-pressed={assetId === a.id}
                className={cn(
                  "flex w-full cursor-pointer flex-col items-start px-3 py-2.5 text-left hover:bg-slate-50",
                  assetId === a.id && "bg-slate-100",
                )}
              >
                <span className="font-medium text-slate-900">{a.tag}</span>
                <span className="text-sm text-slate-600">
                  {a.name} · {a.category}
                </span>
              </button>
            </li>
          ))}
        </ul>
        <input type="hidden" name="assetId" value={assetId} />
      </section>

      {/* Prestatario */}
      <section className="space-y-3">
        <FormField id="borrowerSearch" label="2. Prestatario" error={fe.borrowerId}>
          <Input
            id="borrowerSearch"
            type="search"
            placeholder="Buscar por nombre o cédula…"
            value={borrowerQuery}
            onChange={(e) => setBorrowerQuery(e.target.value)}
            autoComplete="off"
          />
        </FormField>
        {selectedBorrower && (
          <p className="rounded-md bg-green-50 p-3 text-sm text-green-800">
            Seleccionado: <strong>{selectedBorrower.fullName}</strong> · {selectedBorrower.idNumber}
          </p>
        )}
        <ul className="max-h-64 divide-y divide-slate-100 overflow-y-auto rounded-md border border-slate-200 bg-white">
          {filteredBorrowers.length === 0 && <li className="p-3 text-sm text-slate-500">Sin resultados.</li>}
          {filteredBorrowers.map((b) => (
            <li key={b.id}>
              <button
                type="button"
                onClick={() => setBorrowerId(b.id)}
                aria-pressed={borrowerId === b.id}
                className={cn(
                  "flex w-full cursor-pointer flex-col items-start px-3 py-2.5 text-left hover:bg-slate-50",
                  borrowerId === b.id && "bg-slate-100",
                )}
              >
                <span className="font-medium text-slate-900">{b.fullName}</span>
                <span className="text-sm text-slate-600">
                  {b.idNumber} · {BORROWER_TYPE_LABELS[b.type]}
                </span>
              </button>
            </li>
          ))}
        </ul>
        <input type="hidden" name="borrowerId" value={borrowerId} />
        <p className="text-sm text-slate-600">
          ¿No aparece? <Link href="/prestatarios/nuevo" className="font-medium underline">Crear prestatario</Link>
        </p>
      </section>

      {/* Fechas y condición */}
      <div className="grid gap-5 sm:grid-cols-2">
        <FormField id="dueAt" label="Fecha de devolución" error={fe.dueAt} hint="Por defecto, dentro de 7 días">
          <Input id="dueAt" name="dueAt" type="date" defaultValue={defaultDueAt} min={defaultDueAt} required />
        </FormField>
        <FormField id="conditionOut" label="Condición al entregar" error={fe.conditionOut}>
          <Input id="conditionOut" name="conditionOut" placeholder="Ej. Buen estado, con fuente" />
        </FormField>
      </div>

      <FormField id="notes" label="Notas (opcional)" error={fe.notes}>
        <Textarea id="notes" name="notes" />
      </FormField>

      <FormError message={state.error} />

      <SubmitButton size="lg" className="w-full" pendingText="Registrando…" disabled={!assetId || !borrowerId}>
        Registrar préstamo
      </SubmitButton>
    </form>
  );
}
