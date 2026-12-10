import { NextResponse, type NextRequest } from "next/server";
import { getAdminSession } from "@/lib/admin-session";
import { revalidatePublicSite } from "@/lib/cms";
import { ensureDatabaseReady } from "@/lib/db-bootstrap";
import { prisma } from "@/lib/prisma";

function parseId(raw: string): number | null {
  const id = Number.parseInt(raw, 10);
  return Number.isInteger(id) && id > 0 ? id : null;
}

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Tidak memiliki akses." }, { status: 401 });
  }

  const { id: rawId } = await context.params;
  const id = parseId(rawId);
  if (!id) {
    return NextResponse.json({ error: "ID skema tidak valid." }, { status: 400 });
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
      { error: "Semua kolom utama dan minimal 1 poin cakupan wajib diisi." },
      { status: 400 },
    );
  }

  await ensureDatabaseReady();

  try {
    const updated = await prisma.packageScheme.update({
      where: { id },
      data: {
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
      },
    });
    revalidatePublicSite();
    return NextResponse.json({ packageScheme: updated });
  } catch {
    return NextResponse.json({ error: "Skema tidak ditemukan." }, { status: 404 });
  }
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Tidak memiliki akses." }, { status: 401 });
  }

  const { id: rawId } = await context.params;
  const id = parseId(rawId);
  if (!id) {
    return NextResponse.json({ error: "ID skema tidak valid." }, { status: 400 });
  }

  await ensureDatabaseReady();

  try {
    await prisma.packageScheme.delete({ where: { id } });
    revalidatePublicSite();
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Skema tidak ditemukan." }, { status: 404 });
  }
}
