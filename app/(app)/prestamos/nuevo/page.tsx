import { prisma } from "@/lib/prisma";
import { addDaysIsoBogota } from "@/lib/domain";
import { LoanForm } from "@/components/loan-form";

export const dynamic = "force-dynamic";

const DEFAULT_LOAN_DAYS = 7;

export default async function NuevoPrestamoPage({
  searchParams,
}: {
  searchParams: Promise<{ assetId?: string; borrowerId?: string }>;
}) {
  const { assetId, borrowerId } = await searchParams;

  const [assets, borrowers] = await Promise.all([
    prisma.asset.findMany({
      where: { status: "DISPONIBLE" },
      orderBy: { tag: "asc" },
      include: { category: { select: { name: true } } },
    }),
    prisma.borrower.findMany({
      orderBy: { fullName: "asc" },
      select: { id: true, fullName: true, idNumber: true, type: true },
    }),
  ]);

  const preselected = assets.some((a) => a.id === assetId) ? assetId : undefined;
  const preselectedBorrower = borrowers.some((b) => b.id === borrowerId) ? borrowerId : undefined;

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <h1 className="text-2xl font-semibold text-slate-900">Registrar préstamo</h1>
      <LoanForm
        assets={assets.map((a) => ({ id: a.id, tag: a.tag, name: a.name, category: a.category.name }))}
        borrowers={borrowers}
        defaultAssetId={preselected}
        defaultBorrowerId={preselectedBorrower}
        defaultDueAt={addDaysIsoBogota(DEFAULT_LOAN_DAYS)}
      />
    </div>
  );
}
