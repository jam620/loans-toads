// Constantes y utilidades sin dependencias de servidor (seguras para componentes cliente).

export const TZ = "America/Bogota";

/** Máximo de equipos por solicitud de autoservicio del prestatario. */
export const MAX_ITEMS_PER_REQUEST = 3;

export type AssetStatus = "DISPONIBLE" | "PRESTADO" | "MANTENIMIENTO" | "BAJA";
export type LoanStatus = "ACTIVO" | "DEVUELTO" | "VENCIDO";
export type Role = "ADMIN" | "ENCARGADO";
export type BorrowerType = "ESTUDIANTE" | "DOCENTE" | "EXTERNO";

export const ASSET_STATUS_LABELS: Record<AssetStatus, string> = {
  DISPONIBLE: "Disponible",
  PRESTADO: "Prestado",
  MANTENIMIENTO: "Mantenimiento",
  BAJA: "De baja",
};

export const LOAN_STATUS_LABELS: Record<LoanStatus, string> = {
  ACTIVO: "Activo",
  DEVUELTO: "Devuelto",
  VENCIDO: "Vencido",
};

export const BORROWER_TYPE_LABELS: Record<BorrowerType, string> = {
  ESTUDIANTE: "Estudiante",
  DOCENTE: "Docente",
  EXTERNO: "Externo",
};

export const ROLE_LABELS: Record<Role, string> = {
  ADMIN: "Administrador",
  ENCARGADO: "Encargado",
};

/** Estado mostrado al usuario: VENCIDO se deriva al leer (ACTIVO con fecha pasada). */
export function effectiveLoanStatus(
  loan: { status: LoanStatus; dueAt: Date },
  now: Date = new Date(),
): LoanStatus {
  if (loan.status === "ACTIVO" && loan.dueAt < now) return "VENCIDO";
  return loan.status;
}

export function formatDate(value: Date | string): string {
  return new Intl.DateTimeFormat("es-CO", {
    timeZone: TZ,
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(value));
}

export function formatDateTime(value: Date | string): string {
  return new Intl.DateTimeFormat("es-CO", {
    timeZone: TZ,
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
}

/** Fecha de hoy en Bogotá como YYYY-MM-DD. */
export function isoDateBogota(date: Date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: TZ,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

export function todayBogota(): string {
  return isoDateBogota();
}

/** Convierte una fecha YYYY-MM-DD (de un input date) en el fin de ese día en Bogotá. */
export function endOfDayBogota(isoDate: string): Date {
  return new Date(`${isoDate}T23:59:59-05:00`);
}

export function startOfDayBogota(isoDate: string): Date {
  return new Date(`${isoDate}T00:00:00-05:00`);
}

export function addDaysIsoBogota(days: number): string {
  return isoDateBogota(new Date(Date.now() + days * 24 * 60 * 60 * 1000));
}
