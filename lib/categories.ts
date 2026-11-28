import { prisma } from "@/lib/prisma";
import { slugify } from "@/lib/schemas";

/**
 * Devuelve el id de la categoría a usar.
 * - Si viene un nombre nuevo, reutiliza la categoría con ese slug o la crea.
 * - Si no, usa el id seleccionado.
 * Devuelve null si el nombre nuevo no produce un slug válido.
 */
export async function resolveCategoryId(
  selectedId: string | undefined,
  newName: string | undefined,
): Promise<string | null> {
  if (!newName) return selectedId ?? null;

  const name = newName.trim();
  const slug = slugify(name);
  if (!slug) return null;

  const existing = await prisma.category.findUnique({ where: { slug }, select: { id: true } });
  if (existing) return existing.id;

  try {
    const created = await prisma.category.create({ data: { name, slug }, select: { id: true } });
    return created.id;
  } catch {
    // Otro usuario la creó al mismo tiempo: usamos la que ya existe.
    const again = await prisma.category.findUnique({ where: { slug }, select: { id: true } });
    return again?.id ?? null;
  }
}
