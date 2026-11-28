"use client";

import { useActionState, useMemo, useState } from "react";
import { selfServiceLoanAction } from "@/lib/actions/self-service";
import type { FormState } from "@/lib/actions/result";
import { MAX_ITEMS_PER_REQUEST } from "@/lib/domain";
import { FormError, FormField } from "@/components/form-field";
import { Input } from "@/components/ui/form-controls";
import { SubmitButton } from "@/components/submit-button";
import { cn } from "@/lib/utils";

type AssetOption = { id: string; tag: string; name: string; category: string };

export function SelfServiceForm({ assets }: { assets: AssetOption[] }) {
  const [state, formAction] = useActionState(selfServiceLoanAction, {} as FormState);
  const [selected, setSelected] = useState<string[]>([]);
  const [query, setQuery] = useState("");
  const fe = state.fieldErrors ?? {};

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return assets.filter(
      (a) => !q || a.tag.toLowerCase().includes(q) || a.name.toLowerCase().includes(q) || a.category.toLowerCase().includes(q),
    );
  }, [assets, query]);

  const toggle = (id: string) => {
    setSelected((current) => {
      if (current.includes(id)) return current.filter((x) => x !== id);
      if (current.length >= MAX_ITEMS_PER_REQUEST) return current;
      return [...current, id];
    });
  };

  if (state.ok) {
    return (
      <div className="space-y-4 rounded-lg border border-green-200 bg-green-50 p-6 text-center">
        <p className="text-green-900">{state.message}</p>
        <p className="text-sm text-green-800">Presenta esta confirmación al personal al recoger los equipos.</p>
      </div>
    );
  }

  return (
    <form action={formAction} className="space-y-6">
      <FormField id="idNumber" label="Tu cédula o carné" error={fe.idNumber}>
        <Input id="idNumber" name="idNumber" inputMode="text" autoComplete="off" required />
      </FormField>

      <section className="space-y-3">
        <div className="flex items-end justify-between gap-3">
          <div>
            <h2 className="text-sm font-medium text-slate-800">Equipos disponibles</h2>
            <p className="text-xs text-slate-500">Elige hasta {MAX_ITEMS_PER_REQUEST} · seleccionados: {selected.length}</p>
          </div>
        </div>
        <Input type="search" placeholder="Buscar por etiqueta, nombre o categoría…" value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Buscar equipo" />
        {visible.length === 0 ? (
          <p className="rounded-md border border-dashed border-slate-300 p-4 text-sm text-slate-500">No hay equipos disponibles con esa búsqueda.</p>
        ) : (
          <ul className="max-h-80 divide-y divide-slate-100 overflow-y-auto rounded-md border border-slate-200 bg-white">
            {visible.map((a) => {
              const isSelected = selected.includes(a.id);
              const blocked = !isSelected && selected.length >= MAX_ITEMS_PER_REQUEST;
              return (
                <li key={a.id}>
                  <label className={cn("flex cursor-pointer items-start gap-3 px-3 py-3", blocked && "cursor-not-allowed opacity-50")}>
                    <input
                      type="checkbox"
                      name="assetId"
                      value={a.id}
                      checked={isSelected}
                      disabled={blocked}
                      onChange={() => toggle(a.id)}
                      className="mt-1 size-4"
                    />
                    <span className="min-w-0">
                      <span className="block font-medium text-slate-900">{a.tag}</span>
                      <span className="block text-sm text-slate-600">
                        {a.name} · {a.category}
                      </span>
                    </span>
                  </label>
                </li>
              );
            })}
          </ul>
        )}
        {fe.assetId && <p role="alert" className="text-sm text-red-600">{fe.assetId}</p>}
      </section>

      <FormError message={state.error} />

      <SubmitButton size="lg" className="w-full" pendingText="Registrando…" disabled={selected.length === 0}>
        Registrar mi préstamo
      </SubmitButton>
    </form>
  );
}
