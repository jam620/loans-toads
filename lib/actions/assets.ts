"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { assetSchema } from "@/lib/schemas";
import { resolveCategoryId } from "@/lib/categories";
import { authorizeAction, requireUser } from "@/lib/session";
import { isUniqueViolation, zodFail, type FormState } from "@/lib/actions/result";

const CATEGORY_ERROR = {
  error: "Revisa los campos marcados.",
  fieldErrors: { newCategoryName: "No se pudo usar ese nombre de categoría" },
};

export async function createAsset(_prev: FormState, formData: FormData): Promise<FormState> {
  const auth = await authorizeAction();
  if ("state" in auth) return auth.state;

  const parsed = assetSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return zodFail(parsed.error);

  const { categoryId: selectedCategory, newCategoryName, ...fields } = parsed.data;
  const categoryId = await resolveCategoryId(selectedCategory, newCategoryName);
  if (!categoryId) return CATEGORY_ERROR;

  let assetId: string;
  try {
    const asset = await prisma.asset.create({ data: { ...fields, categoryId } });
    assetId = asset.id;
  } catch (error) {
    if (isUniqueViolation(error)) {
      return { error: "Revisa los campos marcados.", fieldErrors: { tag: "Esta etiqueta ya existe" } };
    }
    throw error;
  }

  revalidatePath("/equipos");
  redirect(`/equipos/${assetId}`);
}

export async function updateAsset(
  id: string,
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const auth = await authorizeAction();
  if ("state" in auth) return auth.state;

  const parsed = assetSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return zodFail(parsed.error);

  const current = await prisma.asset.findUnique({ where: { id }, select: { status: true } });
  if (!current) return { error: "El equipo no existe." };

  // Un equipo prestado no puede cambiar de estado manualmente: lo gestiona el préstamo.
  const { status, categoryId: selectedCategory, newCategoryName, ...fields } = parsed.data;
  const nextStatus = current.status === "PRESTADO" ? "PRESTADO" : status;
  const categoryId = await resolveCategoryId(selectedCategory, newCategoryName);
  if (!categoryId) return CATEGORY_ERROR;

  try {
    await prisma.asset.update({ where: { id }, data: { ...fields, categoryId, status: nextStatus } });
  } catch (error) {
    if (isUniqueViolation(error)) {
      return { error: "Revisa los campos marcados.", fieldErrors: { tag: "Esta etiqueta ya existe" } };
    }
    throw error;
  }

  revalidatePath("/equipos");
  revalidatePath(`/equipos/${id}`);
  redirect(`/equipos/${id}`);
}

export async function deleteAssetAction(formData: FormData) {
  await requireUser();
  const id = String(formData.get("id") ?? "");

  const asset = await prisma.asset.findUnique({
    where: { id },
    select: { _count: { select: { loans: true } } },
  });
  if (!asset) redirect("/equipos");

  const activeLoans = await prisma.loan.count({ where: { assetId: id, status: "ACTIVO" } });
  if (activeLoans > 0) {
    redirect(`/equipos/${id}?error=${encodeURIComponent("No se puede eliminar un equipo con préstamos activos.")}`);
  }
  if (asset._count.loans > 0) {
    redirect(
      `/equipos/${id}?error=${encodeURIComponent("Tiene historial de préstamos. Márcalo como «De baja» en vez de eliminarlo.")}`,
    );
  }

  await prisma.asset.delete({ where: { id } });
  revalidatePath("/equipos");
  redirect("/equipos");
}
