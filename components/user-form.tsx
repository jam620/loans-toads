"use client";

import { useActionState } from "react";
import { createUser } from "@/lib/actions/users";
import type { FormState } from "@/lib/actions/result";
import { FormError, FormField } from "@/components/form-field";
import { Input, Select } from "@/components/ui/form-controls";
import { SubmitButton } from "@/components/submit-button";

export function UserForm() {
  const [state, formAction] = useActionState(createUser, {} as FormState);
  const fe = state.fieldErrors ?? {};

  return (
    <form action={formAction} className="grid gap-5 sm:grid-cols-2">
      <FormField id="name" label="Nombre" error={fe.name}>
        <Input id="name" name="name" required />
      </FormField>
      <FormField id="email" label="Correo" error={fe.email}>
        <Input id="email" name="email" type="email" autoComplete="off" required />
      </FormField>
      <FormField id="password" label="Contraseña inicial" error={fe.password} hint="Mínimo 8 caracteres">
        <Input id="password" name="password" type="password" autoComplete="new-password" minLength={8} required />
      </FormField>
      <FormField id="role" label="Rol" error={fe.role}>
        <Select id="role" name="role" defaultValue="ENCARGADO">
          <option value="ENCARGADO">Encargado</option>
          <option value="ADMIN">Administrador</option>
        </Select>
      </FormField>
      <div className="sm:col-span-2 space-y-3">
        <FormError message={state.error} />
        <SubmitButton pendingText="Creando…">Crear usuario</SubmitButton>
      </div>
    </form>
  );
}
