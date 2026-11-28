import "server-only";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import type { FormState } from "@/lib/actions/result";

/** Página o layout: exige sesión (redirige a /login). */
export async function requireUser() {
  const session = await auth();
  if (!session?.user) redirect("/login");
  return session.user;
}

/** Página o acción de formulario de redirección: exige rol ADMIN. */
export async function requireAdmin() {
  const user = await requireUser();
  if (user.role !== "ADMIN") redirect("/");
  return user;
}

/** Server Actions que devuelven FormState: comprueba sesión y, opcionalmente, rol ADMIN. */
export async function authorizeAction(
  options: { admin?: boolean } = {},
): Promise<{ user: { id: string; role: "ADMIN" | "ENCARGADO" } } | { state: FormState }> {
  const session = await auth();
  if (!session?.user) {
    return { state: { error: "Tu sesión expiró. Vuelve a iniciar sesión." } };
  }
  if (options.admin && session.user.role !== "ADMIN") {
    return { state: { error: "Solo un administrador puede hacer esta acción." } };
  }
  return { user: { id: session.user.id, role: session.user.role } };
}
