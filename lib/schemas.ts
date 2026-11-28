import { z } from "zod";
import { todayBogota } from "@/lib/domain";

const emptyToUndefined = (value: unknown) =>
  typeof value === "string" && value.trim() === "" ? undefined : value;

/** Texto opcional: vacío => null (para poder limpiar campos al editar). */
const optionalText = (max: number) =>
  z
    .preprocess(emptyToUndefined, z.string().trim().max(max, `Máximo ${max} caracteres`).optional())
    .transform((value) => value ?? null);

const optionalEmail = z
  .preprocess(
    emptyToUndefined,
    z.string().trim().email("Correo no válido").max(120).optional(),
  )
  .transform((value) => value ?? null);

export const ASSET_STATUS_INPUT = ["DISPONIBLE", "MANTENIMIENTO", "BAJA"] as const;

export const assetSchema = z
  .object({
    tag: z
      .string()
      .trim()
      .min(1, "La etiqueta es obligatoria")
      .max(40, "Máximo 40 caracteres")
      .regex(/^[A-Za-z0-9-]+$/, "Usa solo letras, números y guiones")
      .transform((value) => value.toUpperCase()),
    name: z.string().trim().min(2, "Mínimo 2 caracteres").max(120, "Máximo 120 caracteres"),
    // Categoría existente o una nueva. Si se escribe una nueva, tiene prioridad.
    categoryId: z.preprocess(emptyToUndefined, z.string().optional()),
    newCategoryName: z.preprocess(
      emptyToUndefined,
      z.string().trim().min(2, "Mínimo 2 caracteres").max(60, "Máximo 60 caracteres").optional(),
    ),
    model: optionalText(120),
    serialNumber: optionalText(120),
    location: optionalText(120),
    notes: optionalText(1000),
    // En edición, si el equipo está PRESTADO el estado no se cambia desde el formulario.
    status: z.enum(ASSET_STATUS_INPUT).default("DISPONIBLE"),
  })
  .refine((data) => data.categoryId || data.newCategoryName, {
    message: "Selecciona una categoría o escribe una nueva",
    path: ["categoryId"],
  });

/** Cédula panameña: nacional `8-123-456`, extranjero `E-8-12345`, naturalizado `N-…`, PE-… */
export const CEDULA_PA_REGEX = /^(\d{1,2}|E|N|PE)-\d{1,4}-\d{1,6}$/;
/** Pasaporte: letras y números, de 5 a 15 caracteres (ya en mayúsculas). */
export const PASAPORTE_REGEX = /^[A-Z0-9]{5,15}$/;
/** Carné de estudiante: solo números. */
export const CARNE_REGEX = /^\d{1,20}$/;

export const borrowerSchema = z
  .object({
    fullName: z.string().trim().min(3, "Mínimo 3 caracteres").max(120),
    idNumber: z
      .string()
      .trim()
      .min(4, "Mínimo 4 caracteres")
      .max(30, "Máximo 30 caracteres")
      .transform((value) => value.toUpperCase()),
    type: z.enum(["ESTUDIANTE", "DOCENTE", "EXTERNO"]),
    email: optionalEmail,
    phone: optionalText(30),
    notes: optionalText(1000),
  })
  .superRefine((data, ctx) => {
    const id = data.idNumber;
    const valido =
      data.type === "ESTUDIANTE"
        ? CARNE_REGEX.test(id) || PASAPORTE_REGEX.test(id)
        : CEDULA_PA_REGEX.test(id) || PASAPORTE_REGEX.test(id);
    if (!valido) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["idNumber"],
        message:
          data.type === "ESTUDIANTE"
            ? "Carné: solo números, o pasaporte"
            : "Cédula panameña (ej. 8-123-456) o pasaporte",
      });
    }
  });

export const loanSchema = z.object({
  assetId: z.string().min(1, "Selecciona un equipo disponible"),
  borrowerId: z.string().min(1, "Selecciona un prestatario"),
  dueAt: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Fecha no válida")
    .refine((value) => value >= todayBogota(), "La fecha no puede ser anterior a hoy"),
  conditionOut: optionalText(500),
  notes: optionalText(1000),
});

export const returnSchema = z.object({
  loanId: z.string().min(1),
  conditionIn: optionalText(500),
});

export const userSchema = z.object({
  name: z.string().trim().min(2, "Mínimo 2 caracteres").max(120),
  email: z.string().trim().toLowerCase().email("Correo no válido").max(120),
  password: z.string().min(8, "La contraseña debe tener al menos 8 caracteres").max(200),
  role: z.enum(["ADMIN", "ENCARGADO"]),
});

export const registerSchema = z
  .object({
    name: z.string().trim().min(2, "Mínimo 2 caracteres").max(120),
    email: z.string().trim().toLowerCase().email("Correo no válido").max(120),
    password: z.string().min(8, "La contraseña debe tener al menos 8 caracteres").max(200),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Las contraseñas no coinciden",
    path: ["confirmPassword"],
  });

export const roleChangeSchema = z.object({
  userId: z.string().min(1),
  role: z.enum(["ADMIN", "ENCARGADO"]),
});

export const categorySchema = z.object({
  name: z.string().trim().min(2, "Mínimo 2 caracteres").max(60),
});

export function slugify(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}
