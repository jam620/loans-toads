import { BorrowerForm } from "@/components/borrower-form";

export default function NuevoPrestatarioPage() {
  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <h1 className="text-2xl font-semibold text-slate-900">Nuevo prestatario</h1>
      <BorrowerForm />
    </div>
  );
}
