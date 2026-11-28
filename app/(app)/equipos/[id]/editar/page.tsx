import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { AssetForm } from "@/components/asset-form";

export const dynamic = "force-dynamic";

export default async function EditarEquipoPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  const [asset, categories] = await Promise.all([
    prisma.asset.findUnique({ where: { id } }),
    prisma.category.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }),
  ]);
  if (!asset) notFound();

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <h1 className="text-2xl font-semibold text-slate-900">Editar equipo</h1>
      <AssetForm categories={categories} asset={asset} />
    </div>
  );
}
