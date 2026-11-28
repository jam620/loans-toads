"use client";

import { useActionState } from "react";
import { loginAction } from "@/lib/actions/auth";
import { FormError, FormField } from "@/components/form-field";
import { Input } from "@/components/ui/form-controls";
import { SubmitButton } from "@/components/submit-button";

export function LoginForm() {
  const [state, formAction] = useActionState(loginAction, {});

  return (
    <form action={formAction} className="space-y-4">
      <FormField id="email" label="Correo electrónico">
        <Input id="email" name="email" type="email" autoComplete="username" required />
      </FormField>
      <FormField id="password" label="Contraseña">
        <Input id="password" name="password" type="password" autoComplete="current-password" required />
      </FormField>
      <FormError message={state.error} />
      <SubmitButton size="lg" className="w-full" pendingText="Ingresando…">
        Ingresar
      </SubmitButton>
    </form>
  );
}
