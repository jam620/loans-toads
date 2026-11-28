import { PrismaClient, Role, BorrowerType } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const CATEGORIES = [
  { name: "Raspberry Pi 1", slug: "raspberry-pi-1" },
  { name: "Raspberry Pi 2", slug: "raspberry-pi-2" },
  { name: "Raspberry Pi 3", slug: "raspberry-pi-3" },
  { name: "Raspberry Pi 4", slug: "raspberry-pi-4" },
  { name: "Microcontrolador", slug: "microcontrolador" },
  { name: "Disco duro", slug: "disco-duro" },
  { name: "Otro", slug: "otro" },
];

const ASSETS = [
  { tag: "UTP-RPI4-001", name: "Raspberry Pi 4 Model B 4 GB", category: "raspberry-pi-4", model: "4B", location: "Gabinete A1" },
  { tag: "UTP-RPI4-002", name: "Raspberry Pi 4 Model B 8 GB", category: "raspberry-pi-4", model: "4B", location: "Gabinete A1" },
  { tag: "UTP-RPI3-001", name: "Raspberry Pi 3 Model B+", category: "raspberry-pi-3", model: "3B+", location: "Gabinete A2" },
  { tag: "UTP-RPI2-001", name: "Raspberry Pi 2 Model B", category: "raspberry-pi-2", model: "2B", location: "Gabinete A2" },
  { tag: "UTP-MCU-001", name: "Arduino Uno R3", category: "microcontrolador", model: "Uno R3", location: "Cajón B1" },
  { tag: "UTP-HDD-001", name: "Disco duro externo 1 TB", category: "disco-duro", model: "USB 3.0", location: "Cajón C1" },
];

const BORROWERS = [
  { fullName: "Prestatario de prueba 1", idNumber: "PRUEBA-0001", type: BorrowerType.ESTUDIANTE, email: null },
  { fullName: "Prestatario de prueba 2", idNumber: "PRUEBA-0002", type: BorrowerType.DOCENTE, email: null },
];

async function main() {
  const email = process.env.SEED_ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.SEED_ADMIN_PASSWORD;
  if (!email || !password) {
    throw new Error("Define SEED_ADMIN_EMAIL y SEED_ADMIN_PASSWORD en las variables de entorno.");
  }
  if (password.length < 8) {
    throw new Error("SEED_ADMIN_PASSWORD debe tener al menos 8 caracteres.");
  }

  // El admin se crea solo si no existe; no se sobrescribe la contraseña en re-ejecuciones.
  await prisma.user.upsert({
    where: { email },
    update: {},
    create: {
      name: "Administrador",
      email,
      role: Role.ADMIN,
      passwordHash: await bcrypt.hash(password, 12),
    },
  });

  for (const category of CATEGORIES) {
    await prisma.category.upsert({
      where: { slug: category.slug },
      update: {},
      create: category,
    });
  }

  const categories = await prisma.category.findMany({ select: { id: true, slug: true } });
  const categoryId = new Map(categories.map((c) => [c.slug, c.id]));

  for (const asset of ASSETS) {
    const categoryIdForAsset = categoryId.get(asset.category);
    if (!categoryIdForAsset) throw new Error(`Categoría no encontrada: ${asset.category}`);
    await prisma.asset.upsert({
      where: { tag: asset.tag },
      update: {},
      create: {
        tag: asset.tag,
        name: asset.name,
        model: asset.model,
        location: asset.location,
        categoryId: categoryIdForAsset,
      },
    });
  }

  for (const borrower of BORROWERS) {
    await prisma.borrower.upsert({
      where: { idNumber: borrower.idNumber },
      update: {},
      create: borrower,
    });
  }

  console.log(
    `Seed listo: 1 admin, ${CATEGORIES.length} categorías, ${ASSETS.length} equipos, ${BORROWERS.length} prestatarios.`,
  );
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
