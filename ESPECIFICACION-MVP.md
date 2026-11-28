# Especificación MVP — Inventario de Préstamos de Equipos de Laboratorio (UTP)

> Documento de referencia para generar el MVP con **Claude Code**.
> Dominio: préstamo y devolución de equipos de laboratorio (Raspberry Pi 1/2/3/4,
> microcontroladores, discos duros y otros dispositivos).

---

## 1. Objetivo

App web (responsive, usable en móvil) para que el personal del laboratorio registre
**quién tiene prestado qué equipo, desde cuándo y hasta cuándo**, y controle
devoluciones, equipos disponibles y préstamos vencidos. Multiusuario con login.

**Fuera de alcance del MVP** (dejar como extensiones futuras): escaneo de QR con la
cámara, notificaciones por correo de vencimientos, impresión de etiquetas QR, fotos
de equipos, reportes avanzados. El código debe quedar preparado para añadirlas.

---

## 2. Stack técnico (decidido)

| Capa            | Elección                                              |
|-----------------|-------------------------------------------------------|
| Framework       | **Next.js 15 (App Router) + TypeScript**              |
| UI              | **Tailwind CSS + shadcn/ui**                          |
| Mutaciones      | **Server Actions** (sin API REST separada)            |
| Validación      | **Zod**                                               |
| ORM             | **Prisma**                                            |
| Base de datos   | **PostgreSQL serverless (Neon)** — plan gratis        |
| Auth            | **Auth.js v5 (NextAuth)** — credenciales + bcrypt     |
| Hosting         | **Vercel**                                            |

Razón de la base de datos: Neon es Postgres serverless, se integra nativo con Vercel,
tiene capa gratuita y no requiere servidor que mantener ("algo leve"). Alternativa
equivalente: Vercel Postgres o Turso/libSQL.

---

## 3. Roles de usuario

- **ADMIN**: todo lo del encargado + gestiona usuarios del sistema (alta/baja/roles)
  y categorías.
- **ENCARGADO**: opera el día a día — equipos, prestatarios, préstamos y devoluciones.

El login es para el **personal** que opera la app. Los **prestatarios** (estudiantes,
docentes) NO tienen cuenta; son registros dentro del sistema.

---

## 4. Modelo de datos (Prisma)

```prisma
model User {
  id           String   @id @default(cuid())
  name         String
  email        String   @unique
  passwordHash String
  role         Role     @default(ENCARGADO)
  createdAt    DateTime @default(now())
  checkouts    Loan[]   @relation("checkoutBy")
  checkins     Loan[]   @relation("checkinBy")
}

enum Role { ADMIN ENCARGADO }

model Category {
  id     String  @id @default(cuid())
  name   String  @unique      // "Raspberry Pi 4", "Disco duro", "Microcontrolador"
  slug   String  @unique
  assets Asset[]
}

model Asset {
  id           String      @id @default(cuid())
  tag          String      @unique            // etiqueta física, p.ej. UTP-RPI4-001
  name         String                          // nombre legible
  categoryId   String
  category     Category    @relation(fields: [categoryId], references: [id])
  model        String?
  serialNumber String?
  status       AssetStatus @default(DISPONIBLE)
  location     String?                         // estante / gabinete
  notes        String?
  createdAt    DateTime    @default(now())
  loans        Loan[]
}

enum AssetStatus { DISPONIBLE PRESTADO MANTENIMIENTO BAJA }

model Borrower {
  id        String       @id @default(cuid())
  fullName  String
  idNumber  String       @unique              // cédula o carné estudiantil
  type      BorrowerType @default(ESTUDIANTE)
  email     String?
  phone     String?
  notes     String?
  createdAt DateTime     @default(now())
  loans     Loan[]
}

enum BorrowerType { ESTUDIANTE DOCENTE EXTERNO }

model Loan {
  id           String     @id @default(cuid())
  assetId      String
  asset        Asset      @relation(fields: [assetId], references: [id])
  borrowerId   String
  borrower     Borrower   @relation(fields: [borrowerId], references: [id])
  checkoutById String
  checkoutBy   User       @relation("checkoutBy", fields: [checkoutById], references: [id])
  checkinById  String?
  checkinBy    User?      @relation("checkinBy", fields: [checkinById], references: [id])
  checkoutAt   DateTime   @default(now())
  dueAt        DateTime                        // fecha de devolución esperada
  returnedAt   DateTime?
  status       LoanStatus @default(ACTIVO)
  conditionOut String?                         // condición al entregar
  conditionIn  String?                         // condición al recibir
  notes        String?
  createdAt    DateTime   @default(now())
}

enum LoanStatus { ACTIVO DEVUELTO VENCIDO }
```

**Reglas de negocio:**
- Un préstamo = **un equipo** (para simplificar el MVP). Si un prestatario lleva
  varios equipos, se crean varios préstamos. (Extensión futura: préstamo con varios ítems.)
- Solo se puede prestar un `Asset` en estado `DISPONIBLE`. Al registrar el préstamo:
  `Asset.status -> PRESTADO` (en una transacción con la creación del `Loan`).
- Al registrar la devolución: `Loan.status -> DEVUELTO`, `returnedAt = now()`,
  `Asset.status -> DISPONIBLE`, y se guarda `checkinBy` + `conditionIn`.
- `VENCIDO` es un estado **derivado**: un préstamo `ACTIVO` con `dueAt < ahora` se
  muestra como vencido. Calcularlo al leer (no hace falta un cron para el MVP);
  opcionalmente un job puede materializarlo.
- No se puede borrar un `Asset` o `Borrower` con préstamos activos.

---

## 5. Pantallas / rutas

| Ruta                     | Descripción                                                        | Acceso    |
|--------------------------|--------------------------------------------------------------------|-----------|
| `/login`                 | Inicio de sesión (email + contraseña)                              | público   |
| `/` (dashboard)          | KPIs: disponibles, prestados, préstamos activos, **vencidos**; lista de activos y vencidos | logueado |
| `/equipos`               | Listado con búsqueda y filtros (categoría, estado) + badge de estado | logueado |
| `/equipos/nuevo`         | Alta de equipo                                                     | logueado  |
| `/equipos/[id]`          | Detalle + historial de préstamos del equipo + editar               | logueado  |
| `/prestatarios`          | Listado con búsqueda                                                | logueado  |
| `/prestatarios/nuevo`    | Alta de prestatario                                                | logueado  |
| `/prestatarios/[id]`     | Detalle + historial                                                | logueado  |
| `/prestamos`             | Historial de préstamos con filtros (estado, fechas)                | logueado  |
| `/prestamos/nuevo`       | **Registrar préstamo**: elegir equipo disponible + prestatario + fecha esperada | logueado |
| `/prestamos/[id]`        | Detalle del préstamo + botón **Registrar devolución**              | logueado  |
| `/usuarios`              | Gestión de usuarios del sistema                                    | **ADMIN** |

**Flujos clave:**
1. **Prestar**: `/prestamos/nuevo` → seleccionar equipo (solo DISPONIBLES), seleccionar
   o crear prestatario, fijar `dueAt` (por defecto +7 días), condición de salida → guardar.
2. **Devolver**: desde `/prestamos/[id]` o lista de activos → botón "Devolver" →
   registrar condición de entrada → guardar.

---

## 6. UX y móvil

- Layout responsive. En móvil: navegación inferior o menú colapsable, botones grandes.
- Acciones rápidas visibles: **Nuevo préstamo** y **Devolver** accesibles en 1-2 toques.
- Búsqueda de equipo por `tag` o nombre en la pantalla de préstamo (pensado para que
  luego sea fácil añadir escaneo de QR que rellene el `tag`).
- Badges de estado con color (DISPONIBLE=verde, PRESTADO=ámbar, VENCIDO=rojo,
  MANTENIMIENTO=gris, BAJA=tachado).
- Idioma: **español**.

---

## 7. Datos semilla (seed)

Script `prisma/seed.ts` que cree:
- Un usuario **ADMIN** inicial (email y contraseña vía variables de entorno
  `SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD`, no hardcodeados).
- Categorías base: `Raspberry Pi`, `Raspberry Pi 2`, `Raspberry Pi 3`,
  `Raspberry Pi 4`, `Microcontrolador`, `Disco duro`, `Otro`.
- 5-6 equipos de ejemplo y 2 prestatarios de ejemplo para probar.

---

## 8. Variables de entorno

```
DATABASE_URL=            # Neon Postgres (connection string con pooling)
DIRECT_URL=              # Neon direct (para migraciones Prisma)
AUTH_SECRET=             # openssl rand -base64 32
AUTH_URL=                # en producción: https://<app>.vercel.app
SEED_ADMIN_EMAIL=
SEED_ADMIN_PASSWORD=
```

Incluir `.env.example` con estas claves (sin valores) y `.env` en `.gitignore`.

---

## 9. Calidad y entregables

- TypeScript estricto, validación con Zod en cada Server Action.
- Autorización comprobada en servidor (no solo ocultar botones): rutas/acciones de
  ADMIN rechazan a ENCARGADO.
- Contraseñas con bcrypt; nunca exponer `passwordHash`.
- `README.md` con: requisitos, cómo crear la BD en Neon, `npm install`,
  `prisma migrate dev`, `prisma db seed`, `npm run dev`, y pasos de despliegue en Vercel.
- Datos de prueba que permitan hacer un préstamo y una devolución de punta a punta.

---

## 10. Criterios de aceptación del MVP

- [ ] Puedo iniciar sesión como ADMIN y como ENCARGADO.
- [ ] Puedo dar de alta un equipo con categoría y etiqueta única.
- [ ] Puedo registrar un prestatario.
- [ ] Puedo registrar un préstamo; el equipo pasa a PRESTADO y no aparece como disponible.
- [ ] Puedo registrar la devolución; el equipo vuelve a DISPONIBLE.
- [ ] El dashboard muestra conteos correctos y resalta los préstamos vencidos.
- [ ] Solo ADMIN puede entrar a `/usuarios`.
- [ ] La app se ve y se usa bien en móvil.
- [ ] Despliega en Vercel con la base de datos de Neon.
