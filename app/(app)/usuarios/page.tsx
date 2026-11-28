import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/session";
import { ROLE_LABELS, formatDate } from "@/lib/domain";
import { approveUserAction, changeUserRoleAction, createCategoryAction, deleteUserAction } from "@/lib/actions/users";
import { UserForm } from "@/components/user-form";
import { ConfirmSubmit } from "@/components/confirm-submit";
import { SubmitButton } from "@/components/submit-button";
import { Input, Select } from "@/components/ui/form-controls";
import { FormField } from "@/components/form-field";

export const dynamic = "force-dynamic";

export default async function UsuariosPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const admin = await requireAdmin();
  const { error } = await searchParams;

  const [users, categories] = await Promise.all([
    prisma.user.findMany({
      orderBy: { createdAt: "asc" },
      select: { id: true, name: true, email: true, role: true, approved: true, createdAt: true },
    }),
    prisma.category.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }),
  ]);

  const pending = users.filter((u) => !u.approved);
  const active = users.filter((u) => u.approved);

  return (
    <div className="space-y-10">
      <h1 className="text-2xl font-semibold text-slate-900">Usuarios y categorías</h1>

      {error && (
        <p role="alert" className="rounded-md bg-red-50 p-3 text-sm text-red-700">
          {error}
        </p>
      )}

      {pending.length > 0 && (
        <section className="space-y-4">
          <h2 className="text-lg font-semibold text-amber-800">Solicitudes pendientes ({pending.length})</h2>
          <ul className="space-y-2">
            {pending.map((u) => (
              <li key={u.id} className="flex flex-col gap-3 rounded-lg border border-amber-200 bg-amber-50 p-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <p className="truncate font-medium text-slate-900">{u.name}</p>
                  <p className="truncate text-sm text-slate-600">
                    {u.email} · solicitó el {formatDate(u.createdAt)}
                  </p>
                </div>
                <div className="flex gap-2">
                  <form action={approveUserAction}>
                    <input type="hidden" name="userId" value={u.id} />
                    <button type="submit" className="h-9 cursor-pointer rounded-md bg-slate-900 px-3 text-sm font-medium text-white hover:bg-slate-800">
                      Aprobar
                    </button>
                  </form>
                  <form action={deleteUserAction}>
                    <input type="hidden" name="userId" value={u.id} />
                    <ConfirmSubmit message={`¿Rechazar la solicitud de ${u.name}?`}>Rechazar</ConfirmSubmit>
                  </form>
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="space-y-4">
        <h2 className="text-lg font-semibold text-slate-900">Personal con acceso</h2>
        <ul className="space-y-2">
          {active.map((u) => {
            const isSelf = u.id === admin.id;
            return (
              <li key={u.id} className="flex flex-col gap-3 rounded-lg border border-slate-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <p className="truncate font-medium text-slate-900">
                    {u.name} {isSelf && <span className="text-xs text-slate-500">(tú)</span>}
                  </p>
                  <p className="truncate text-sm text-slate-600">
                    {u.email} · desde {formatDate(u.createdAt)}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <form action={changeUserRoleAction} className="flex items-center gap-2">
                    <input type="hidden" name="userId" value={u.id} />
                    <Select name="role" defaultValue={u.role} className="h-9 w-auto py-1 text-sm" disabled={isSelf} aria-label={`Rol de ${u.name}`}>
                      {(Object.keys(ROLE_LABELS) as (keyof typeof ROLE_LABELS)[]).map((r) => (
                        <option key={r} value={r}>
                          {ROLE_LABELS[r]}
                        </option>
                      ))}
                    </Select>
                    {!isSelf && (
                      <button type="submit" className="h-9 cursor-pointer rounded-md border border-slate-300 bg-white px-3 text-sm font-medium hover:bg-slate-50">
                        Cambiar
                      </button>
                    )}
                  </form>
                  {!isSelf && (
                    <form action={deleteUserAction}>
                      <input type="hidden" name="userId" value={u.id} />
                      <ConfirmSubmit message={`¿Eliminar el acceso de ${u.name}?`}>Eliminar</ConfirmSubmit>
                    </form>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      </section>

      <section className="space-y-4 rounded-lg border border-slate-200 bg-white p-5">
        <h2 className="text-lg font-semibold text-slate-900">Nuevo usuario</h2>
        <UserForm />
      </section>

      <section className="space-y-4">
        <h2 className="text-lg font-semibold text-slate-900">Categorías</h2>
        <ul className="flex flex-wrap gap-2">
          {categories.map((c) => (
            <li key={c.id} className="rounded-full bg-slate-200 px-3 py-1 text-sm text-slate-800">
              {c.name}
            </li>
          ))}
        </ul>
        <form action={createCategoryAction} className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <div className="flex-1">
            <FormField id="categoryName" label="Nueva categoría">
              <Input id="categoryName" name="name" placeholder="Ej. Tarjeta de desarrollo" required />
            </FormField>
          </div>
          <SubmitButton variant="secondary" pendingText="Creando…">
            Agregar categoría
          </SubmitButton>
        </form>
      </section>
    </div>
  );
}
