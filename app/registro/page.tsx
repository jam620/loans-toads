import Link from "next/link";
import { RegisterForm } from "@/components/register-form";

export default function RegistroPage() {
  return (
    <main className="flex min-h-dvh items-center justify-center bg-slate-50 px-4">
      <div className="w-full max-w-sm space-y-6 rounded-xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="space-y-1 text-center">
          <h1 className="text-xl font-semibold text-slate-900">Solicitar cuenta</h1>
          <p className="text-sm text-slate-600">Un administrador debe aprobarla antes de que puedas entrar.</p>
        </div>
        <RegisterForm />
        <p className="text-center text-sm text-slate-600">
          ¿Ya tienes cuenta?{" "}
          <Link href="/login" className="font-medium underline">
            Inicia sesión
          </Link>
        </p>
      </div>
    </main>
  );
}
