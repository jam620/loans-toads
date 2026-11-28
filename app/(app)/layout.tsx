import { AppNav } from "@/components/app-nav";
import { requireUser } from "@/lib/session";

export default async function AppLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const user = await requireUser();

  return (
    <div className="min-h-dvh bg-slate-50">
      <AppNav userName={user.name ?? user.email ?? ""} isAdmin={user.role === "ADMIN"} />
      <main className="mx-auto max-w-5xl px-4 pt-4 pb-28 md:pt-6 md:pb-10">{children}</main>
    </div>
  );
}
