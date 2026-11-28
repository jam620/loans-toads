import Link from "next/link";
import { LoginForm } from "@/components/login-form";

export default function LoginPage() {
  return (
    <main className="flex min-h-dvh items-center justify-center bg-slate-50 px-4">
      <div className="w-full max-w-sm space-y-6 rounded-xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="space-y-1 text-center">
          <h1 className="text-xl font-semibold text-slate-900">Préstamos de equipos</h1>
          <p className="text-sm text-slate-600">Laboratorio UTP · Acceso para personal</p>
        </div>
        <LoginForm />
        <p className="text-center text-sm text-slate-600">
          ¿No tienes cuenta?{" "}
          <Link href="/registro" className="font-medium underline">
            Solicitar acceso
          </Link>
        </p>
      </div>
    </main>
  );
}
