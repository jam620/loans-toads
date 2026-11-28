"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { endOfDayBogota } from "@/lib/domain";
import { loanSchema, returnSchema } from "@/lib/schemas";
import { authorizeAction } from "@/lib/session";
import { BusinessError, zodFail, type FormState } from "@/lib/actions/result";

/**
 * Registrar préstamo.
 * Transacción: marca el equipo PRESTADO solo si sigue DISPONIBLE (updateMany condicional,
 * evita dos préstamos simultáneos del mismo equipo) y crea el Loan en la misma operación.
 */
export async function createLoan(_prev: FormState, formData: FormData): Promise<FormState> {
  const auth = await authorizeAction();
  if ("state" in auth) return auth.state;

  const parsed = loanSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return zodFail(parsed.error);
  const { assetId, borrowerId, dueAt, conditionOut, notes } = parsed.data;

  let loanId: string;
  try {
    loanId = await prisma.$transaction(async (tx) => {
      const claimed = await tx.asset.updateMany({
        where: { id: assetId, status: "DISPONIBLE" },
        data: { status: "PRESTADO" },
      });
      if (claimed.count !== 1) {
        throw new BusinessError("Ese equipo ya no está disponible. Elige otro.");
      }

      const loan = await tx.loan.create({
        data: {
          assetId,
          borrowerId,
          checkoutById: auth.user.id,
          dueAt: endOfDayBogota(dueAt),
          conditionOut,
          notes,
        },
        select: { id: true },
      });
      return loan.id;
    });
  } catch (error) {
    if (error instanceof BusinessError) return { error: error.message };
    throw error;
  }

  revalidatePath("/");
  revalidatePath("/equipos");
  revalidatePath("/prestamos");
  redirect(`/prestamos/${loanId}`);
}

/**
 * Registrar devolución.
 * Transacción: cierra el Loan solo si sigue ACTIVO y libera el Asset a DISPONIBLE.
 */
export async function returnLoan(_prev: FormState, formData: FormData): Promise<FormState> {
  const auth = await authorizeAction();
  if ("state" in auth) return auth.state;

  const parsed = returnSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return zodFail(parsed.error);
  const { loanId, conditionIn } = parsed.data;

  try {
    await prisma.$transaction(async (tx) => {
      const closed = await tx.loan.updateMany({
        where: { id: loanId, status: "ACTIVO" },
        data: {
          status: "DEVUELTO",
          returnedAt: new Date(),
          checkinById: auth.user.id,
          conditionIn,
        },
      });
      if (closed.count !== 1) {
        throw new BusinessError("Este préstamo ya fue devuelto o no existe.");
      }

      const loan = await tx.loan.findUniqueOrThrow({
        where: { id: loanId },
        select: { assetId: true },
      });
      await tx.asset.update({
        where: { id: loan.assetId },
        data: { status: "DISPONIBLE" },
      });
    });
  } catch (error) {
    if (error instanceof BusinessError) return { error: error.message };
    throw error;
  }

  revalidatePath("/");
  revalidatePath("/equipos");
  revalidatePath("/prestamos");
  redirect(`/prestamos/${loanId}`);
}
