import fs from "node:fs";
import path from "node:path";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { PrismaClient } from "@/generated/prisma/client";

const DEFAULT_DB_PATH = "./data/jcp.db";

export function resolveSqliteFilePath(): string {
  const rawUrl = process.env.DATABASE_URL?.trim() || `file:${DEFAULT_DB_PATH}`;
  const stripped = rawUrl.startsWith("file:") ? rawUrl.slice(5) : rawUrl;
  return path.resolve(/*turbopackIgnore: true*/ process.cwd(), stripped);
}

export function resolveDatabaseUrl(): string {
  const filePath = resolveSqliteFilePath();
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  return `file:${filePath}`;
}

const globalForPrisma = globalThis as unknown as {
  prisma?: PrismaClient;
  prismaSchemaVersion?: number;
};

const PRISMA_SCHEMA_VERSION = 2;

function createPrismaClient(): PrismaClient {
  const url = resolveDatabaseUrl();
  const adapter = new PrismaBetterSqlite3({ url });
  return new PrismaClient({ adapter });
}

function getPrismaClient(): PrismaClient {
  if (
    globalForPrisma.prisma &&
    globalForPrisma.prismaSchemaVersion === PRISMA_SCHEMA_VERSION &&
    "homeProject" in globalForPrisma.prisma
  ) {
    return globalForPrisma.prisma;
  }

  if (globalForPrisma.prisma) {
    void globalForPrisma.prisma.$disconnect().catch(() => {});
  }

  const client = createPrismaClient();
  if (process.env.NODE_ENV !== "production") {
    globalForPrisma.prisma = client;
    globalForPrisma.prismaSchemaVersion = PRISMA_SCHEMA_VERSION;
  }
  return client;
}

export const prisma: PrismaClient = getPrismaClient();
