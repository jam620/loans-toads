"use server";

import { AuthError } from "next-auth";
import bcrypt from "bcryptjs";
import { signIn, signOut } from "@/auth";
import { prisma } from "@/lib/prisma";
import { registerSchema } from "@/lib/schemas";
import { isUniqueViolation, zodFail, type FormState } from "@/lib/actions/result";

/** Registro público: crea una cuenta de ENCARGADO pendiente de aprobación por un ADMIN. */
export async function registerAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const parsed = registerSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return zodFail(parsed.error);
  const { name, email, password } = parsed.data;

  try {
    await prisma.user.create({
      data: {
        name,
        email,
        role: "ENCARGADO",
        approved: false,
        passwordHash: await bcrypt.hash(password, 12),
      },
    });
  } catch (error) {
    if (isUniqueViolation(error)) {
      return { error: "Revisa los campos marcados.", fieldErrors: { email: "Ya existe una cuenta con este correo" } };
    }
    throw error;
  }

  return { ok: true, message: "Solicitud enviada. Un administrador debe aprobar tu cuenta antes de que puedas entrar." };
}

export async function loginAction(_prev: FormState, formData: FormData): Promise<FormState> {
  try {
    await signIn("credentials", {
      email: String(formData.get("email") ?? ""),
      password: String(formData.get("password") ?? ""),
      redirectTo: "/",
    });
  } catch (error) {
    if (error instanceof AuthError) {
      return { error: "Correo o contraseña incorrectos." };
    }
    throw error; // Las redirecciones de Next.js deben propagarse.
  }
  return {};
}

export async function logoutAction() {
  await signOut({ redirectTo: "/login" });
}
