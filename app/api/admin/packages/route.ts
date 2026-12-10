import { NextResponse, type NextRequest } from "next/server";
import { getAdminSession } from "@/lib/admin-session";
import { getCmsPackages, revalidatePublicSite } from "@/lib/cms";
import { ensureDatabaseReady } from "@/lib/db-bootstrap";
import { prisma } from "@/lib/prisma";

function slugifyCode(input: string): string {
  return (
    input
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 40) || `skema-${Date.now()}`
  );
}

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Tidak memiliki akses." }, { status: 401 });
  }

  const packages = await getCmsPackages();
  return NextResponse.json({ packages });
}

export async function POST(request: NextRequest) {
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

  const title = typeof body.title === "string" ? body.title.trim() : "";
  const tag = typeof body.tag === "string" ? body.tag.trim() : "";
  const badge = typeof body.badge === "string" ? body.badge.trim() : "";
  const timeline = typeof body.timeline === "string" ? body.timeline.trim() : "";
  const suitableFor = typeof body.suitableFor === "string" ? body.suitableFor.trim() : "";
  const ctaLabel = typeof body.ctaLabel === "string" ? body.ctaLabel.trim() : "";
  const waMessage = typeof body.waMessage === "string" ? body.waMessage.trim() : "";
  const isFeatured = Boolean(body.isFeatured);
  const highlights = Array.isArray(body.highlights)
    ? body.highlights
        .filter((h): h is string => typeof h === "string" && h.trim().length > 0)
        .map((h) => h.trim())
    : [];

  if (!title || !tag || !timeline || !suitableFor || highlights.length === 0) {
    return NextResponse.json(
      { error: "Judul, tag, estimasi waktu, sasaran bisnis, dan minimal 1 poin cakupan wajib diisi." },
      { status: 400 },
    );
  }

  await ensureDatabaseReady();

  const maxSort = await prisma.packageScheme.aggregate({ _max: { sortOrder: true } });
  const code = `${slugifyCode(title)}-${Date.now().toString(36).slice(-4)}`;

  const created = await prisma.packageScheme.create({
    data: {
      code,
      tag,
      title,
      badge,
      timeline,
      suitableFor,
      highlights: JSON.stringify(highlights),
      ctaLabel: ctaLabel || `Konsultasi ${title}`,
      waMessage:
        waMessage ||
        `Halo JCPWebSolutions, saya ingin konsultasi mengenai pembuatan website Skema ${title}.`,
      isFeatured,
      sortOrder: (maxSort._max.sortOrder ?? 0) + 1,
    },
  });

  revalidatePublicSite();
  return NextResponse.json({ packageScheme: created }, { status: 201 });
}
