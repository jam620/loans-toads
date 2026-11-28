import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { ASSET_STATUS_LABELS, type AssetStatus } from "@/lib/domain";
import { AssetStatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/form-controls";
import { Plus, Search } from "lucide-react";
import type { Prisma } from "@prisma/client";

export const dynamic = "force-dynamic";

const STATUSES = Object.keys(ASSET_STATUS_LABELS) as AssetStatus[];

export default async function EquiposPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; categoryId?: string; status?: string }>;
}) {
  const { q = "", categoryId = "", status = "" } = await searchParams;

  const where: Prisma.AssetWhereInput = {};
  const term = q.trim();
  if (term) {
    where.OR = [
      { tag: { contains: term, mode: "insensitive" } },
      { name: { contains: term, mode: "insensitive" } },
      { serialNumber: { contains: term, mode: "insensitive" } },
    ];
  }
  if (categoryId) where.categoryId = categoryId;
  if (STATUSES.includes(status as AssetStatus)) where.status = status as AssetStatus;

  const [assets, categories] = await Promise.all([
    prisma.asset.findMany({
      where,
      orderBy: [{ tag: "asc" }],
      include: { category: { select: { name: true } } },
      take: 200,
    }),
    prisma.category.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }),
  ]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-2xl font-semibold text-slate-900">Equipos</h1>
        <Button asChild size="lg">
          <Link href="/equipos/nuevo">
            <Plus className="size-4" /> Nuevo equipo
          </Link>
        </Button>
      </div>

      <form className="grid gap-3 rounded-lg border border-slate-200 bg-white p-4 sm:grid-cols-[1fr_200px_180px_auto]">
        <div className="relative">
          <Search className="pointer-events-none absolute top-3.5 left-3 size-4 text-slate-400" />
          <Input name="q" defaultValue={q} placeholder="Buscar por etiqueta, nombre o serie" className="pl-9" aria-label="Buscar equipo" />
        </div>
        <Select name="categoryId" defaultValue={categoryId} aria-label="Filtrar por categoría">
          <option value="">Todas las categorías</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </Select>
        <Select name="status" defaultValue={status} aria-label="Filtrar por estado">
          <option value="">Todos los estados</option>
          {STATUSES.map((s) => (
            <option key={s} value={s}>
              {ASSET_STATUS_LABELS[s]}
            </option>
          ))}
        </Select>
        <Button type="submit" variant="secondary" size="default">
          Filtrar
        </Button>
      </form>

      <p className="text-sm text-slate-600">
        {assets.length} resultado{assets.length === 1 ? "" : "s"}
        {assets.length === 200 ? " (se muestran los primeros 200)" : ""}
      </p>

      {assets.length === 0 ? (
        <p className="rounded-lg border border-dashed border-slate-300 p-6 text-center text-sm text-slate-500">
          No hay equipos con esos criterios.
        </p>
      ) : (
        <ul className="space-y-2">
          {assets.map((asset) => (
            <li key={asset.id}>
              <Link
                href={`/equipos/${asset.id}`}
                className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 bg-white px-4 py-3 hover:bg-slate-50"
              >
                <div className="min-w-0 space-y-0.5">
                  <p className="truncate font-medium text-slate-900">
                    {asset.tag} · {asset.name}
                  </p>
                  <p className="truncate text-sm text-slate-600">
                    {asset.category.name}
                    {asset.location ? ` · ${asset.location}` : ""}
                  </p>
                </div>
                <AssetStatusBadge status={asset.status} />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
