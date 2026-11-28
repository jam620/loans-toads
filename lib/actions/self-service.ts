"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { addDaysIsoBogota, endOfDayBogota, formatDate } from "@/lib/domain";
import { BusinessError, type FormState } from "@/lib/actions/result";

const DEFAULT_LOAN_DAYS = 7;

/**
 * Autoservicio del prestatario (página pública, sin sesión).
 * - Solo puede pedir si ya está registrado por el personal (busca por cédula).
 * - Sin límite de equipos por solicitud (el inventario real lo limita).
 * - Transacción: si uno de los equipos ya no está disponible, no se crea nada.
 */
export async function selfServiceLoanAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const idNumber = String(formData.get("idNumber") ?? "").trim().toUpperCase();
  const assetIds = [...new Set(formData.getAll("assetId").map(String).filter(Boolean))];

  if (!idNumber) return { error: "Escribe tu cédula o carné.", fieldErrors: { idNumber: "Obligatorio" } };
  if (assetIds.length === 0) return { error: "Selecciona al menos un equipo." };

  const borrower = await prisma.borrower.findUnique({ where: { idNumber }, select: { id: true, fullName: true } });
  if (!borrower) {
    return {
      error: "No encontramos esa identificación. Pide al personal del laboratorio que te registre primero.",
      fieldErrors: { idNumber: "No registrada" },
    };
  }

  const dueDate = addDaysIsoBogota(DEFAULT_LOAN_DAYS);
  const dueAt = endOfDayBogota(dueDate);

  try {
    await prisma.$transaction(async (tx) => {
      for (const assetId of assetIds) {
        const claimed = await tx.asset.updateMany({
          where: { id: assetId, status: "DISPONIBLE" },
          data: { status: "PRESTADO" },
        });
        if (claimed.count !== 1) {
          throw new BusinessError("Uno de los equipos ya no está disponible. Actualiza la página e intenta de nuevo.");
        }
      }
      await tx.loan.createMany({
        data: assetIds.map((assetId) => ({
          assetId,
          borrowerId: borrower.id,
          dueAt,
          selfService: true,
        })),
      });
    });
  } catch (error) {
    if (error instanceof BusinessError) return { error: error.message };
    throw error;
  }

  revalidatePath("/");
  revalidatePath("/equipos");
  revalidatePath("/prestamos");
  return {
    ok: true,
    message: `Listo, ${borrower.fullName}: registraste ${assetIds.length} equipo${assetIds.length === 1 ? "" : "s"}. Devuélvelo${assetIds.length === 1 ? "" : "s"} antes del ${formatDate(dueAt)}.`,
  };
}
