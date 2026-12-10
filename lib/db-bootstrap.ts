import Database from "better-sqlite3";
import {
  defaultFaqItems,
  defaultHomeProjects,
  defaultPackageSchemes,
  defaultSiteSettings,
} from "@/lib/default-data";
import { prisma, resolveSqliteFilePath } from "@/lib/prisma";
import { services as defaultServices } from "@/lib/services";

const SCHEMA_STATEMENTS = [
  `CREATE TABLE IF NOT EXISTS "Lead" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "name" TEXT NOT NULL,
    "whatsapp" TEXT NOT NULL,
    "serviceSlug" TEXT,
    "message" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'NEW',
    "notes" TEXT NOT NULL DEFAULT '',
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS "Service" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "slug" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "pageDescription" TEXT NOT NULL,
    "detailParagraphs" TEXT NOT NULL,
    "examples" TEXT NOT NULL,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS "ServiceReference" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "serviceId" INTEGER NOT NULL,
    "name" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "note" TEXT NOT NULL,
    "href" TEXT NOT NULL,
    "previewImage" TEXT NOT NULL DEFAULT '',
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "ServiceReference_serviceId_fkey" FOREIGN KEY ("serviceId") REFERENCES "Service" ("id") ON DELETE CASCADE ON UPDATE CASCADE
  )`,
  `CREATE TABLE IF NOT EXISTS "PackageScheme" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "code" TEXT NOT NULL,
    "tag" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "badge" TEXT NOT NULL DEFAULT '',
    "timeline" TEXT NOT NULL,
    "suitableFor" TEXT NOT NULL,
    "highlights" TEXT NOT NULL,
    "ctaLabel" TEXT NOT NULL,
    "waMessage" TEXT NOT NULL,
    "isFeatured" BOOLEAN NOT NULL DEFAULT false,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS "FaqItem" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "question" TEXT NOT NULL,
    "answer" TEXT NOT NULL,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS "SiteSetting" (
    "key" TEXT NOT NULL PRIMARY KEY,
    "value" TEXT NOT NULL,
    "updatedAt" DATETIME NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS "HomeProject" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "title" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "badgeLabel" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "href" TEXT NOT NULL,
    "imageUrl" TEXT NOT NULL DEFAULT '',
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
  )`,
  `CREATE INDEX IF NOT EXISTS "Lead_status_idx" ON "Lead"("status")`,
  `CREATE INDEX IF NOT EXISTS "Lead_createdAt_idx" ON "Lead"("createdAt")`,
  `CREATE UNIQUE INDEX IF NOT EXISTS "Service_slug_key" ON "Service"("slug")`,
  `CREATE INDEX IF NOT EXISTS "Service_sortOrder_idx" ON "Service"("sortOrder")`,
  `CREATE INDEX IF NOT EXISTS "ServiceReference_serviceId_sortOrder_idx" ON "ServiceReference"("serviceId", "sortOrder")`,
  `CREATE UNIQUE INDEX IF NOT EXISTS "PackageScheme_code_key" ON "PackageScheme"("code")`,
  `CREATE INDEX IF NOT EXISTS "PackageScheme_sortOrder_idx" ON "PackageScheme"("sortOrder")`,
  `CREATE INDEX IF NOT EXISTS "FaqItem_sortOrder_idx" ON "FaqItem"("sortOrder")`,
  `CREATE INDEX IF NOT EXISTS "HomeProject_sortOrder_idx" ON "HomeProject"("sortOrder")`,
];

const BOOTSTRAP_SCHEMA_VERSION = 2;

const globalForBootstrap = globalThis as unknown as {
  dbBootstrapPromise?: Promise<void>;
  dbBootstrapVersion?: number;
};

function ensureSqliteTables(): void {
  const dbPath = resolveSqliteFilePath();
  const db = new Database(dbPath);
  try {
    db.pragma("journal_mode = WAL");
    db.pragma("foreign_keys = ON");
    for (const statement of SCHEMA_STATEMENTS) {
      db.exec(statement);
    }
  } finally {
    db.close();
  }
}

export async function seedDatabaseIfEmpty(): Promise<void> {
  ensureSqliteTables();

  const serviceCount = await prisma.service.count();
  if (serviceCount === 0) {
    for (let i = 0; i < defaultServices.length; i += 1) {
      const item = defaultServices[i];
      await prisma.service.create({
        data: {
          slug: item.slug,
          title: item.title,
          description: item.description,
          pageDescription: item.pageDescription,
          detailParagraphs: JSON.stringify(item.detailParagraphs),
          examples: JSON.stringify(item.examples),
          sortOrder: i + 1,
          references: {
            create: item.references.map((ref, refIndex) => ({
              name: ref.name,
              category: ref.category,
              note: ref.note,
              href: ref.href,
              previewImage: ref.previewImage ?? "",
              sortOrder: refIndex + 1,
            })),
          },
        },
      });
    }
  }

  const packageCount = await prisma.packageScheme.count();
  if (packageCount === 0) {
    for (let i = 0; i < defaultPackageSchemes.length; i += 1) {
      const pkg = defaultPackageSchemes[i];
      await prisma.packageScheme.create({
        data: {
          code: pkg.code,
          tag: pkg.tag,
          title: pkg.title,
          badge: pkg.badge,
          timeline: pkg.timeline,
          suitableFor: pkg.suitableFor,
          highlights: JSON.stringify(pkg.highlights),
          ctaLabel: pkg.ctaLabel,
          waMessage: pkg.waMessage,
          isFeatured: pkg.isFeatured,
          sortOrder: i + 1,
        },
      });
    }
  }

  const faqCount = await prisma.faqItem.count();
  if (faqCount === 0) {
    for (let i = 0; i < defaultFaqItems.length; i += 1) {
      const faq = defaultFaqItems[i];
      await prisma.faqItem.create({
        data: {
          question: faq.question,
          answer: faq.answer,
          sortOrder: i + 1,
        },
      });
    }
  }

  const projectCount = await prisma.homeProject.count();
  if (projectCount === 0) {
    for (let i = 0; i < defaultHomeProjects.length; i += 1) {
      const project = defaultHomeProjects[i];
      await prisma.homeProject.create({
        data: {
          title: project.title,
          category: project.category,
          badgeLabel: project.badgeLabel,
          description: project.description,
          href: project.href,
          imageUrl: project.imageUrl,
          sortOrder: i + 1,
        },
      });
    }
  }

  for (const [key, value] of Object.entries(defaultSiteSettings)) {
    await prisma.siteSetting.upsert({
      where: { key },
      update: {},
      create: { key, value },
    });
  }
}

export async function ensureDatabaseReady(): Promise<void> {
  if (
    !globalForBootstrap.dbBootstrapPromise ||
    globalForBootstrap.dbBootstrapVersion !== BOOTSTRAP_SCHEMA_VERSION
  ) {
    globalForBootstrap.dbBootstrapVersion = BOOTSTRAP_SCHEMA_VERSION;
    globalForBootstrap.dbBootstrapPromise = seedDatabaseIfEmpty().catch((error) => {
      globalForBootstrap.dbBootstrapPromise = undefined;
      throw error;
    });
  }
  await globalForBootstrap.dbBootstrapPromise;
}
