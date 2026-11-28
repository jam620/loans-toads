"use client";

import { useActionState } from "react";
import Link from "next/link";
import { createBorrower, updateBorrower } from "@/lib/actions/borrowers";
import type { FormState } from "@/lib/actions/result";
import { BORROWER_TYPE_LABELS, type BorrowerType } from "@/lib/domain";
import { FormError, FormField } from "@/components/form-field";
import { Input, Select, Textarea } from "@/components/ui/form-controls";
import { SubmitButton } from "@/components/submit-button";
import { Button } from "@/components/ui/button";

type BorrowerValues = {
  id: string;
  fullName: string;
  idNumber: string;
  type: BorrowerType;
  email: string | null;
  phone: string | null;
  notes: string | null;
};

export function BorrowerForm({ borrower }: { borrower?: BorrowerValues }) {
  const action = borrower ? updateBorrower.bind(null, borrower.id) : createBorrower;
  const [state, formAction] = useActionState(action, {} as FormState);
  const fe = state.fieldErrors ?? {};

  return (
    <form action={formAction} className="space-y-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <FormField id="fullName" label="Nombre completo" error={fe.fullName}>
          <Input id="fullName" name="fullName" defaultValue={borrower?.fullName} required />
        </FormField>
        <FormField
          id="idNumber"
          label="Cédula, carné o pasaporte"
          error={fe.idNumber}
          hint="Cédula: 8-123-456 · Carné de estudiante: solo números · Pasaporte: letras y números"
        >
          <Input id="idNumber" name="idNumber" defaultValue={borrower?.idNumber} required />
        </FormField>
        <FormField id="type" label="Tipo" error={fe.type}>
          <Select id="type" name="type" defaultValue={borrower?.type ?? "ESTUDIANTE"}>
            {(Object.keys(BORROWER_TYPE_LABELS) as BorrowerType[]).map((t) => (
              <option key={t} value={t}>
                {BORROWER_TYPE_LABELS[t]}
              </option>
            ))}
          </Select>
        </FormField>
        <FormField id="email" label="Correo (opcional)" error={fe.email}>
          <Input id="email" name="email" type="email" defaultValue={borrower?.email ?? ""} />
        </FormField>
        <FormField id="phone" label="Teléfono (opcional)" error={fe.phone}>
          <Input id="phone" name="phone" type="tel" defaultValue={borrower?.phone ?? ""} />
        </FormField>
      </div>

      <FormField id="notes" label="Notas" error={fe.notes}>
        <Textarea id="notes" name="notes" defaultValue={borrower?.notes ?? ""} />
      </FormField>

      <FormError message={state.error} />

      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <Button variant="outline" size="lg" asChild>
          <Link href={borrower ? `/prestatarios/${borrower.id}` : "/prestatarios"}>Cancelar</Link>
        </Button>
        <SubmitButton size="lg">{borrower ? "Guardar cambios" : "Crear prestatario"}</SubmitButton>
      </div>
    </form>
  );
}
