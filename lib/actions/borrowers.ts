"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { borrowerSchema } from "@/lib/schemas";
import { authorizeAction, requireUser } from "@/lib/session";
import { isUniqueViolation, zodFail, type FormState } from "@/lib/actions/result";

const DUPLICATE_ID = { error: "Revisa los campos marcados.", fieldErrors: { idNumber: "Ya existe un prestatario con esta identificación" } };

export async function createBorrower(_prev: FormState, formData: FormData): Promise<FormState> {
  const auth = await authorizeAction();
  if ("state" in auth) return auth.state;

  const parsed = borrowerSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return zodFail(parsed.error);

  let borrowerId: string;
  try {
    const borrower = await prisma.borrower.create({ data: parsed.data });
    borrowerId = borrower.id;
  } catch (error) {
    if (isUniqueViolation(error)) return DUPLICATE_ID;
    throw error;
  }

  revalidatePath("/prestatarios");
  redirect(`/prestatarios/${borrowerId}`);
}

export async function updateBorrower(
  id: string,
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const auth = await authorizeAction();
  if ("state" in auth) return auth.state;

  const parsed = borrowerSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return zodFail(parsed.error);

  try {
    await prisma.borrower.update({ where: { id }, data: parsed.data });
  } catch (error) {
    if (isUniqueViolation(error)) return DUPLICATE_ID;
    throw error;
  }

  revalidatePath("/prestatarios");
  revalidatePath(`/prestatarios/${id}`);
  redirect(`/prestatarios/${id}`);
}

export async function deleteBorrowerAction(formData: FormData) {
  await requireUser();
  const id = String(formData.get("id") ?? "");

  const activeLoans = await prisma.loan.count({ where: { borrowerId: id, status: "ACTIVO" } });
  if (activeLoans > 0) {
    redirect(`/prestatarios/${id}?error=${encodeURIComponent("No se puede eliminar un prestatario con préstamos activos.")}`);
  }
  const history = await prisma.loan.count({ where: { borrowerId: id } });
  if (history > 0) {
    redirect(`/prestatarios/${id}?error=${encodeURIComponent("Tiene historial de préstamos, por lo que no se puede eliminar.")}`);
  }

  await prisma.borrower.delete({ where: { id } });
  revalidatePath("/prestatarios");
  redirect("/prestatarios");
}
