"use client";

import { useActionState } from "react";
import { createAsset, updateAsset } from "@/lib/actions/assets";
import type { FormState } from "@/lib/actions/result";
import { ASSET_STATUS_LABELS, type AssetStatus } from "@/lib/domain";
import { FormError, FormField } from "@/components/form-field";
import { Input, Select, Textarea } from "@/components/ui/form-controls";
import { SubmitButton } from "@/components/submit-button";
import { Button } from "@/components/ui/button";
import Link from "next/link";

type AssetValues = {
  id: string;
  tag: string;
  name: string;
  categoryId: string;
  model: string | null;
  serialNumber: string | null;
  location: string | null;
  notes: string | null;
  status: AssetStatus;
};

export function AssetForm({
  categories,
  asset,
}: {
  categories: { id: string; name: string }[];
  asset?: AssetValues;
}) {
  const action = asset ? updateAsset.bind(null, asset.id) : createAsset;
  const [state, formAction] = useActionState(action, {} as FormState);
  const fe = state.fieldErrors ?? {};
  const isLoanedOut = asset?.status === "PRESTADO";

  return (
    <form action={formAction} className="space-y-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <FormField id="tag" label="Etiqueta única" error={fe.tag} hint="Ej. UTP-RPI4-003">
          <Input id="tag" name="tag" defaultValue={asset?.tag} required aria-invalid={!!fe.tag} />
        </FormField>
        <div className="space-y-3 sm:col-span-2">
          <FormField id="categoryId" label="Categoría" error={fe.categoryId}>
            <Select id="categoryId" name="categoryId" defaultValue={asset?.categoryId ?? ""} aria-invalid={!!fe.categoryId}>
              <option value="">Selecciona una existente…</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </Select>
          </FormField>
          <FormField
            id="newCategoryName"
            label="…o crea una nueva"
            error={fe.newCategoryName}
            hint="Ej. Flipper Zero, ESP32, Cámara. Si escribes una nueva, se usa esa."
          >
            <Input id="newCategoryName" name="newCategoryName" placeholder="Nombre de la nueva categoría" />
          </FormField>
        </div>
      </div>

      <FormField id="name" label="Nombre" error={fe.name}>
        <Input id="name" name="name" defaultValue={asset?.name} required aria-invalid={!!fe.name} />
      </FormField>

      <div className="grid gap-5 sm:grid-cols-2">
        <FormField id="model" label="Modelo" error={fe.model}>
          <Input id="model" name="model" defaultValue={asset?.model ?? ""} />
        </FormField>
        <FormField id="serialNumber" label="Número de serie" error={fe.serialNumber}>
          <Input id="serialNumber" name="serialNumber" defaultValue={asset?.serialNumber ?? ""} />
        </FormField>
        <FormField id="location" label="Ubicación (estante / gabinete)" error={fe.location}>
          <Input id="location" name="location" defaultValue={asset?.location ?? ""} />
        </FormField>
        <FormField
          id="status"
          label="Estado"
          hint={isLoanedOut ? "Cambia solo al registrar la devolución." : undefined}
          error={fe.status}
        >
          {isLoanedOut ? (
            <Input id="status" value={ASSET_STATUS_LABELS.PRESTADO} disabled readOnly />
          ) : (
            <Select id="status" name="status" defaultValue={asset?.status === "PRESTADO" ? "DISPONIBLE" : asset?.status ?? "DISPONIBLE"}>
              <option value="DISPONIBLE">{ASSET_STATUS_LABELS.DISPONIBLE}</option>
              <option value="MANTENIMIENTO">{ASSET_STATUS_LABELS.MANTENIMIENTO}</option>
              <option value="BAJA">{ASSET_STATUS_LABELS.BAJA}</option>
            </Select>
          )}
        </FormField>
      </div>

      <FormField id="notes" label="Notas" error={fe.notes}>
        <Textarea id="notes" name="notes" defaultValue={asset?.notes ?? ""} />
      </FormField>

      <FormError message={state.error} />

      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <Button variant="outline" size="lg" asChild>
          <Link href={asset ? `/equipos/${asset.id}` : "/equipos"}>Cancelar</Link>
        </Button>
        <SubmitButton size="lg">{asset ? "Guardar cambios" : "Crear equipo"}</SubmitButton>
      </div>
    </form>
  );
}
