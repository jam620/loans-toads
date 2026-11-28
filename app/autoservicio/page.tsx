import { prisma } from "@/lib/prisma";
import { SelfServiceForm } from "@/components/self-service-form";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Registrar préstamo · Laboratorio UTP",
};

export default async function AutoservicioPage() {
  const assets = await prisma.asset.findMany({
    where: { status: "DISPONIBLE" },
    orderBy: { tag: "asc" },
    select: { id: true, tag: true, name: true, category: { select: { name: true } } },
  });

  return (
    <main className="min-h-dvh bg-slate-50 px-4 py-8">
      <div className="mx-auto max-w-lg space-y-6 rounded-xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="space-y-1">
          <h1 className="text-xl font-semibold text-slate-900">Registrar mi préstamo</h1>
          <p className="text-sm text-slate-600">
            Escribe tu cédula o carné y elige los equipos que te llevas. Necesitas estar registrado en el laboratorio.
          </p>
        </div>
        <SelfServiceForm
          assets={assets.map((a) => ({ id: a.id, tag: a.tag, name: a.name, category: a.category.name }))}
        />
      </div>
    </main>
  );
}
