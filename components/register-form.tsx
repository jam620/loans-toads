"use client";

import { useActionState } from "react";
import Link from "next/link";
import { registerAction } from "@/lib/actions/auth";
import type { FormState } from "@/lib/actions/result";
import { FormError, FormField } from "@/components/form-field";
import { Input } from "@/components/ui/form-controls";
import { SubmitButton } from "@/components/submit-button";

export function RegisterForm() {
  const [state, formAction] = useActionState(registerAction, {} as FormState);
  const fe = state.fieldErrors ?? {};

  if (state.ok) {
    return (
      <div className="space-y-4 text-center">
        <p className="rounded-md bg-green-50 p-4 text-sm text-green-800">{state.message}</p>
        <Link href="/login" className="text-sm font-medium text-slate-700 underline">
          Ir a iniciar sesión
        </Link>
      </div>
    );
  }

  return (
    <form action={formAction} className="space-y-4">
      <FormField id="name" label="Nombre completo" error={fe.name}>
        <Input id="name" name="name" autoComplete="name" required />
      </FormField>
      <FormField id="email" label="Correo electrónico" error={fe.email}>
        <Input id="email" name="email" type="email" autoComplete="email" required />
      </FormField>
      <FormField id="password" label="Contraseña" error={fe.password} hint="Mínimo 8 caracteres">
        <Input id="password" name="password" type="password" autoComplete="new-password" minLength={8} required />
      </FormField>
      <FormField id="confirmPassword" label="Repite la contraseña" error={fe.confirmPassword}>
        <Input id="confirmPassword" name="confirmPassword" type="password" autoComplete="new-password" minLength={8} required />
      </FormField>
      <FormError message={state.error} />
      <SubmitButton size="lg" className="w-full" pendingText="Enviando…">
        Solicitar cuenta
      </SubmitButton>
    </form>
  );
}
