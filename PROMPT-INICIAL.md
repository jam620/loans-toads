# Prompt inicial para Claude Code

Copia y pega esto al abrir Claude Code en esta carpeta:

---

Construye el MVP descrito en `ESPECIFICACION-MVP.md` siguiendo las convenciones de
`CLAUDE.md`. Es una app web responsive de inventario de préstamos de equipos de
laboratorio: Next.js 15 (App Router) + TypeScript, Tailwind + shadcn/ui, Prisma +
PostgreSQL (Neon), Auth.js v5 con credenciales y roles (ADMIN / ENCARGADO), Server
Actions con validación Zod, para desplegar en Vercel.

Empieza así:
1. Haz un plan corto y muéstramelo antes de generar código.
2. Crea el scaffold del proyecto y el esquema Prisma del documento.
3. Deja un seed que cree un usuario ADMIN (desde variables de entorno), las categorías
   base (Raspberry Pi 1/2/3/4, Microcontrolador, Disco duro, Otro) y datos de ejemplo.
4. Implementa login + protección de rutas, luego CRUD de equipos y prestatarios, y
   después el flujo de préstamo/devolución transaccional y el dashboard.

Antes de tocar la base de datos pregúntame por el `DATABASE_URL` de Neon (o dime los
pasos exactos para crear el proyecto gratis en Neon y obtener la cadena de conexión).
Usa `.env.example` para documentar todas las variables y no subas `.env`.

Quiero cumplir todos los "Criterios de aceptación del MVP" de la sección 10.

---
