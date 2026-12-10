import "dotenv/config";
import { seedDatabaseIfEmpty } from "../lib/db-bootstrap";
import { prisma } from "../lib/prisma";

async function main() {
  await seedDatabaseIfEmpty();
  const [services, references, packages, faqs, projects, settings] = await Promise.all([
    prisma.service.count(),
    prisma.serviceReference.count(),
    prisma.packageScheme.count(),
    prisma.faqItem.count(),
    prisma.homeProject.count(),
    prisma.siteSetting.count(),
  ]);
  console.log(
    `Seed selesai: ${services} layanan, ${references} referensi, ${packages} skema paket, ${faqs} FAQ, ${projects} proyek beranda, ${settings} pengaturan.`,
  );
}

main()
  .catch((error) => {
    console.error("Seed gagal:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
