import { revalidatePath } from "next/cache";
import { ensureDatabaseReady } from "@/lib/db-bootstrap";
import {
  defaultFaqItems,
  defaultHomeProjects,
  defaultPackageSchemes,
  defaultSiteSettings,
  type SiteSettingsMap,
} from "@/lib/default-data";
import { prisma } from "@/lib/prisma";
import type { ServicePageData, ServiceReference } from "@/lib/services";
import { services as fallbackServices } from "@/lib/services";

export interface CmsServiceReference extends ServiceReference {
  id: number;
  serviceId: number;
  sortOrder: number;
}

export interface CmsService extends Omit<ServicePageData, "scopeItems" | "preparationSteps" | "references"> {
  id: number;
  sortOrder: number;
  references: CmsServiceReference[];
}

export interface CmsPackageScheme {
  id: number;
  code: string;
  tag: string;
  title: string;
  badge: string;
  timeline: string;
  suitableFor: string;
  highlights: string[];
  ctaLabel: string;
  waMessage: string;
  isFeatured: boolean;
  sortOrder: number;
}

export interface CmsFaqItem {
  id: number;
  question: string;
  answer: string;
  sortOrder: number;
}

export interface CmsHomeProject {
  id: number;
  title: string;
  category: string;
  badgeLabel: string;
  description: string;
  href: string;
  imageUrl: string;
  sortOrder: number;
}

const CMS_CACHE_TTL_MS = 60_000;

interface CacheEntry<T> {
  value: T;
  expiresAt: number;
}

const globalForCmsCache = globalThis as unknown as {
  jcpCmsCache?: Map<string, CacheEntry<unknown>>;
  jcpCmsInflight?: Map<string, Promise<unknown>>;
};

const cmsCache = (globalForCmsCache.jcpCmsCache ??= new Map<string, CacheEntry<unknown>>());
const cmsInflight = (globalForCmsCache.jcpCmsInflight ??= new Map<string, Promise<unknown>>());

async function cachedCmsRead<T>(key: string, loader: () => Promise<T>): Promise<T> {
  const now = Date.now();
  const cached = cmsCache.get(key) as CacheEntry<T> | undefined;
  if (cached && cached.expiresAt > now) {
    return cached.value;
  }

  const running = cmsInflight.get(key) as Promise<T> | undefined;
  if (running) {
    return running;
  }

  const promise = loader()
    .then((value) => {
      cmsCache.set(key, { value, expiresAt: Date.now() + CMS_CACHE_TTL_MS });
      return value;
    })
    .finally(() => {
      cmsInflight.delete(key);
    });

  cmsInflight.set(key, promise);
  return promise;
}

export function invalidateCmsCache(): void {
  cmsCache.clear();
  cmsInflight.clear();
}

function parseJsonStringArray(raw: string): string[] {
  try {
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed.filter((item): item is string => typeof item === "string" && item.trim().length > 0);
    }
    return [];
  } catch {
    return [];
  }
}

export async function getCmsServices(): Promise<CmsService[]> {
  return cachedCmsRead("services", async () => {
    try {
      await ensureDatabaseReady();
      const rows = await prisma.service.findMany({
        orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
        include: {
          references: {
            orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
          },
        },
      });

      return rows.map((row) => ({
        id: row.id,
        slug: row.slug,
        title: row.title,
        description: row.description,
        pageDescription: row.pageDescription,
        detailParagraphs: parseJsonStringArray(row.detailParagraphs),
        examples: parseJsonStringArray(row.examples),
        sortOrder: row.sortOrder,
        references: row.references.map((ref) => ({
          id: ref.id,
          serviceId: ref.serviceId,
          name: ref.name,
          category: ref.category,
          note: ref.note,
          href: ref.href,
          previewImage: ref.previewImage || undefined,
          sortOrder: ref.sortOrder,
        })),
      }));
    } catch {
      return fallbackServices.map((item, idx) => ({
        id: idx + 1,
        slug: item.slug,
        title: item.title,
        description: item.description,
        pageDescription: item.pageDescription,
        detailParagraphs: [...item.detailParagraphs],
        examples: [...item.examples],
        sortOrder: idx + 1,
        references: item.references.map((ref, refIdx) => ({
          id: idx * 100 + refIdx + 1,
          serviceId: idx + 1,
          name: ref.name,
          category: ref.category,
          note: ref.note,
          href: ref.href,
          previewImage: ref.previewImage,
          sortOrder: refIdx + 1,
        })),
      }));
    }
  });
}

export async function getCmsServiceBySlug(slug: string): Promise<CmsService | null> {
  const all = await getCmsServices();
  return all.find((item) => item.slug === slug) ?? null;
}

export async function getCmsPackages(): Promise<CmsPackageScheme[]> {
  return cachedCmsRead("packages", async () => {
    try {
      await ensureDatabaseReady();
      const rows = await prisma.packageScheme.findMany({
        orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
      });
      return rows.map((row) => ({
        id: row.id,
        code: row.code,
        tag: row.tag,
        title: row.title,
        badge: row.badge,
        timeline: row.timeline,
        suitableFor: row.suitableFor,
        highlights: parseJsonStringArray(row.highlights),
        ctaLabel: row.ctaLabel,
        waMessage: row.waMessage,
        isFeatured: row.isFeatured,
        sortOrder: row.sortOrder,
      }));
    } catch {
      return defaultPackageSchemes.map((pkg, idx) => ({
        id: idx + 1,
        code: pkg.code,
        tag: pkg.tag,
        title: pkg.title,
        badge: pkg.badge,
        timeline: pkg.timeline,
        suitableFor: pkg.suitableFor,
        highlights: [...pkg.highlights],
        ctaLabel: pkg.ctaLabel,
        waMessage: pkg.waMessage,
        isFeatured: pkg.isFeatured,
        sortOrder: idx + 1,
      }));
    }
  });
}

export async function getCmsFaqs(): Promise<CmsFaqItem[]> {
  return cachedCmsRead("faqs", async () => {
    try {
      await ensureDatabaseReady();
      const rows = await prisma.faqItem.findMany({
        orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
      });
      return rows.map((row) => ({
        id: row.id,
        question: row.question,
        answer: row.answer,
        sortOrder: row.sortOrder,
      }));
    } catch {
      return defaultFaqItems.map((item, idx) => ({
        id: idx + 1,
        question: item.question,
        answer: item.answer,
        sortOrder: idx + 1,
      }));
    }
  });
}

export async function getCmsHomeProjects(): Promise<CmsHomeProject[]> {
  return cachedCmsRead("homeProjects", async () => {
    try {
      await ensureDatabaseReady();
      const rows = await prisma.homeProject.findMany({
        orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
      });
      return rows.map((row) => ({
        id: row.id,
        title: row.title,
        category: row.category,
        badgeLabel: row.badgeLabel,
        description: row.description,
        href: row.href,
        imageUrl: row.imageUrl,
        sortOrder: row.sortOrder,
      }));
    } catch {
      return defaultHomeProjects.map((project, idx) => ({
        id: idx + 1,
        title: project.title,
        category: project.category,
        badgeLabel: project.badgeLabel,
        description: project.description,
        href: project.href,
        imageUrl: project.imageUrl,
        sortOrder: idx + 1,
      }));
    }
  });
}

export async function getSiteSettings(): Promise<SiteSettingsMap> {
  return cachedCmsRead("settings", async () => {
    try {
      await ensureDatabaseReady();
      const rows = await prisma.siteSetting.findMany();
      const map: SiteSettingsMap = { ...defaultSiteSettings };
      for (const row of rows) {
        if (row.key in map) {
          map[row.key as keyof SiteSettingsMap] = row.value;
        }
      }
      return map;
    } catch {
      return { ...defaultSiteSettings };
    }
  });
}

export function revalidatePublicSite(slug?: string): void {
  invalidateCmsCache();
  revalidatePath("/");
  revalidatePath("/layanan/[slug]", "page");
  if (slug) {
    revalidatePath(`/layanan/${slug}`);
  }
  revalidatePath("/sitemap.xml");
}
