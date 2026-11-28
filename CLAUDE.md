# CLAUDE.md — Contexto del proyecto

App de **inventario de préstamos de equipos de laboratorio** (UTP). Lee
`ESPECIFICACION-MVP.md` para el detalle completo del alcance, modelo de datos y pantallas.

## Stack (no cambiar sin pedirlo)
- Next.js 15 (App Router) + TypeScript
- Tailwind CSS + shadcn/ui
- Prisma + PostgreSQL (Neon serverless)
- Auth.js v5 (NextAuth), credenciales + bcrypt
- Server Actions para todas las mutaciones; Zod para validar
- Despliegue en Vercel

## Convenciones
- Idioma de la interfaz: **español**.
- Toda mutación va en una Server Action con validación Zod y chequeo de autorización
  en el servidor (ADMIN vs ENCARGADO). No confiar solo en ocultar botones.
- Nunca exponer `passwordHash` ni secretos al cliente.
- Operaciones que cambian `Asset.status` + crean/cierran `Loan` van en una
  transacción Prisma.
- Estado `VENCIDO` se calcula al leer (préstamo ACTIVO con `dueAt < ahora`).
- Secretos solo por variables de entorno; `.env` en `.gitignore`, mantener `.env.example`.

## Comandos
- `npm run dev` — desarrollo
- `npx prisma migrate dev` — migraciones
- `npx prisma db seed` — datos semilla
- `npm run build` — build de producción

## Orden sugerido de construcción
1. Scaffold Next.js + Tailwind + shadcn/ui.
2. Prisma schema + primera migración + seed (admin, categorías, ejemplos).
3. Auth.js (login, sesión, roles, middleware de protección de rutas).
4. CRUD de equipos y prestatarios.
5. Flujo de préstamo y devolución (transaccional).
6. Dashboard con KPIs y vencidos.
7. Gestión de usuarios (solo ADMIN).
8. Pulido responsive/móvil y README de despliegue en Vercel.
