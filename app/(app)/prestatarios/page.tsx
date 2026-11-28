import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { BORROWER_TYPE_LABELS } from "@/lib/domain";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/form-controls";
import { Plus, Search } from "lucide-react";
import type { Prisma } from "@prisma/client";

export const dynamic = "force-dynamic";

export default async function PrestatariosPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q = "" } = await searchParams;
  const term = q.trim();

  const where: Prisma.BorrowerWhereInput = term
    ? {
        OR: [
          { fullName: { contains: term, mode: "insensitive" } },
          { idNumber: { contains: term, mode: "insensitive" } },
        ],
      }
    : {};

  const borrowers = await prisma.borrower.findMany({
    where,
    orderBy: { fullName: "asc" },
    take: 200,
    include: { _count: { select: { loans: { where: { status: "ACTIVO" } } } } },
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-2xl font-semibold text-slate-900">Prestatarios</h1>
        <Button asChild size="lg">
          <Link href="/prestatarios/nuevo">
            <Plus className="size-4" /> Nuevo prestatario
          </Link>
        </Button>
      </div>

      <form className="flex gap-2 rounded-lg border border-slate-200 bg-white p-4">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-3.5 left-3 size-4 text-slate-400" />
          <Input name="q" defaultValue={q} placeholder="Buscar por nombre o cédula" className="pl-9" aria-label="Buscar prestatario" />
        </div>
        <Button type="submit" variant="secondary">
          Buscar
        </Button>
      </form>

      {borrowers.length === 0 ? (
        <p className="rounded-lg border border-dashed border-slate-300 p-6 text-center text-sm text-slate-500">No hay prestatarios que coincidan.</p>
      ) : (
        <ul className="space-y-2">
          {borrowers.map((b) => (
            <li key={b.id}>
              <Link href={`/prestatarios/${b.id}`} className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 bg-white px-4 py-3 hover:bg-slate-50">
                <div className="min-w-0">
                  <p className="truncate font-medium text-slate-900">{b.fullName}</p>
                  <p className="truncate text-sm text-slate-600">
                    {b.idNumber} · {BORROWER_TYPE_LABELS[b.type]}
                  </p>
                </div>
                {b._count.loans > 0 && (
                  <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-800 whitespace-nowrap">
                    {b._count.loans} activo{b._count.loans === 1 ? "" : "s"}
                  </span>
                )}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
