# Préstamos de equipos de laboratorio (UTP)

App web responsive para registrar quién tiene prestado qué equipo, desde cuándo y hasta cuándo,
y controlar devoluciones, equipos disponibles y préstamos vencidos.

**Stack:** Next.js 15 (App Router) · TypeScript · Tailwind CSS · Prisma · PostgreSQL (Neon) ·
Auth.js v5 (credenciales + bcrypt) · Server Actions con Zod · Vercel.

Alcance y modelo de datos: ver [`ESPECIFICACION-MVP.md`](ESPECIFICACION-MVP.md). Convenciones: [`CLAUDE.md`](CLAUDE.md).

## Requisitos

- Node.js 20 o superior y npm.
- Una base de datos PostgreSQL en [Neon](https://neon.tech) (plan gratuito).

## 1. Crear la base de datos en Neon

1. Entra a Neon y crea un proyecto (región cercana, p. ej. São Paulo o Estados Unidos Este).
2. En el panel del proyecto, pulsa **Connect** y copia dos cadenas:
   - **Pooled** (host con `-pooler`) → será `DATABASE_URL`.
   - **Direct** (sin `-pooler`) → será `DIRECT_URL`.
3. Ambas incluyen `?sslmode=require`; conserva ese parámetro.

## 2. Configurar el entorno local

```bash
npm install
cp .env.example .env        # en Windows PowerShell: Copy-Item .env.example .env
```

Edita `.env` y completa:

| Variable | Valor |
|---|---|
| `DATABASE_URL` | Cadena pooled de Neon |
| `DIRECT_URL` | Cadena direct de Neon |
| `AUTH_SECRET` | `openssl rand -base64 32` (o cualquier cadena larga aleatoria) |
| `AUTH_URL` | `http://localhost:3000` |
| `SEED_ADMIN_EMAIL` | Correo del administrador inicial |
| `SEED_ADMIN_PASSWORD` | Contraseña del administrador (mínimo 8 caracteres) |

## 3. Crear tablas y datos de prueba

```bash
npx prisma migrate dev      # aplica la migración inicial (prisma/migrations)
npx prisma db seed          # crea el ADMIN, las categorías, 6 equipos y 2 prestatarios
```

El seed es re-ejecutable: no duplica registros ni cambia la contraseña del admin existente.

## 4. Ejecutar en desarrollo

```bash
npm run dev
```

Abre <http://localhost:3000> e inicia sesión con `SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD`.

**Prueba de punta a punta:** en **Equipos** elige un equipo disponible → **Prestar** → elige
el prestatario de prueba → **Registrar préstamo** → abre el préstamo → **Registrar devolución**.

## Roles

- **ADMIN:** todo lo del encargado, más gestión de usuarios (`/usuarios`) y categorías.
- **ENCARGADO:** equipos, prestatarios, préstamos y devoluciones.

Las restricciones se comprueban en el servidor (Server Actions y páginas), no solo ocultando botones.

## Scripts

| Comando | Uso |
|---|---|
| `npm run dev` | Desarrollo |
| `npx prisma migrate dev` | Crear/aplicar migraciones en desarrollo |
| `npx prisma db seed` | Datos semilla |
| `npm run build` | Build de producción (genera el cliente Prisma antes) |

## 5. Desplegar en Vercel

1. Sube el repositorio a GitHub (`.env` no se sube; está en `.gitignore`).
2. En Vercel: **Add New → Project** y selecciona el repositorio. El framework se detecta como Next.js.
3. En **Settings → Environment Variables** agrega `DATABASE_URL`, `DIRECT_URL`, `AUTH_SECRET`,
   `AUTH_URL` (con la URL de producción, p. ej. `https://<app>.vercel.app`) y, si vas a sembrar
   desde tu máquina, no hace falta subir las variables `SEED_*`.
4. Pulsa **Deploy**. El build ejecuta `prisma generate` y luego `next build`.
5. Aplica las migraciones contra Neon desde tu máquina, apuntando a la cadena directa:
   ```bash
   npx prisma migrate deploy
   npx prisma db seed
   ```
   (Usa los mismos valores de `.env` locales que apuntan a la base de producción.)

## Estructura principal

```
app/(app)/            Páginas protegidas (dashboard, equipos, prestatarios, préstamos, usuarios)
app/login/            Inicio de sesión
lib/actions/          Server Actions (mutaciones) con validación Zod y autorización
lib/domain.ts         Constantes, formatos de fecha (America/Bogota) y estado VENCIDO derivado
lib/session.ts        Comprobación de sesión y rol (ADMIN / ENCARGADO)
prisma/schema.prisma  Modelo de datos
prisma/seed.ts        Datos semilla
```

## Extensiones futuras previstas

Escaneo de QR (el campo de búsqueda ya usa la etiqueta `tag`), notificaciones por correo de
vencimientos, impresión de etiquetas y fotos de equipos.
