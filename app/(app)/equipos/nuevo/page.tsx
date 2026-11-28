import { prisma } from "@/lib/prisma";
import { AssetForm } from "@/components/asset-form";

export const dynamic = "force-dynamic";

export default async function NuevoEquipoPage() {
  const categories = await prisma.category.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } });

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <h1 className="text-2xl font-semibold text-slate-900">Nuevo equipo</h1>
      <AssetForm categories={categories} />
    </div>
  );
}
