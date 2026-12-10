import { NextResponse, type NextRequest } from "next/server";
import { getAdminSession } from "@/lib/admin-session";
import { getSiteSettings, revalidatePublicSite } from "@/lib/cms";
import {
  defaultSiteSettings,
  normalizeWhatsAppDigits,
  type SiteSettingsMap,
} from "@/lib/default-data";
import { ensureDatabaseReady } from "@/lib/db-bootstrap";
import { prisma } from "@/lib/prisma";

const ALLOWED_KEYS = new Set<keyof SiteSettingsMap>(
  Object.keys(defaultSiteSettings) as Array<keyof SiteSettingsMap>,
);

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Tidak memiliki akses." }, { status: 401 });
  }

  const settings = await getSiteSettings();
  return NextResponse.json({ settings });
}

export async function PUT(request: NextRequest) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Tidak memiliki akses." }, { status: 401 });
  }

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Format data tidak valid." }, { status: 400 });
  }

  await ensureDatabaseReady();

  for (const [rawKey, rawValue] of Object.entries(body)) {
    const key = rawKey as keyof SiteSettingsMap;
    if (!ALLOWED_KEYS.has(key) || typeof rawValue !== "string") continue;

    let value = rawValue.trim();
    if (key === "whatsapp_number") {
      value = normalizeWhatsAppDigits(value);
    }

    await prisma.siteSetting.upsert({
      where: { key },
      update: { value },
      create: { key, value },
    });
  }

  revalidatePublicSite();
  const settings = await getSiteSettings();
  return NextResponse.json({ settings });
}
