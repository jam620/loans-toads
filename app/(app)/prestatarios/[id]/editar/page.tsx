import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { BorrowerForm } from "@/components/borrower-form";

export const dynamic = "force-dynamic";

export default async function EditarPrestatarioPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const borrower = await prisma.borrower.findUnique({ where: { id } });
  if (!borrower) notFound();

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <h1 className="text-2xl font-semibold text-slate-900">Editar prestatario</h1>
      <BorrowerForm borrower={borrower} />
    </div>
  );
}
