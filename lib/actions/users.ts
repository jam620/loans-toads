"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { categorySchema, roleChangeSchema, slugify, userSchema } from "@/lib/schemas";
import { authorizeAction, requireAdmin } from "@/lib/session";
import { isUniqueViolation, zodFail, type FormState } from "@/lib/actions/result";

export async function createUser(_prev: FormState, formData: FormData): Promise<FormState> {
  const auth = await authorizeAction({ admin: true });
  if ("state" in auth) return auth.state;

  const parsed = userSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return zodFail(parsed.error);
  const { name, email, password, role } = parsed.data;

  try {
    await prisma.user.create({
      data: { name, email, role, passwordHash: await bcrypt.hash(password, 12) },
    });
  } catch (error) {
    if (isUniqueViolation(error)) {
      return { error: "Revisa los campos marcados.", fieldErrors: { email: "Ya existe un usuario con este correo" } };
    }
    throw error;
  }

  revalidatePath("/usuarios");
  redirect("/usuarios");
}

export async function approveUserAction(formData: FormData) {
  await requireAdmin();
  const userId = String(formData.get("userId") ?? "");
  await prisma.user.update({ where: { id: userId }, data: { approved: true } });
  revalidatePath("/usuarios");
  redirect("/usuarios");
}

export async function changeUserRoleAction(formData: FormData) {
  const admin = await requireAdmin();
  const parsed = roleChangeSchema.safeParse({
    userId: formData.get("userId"),
    role: formData.get("role"),
  });
  if (!parsed.success) redirect("/usuarios?error=Datos%20no%20v%C3%A1lidos");

  if (parsed.data.userId === admin.id) {
    redirect(`/usuarios?error=${encodeURIComponent("No puedes cambiar tu propio rol.")}`);
  }

  await prisma.user.update({ where: { id: parsed.data.userId }, data: { role: parsed.data.role } });
  revalidatePath("/usuarios");
  redirect("/usuarios");
}

export async function deleteUserAction(formData: FormData) {
  const admin = await requireAdmin();
  const userId = String(formData.get("userId") ?? "");

  if (userId === admin.id) {
    redirect(`/usuarios?error=${encodeURIComponent("No puedes eliminar tu propio usuario.")}`);
  }

  const registered = await prisma.loan.count({
    where: { OR: [{ checkoutById: userId }, { checkinById: userId }] },
  });
  if (registered > 0) {
    redirect(
      `/usuarios?error=${encodeURIComponent("Este usuario tiene préstamos registrados; no se puede eliminar. Cambia su rol si ya no debe operar.")}`,
    );
  }

  await prisma.user.delete({ where: { id: userId } });
  revalidatePath("/usuarios");
  redirect("/usuarios");
}

export async function createCategoryAction(formData: FormData) {
  await requireAdmin();
  const parsed = categorySchema.safeParse({ name: formData.get("name") });
  if (!parsed.success) {
    redirect(`/usuarios?error=${encodeURIComponent(parsed.error.issues[0]?.message ?? "Nombre no válido")}`);
  }

  const name = parsed.data.name;
  const slug = slugify(name);
  if (!slug) redirect(`/usuarios?error=${encodeURIComponent("Nombre no válido")}`);

  try {
    await prisma.category.create({ data: { name, slug } });
  } catch (error) {
    if (isUniqueViolation(error)) redirect(`/usuarios?error=${encodeURIComponent("Esa categoría ya existe.")}`);
    throw error;
  }

  revalidatePath("/equipos");
  revalidatePath("/usuarios");
  redirect("/usuarios");
}
