"use client";

import { useActionState } from "react";
import { returnLoan } from "@/lib/actions/loans";
import type { FormState } from "@/lib/actions/result";
import { FormError, FormField } from "@/components/form-field";
import { Textarea } from "@/components/ui/form-controls";
import { SubmitButton } from "@/components/submit-button";

export function ReturnForm({ loanId }: { loanId: string }) {
  const [state, formAction] = useActionState(returnLoan, {} as FormState);
  const fe = state.fieldErrors ?? {};

  return (
    <form action={formAction} className="space-y-4">
      <input type="hidden" name="loanId" value={loanId} />
      <FormField id="conditionIn" label="Condición al recibir" error={fe.conditionIn} hint="Ej. Sin daños, incluye cable de poder">
        <Textarea id="conditionIn" name="conditionIn" />
      </FormField>
      <FormError message={state.error} />
      <SubmitButton size="lg" className="w-full" pendingText="Registrando devolución…">
        Registrar devolución
      </SubmitButton>
    </form>
  );
}
