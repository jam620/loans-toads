import type { NextAuthConfig } from "next-auth";

// Configuración compatible con Edge (sin Prisma ni bcrypt).
// La usa el middleware para proteger rutas; auth.ts añade el proveedor real.
export const authConfig = {
  pages: { signIn: "/login" },
  session: { strategy: "jwt" },
  providers: [],
  callbacks: {
    authorized({ auth, request: { nextUrl } }) {
      const isLoggedIn = !!auth?.user;
      const isPublicAuthPage =
        nextUrl.pathname.startsWith("/login") || nextUrl.pathname.startsWith("/registro");
      const isPublicSelfService = nextUrl.pathname.startsWith("/autoservicio");

      if (isPublicSelfService) return true;

      if (isPublicAuthPage) {
        if (isLoggedIn) return Response.redirect(new URL("/", nextUrl));
        return true;
      }
      return isLoggedIn;
    },
  },
} satisfies NextAuthConfig;
