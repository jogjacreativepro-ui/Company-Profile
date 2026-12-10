import { NextResponse, type NextRequest } from "next/server";
import { getAdminSession } from "@/lib/admin-session";
import { revalidatePublicSite } from "@/lib/cms";
import { ensureDatabaseReady } from "@/lib/db-bootstrap";
import { prisma } from "@/lib/prisma";
import { handlePrismaMutationError } from "@/lib/prisma-errors";

function parseId(raw: string): number | null {
  const id = Number.parseInt(raw, 10);
  return Number.isInteger(id) && id > 0 ? id : null;
}

function isValidHref(href: string): boolean {
  try {
    const parsed = new URL(href);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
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
    return NextResponse.json({ error: "ID proyek tidak valid." }, { status: 400 });
  }

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Format data tidak valid." }, { status: 400 });
  }

  const title = typeof body.title === "string" ? body.title.trim() : "";
  const category = typeof body.category === "string" ? body.category.trim() : "";
  const badgeLabel = typeof body.badgeLabel === "string" ? body.badgeLabel.trim() : "";
  const description = typeof body.description === "string" ? body.description.trim() : "";
  const href = typeof body.href === "string" ? body.href.trim() : "";
  const imageUrl = typeof body.imageUrl === "string" ? body.imageUrl.trim() : undefined;
  const sortOrder =
    typeof body.sortOrder === "number" && Number.isInteger(body.sortOrder)
      ? body.sortOrder
      : undefined;

  if (!title || !category || !description) {
    return NextResponse.json(
      { error: "Judul, kategori, dan deskripsi proyek wajib diisi." },
      { status: 400 },
    );
  }
  if (!isValidHref(href)) {
    return NextResponse.json(
      { error: "URL situs harus dimulai dengan http:// atau https://." },
      { status: 400 },
    );
  }

  await ensureDatabaseReady();

  const fallbackBadge = `WEBSITE REFERENSI · ${title.split(":")[0]?.trim().toUpperCase() || title.toUpperCase()}`;

  try {
    const project = await prisma.homeProject.update({
      where: { id },
      data: {
        title,
        category,
        badgeLabel: badgeLabel || fallbackBadge,
        description,
        href,
        ...(imageUrl !== undefined ? { imageUrl } : {}),
        ...(sortOrder !== undefined ? { sortOrder } : {}),
      },
    });
    revalidatePublicSite();
    return NextResponse.json({ project });
  } catch (error) {
    return handlePrismaMutationError(
      error,
      "Proyek tidak ditemukan.",
      "Gagal memperbarui proyek beranda.",
    );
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
    return NextResponse.json({ error: "ID proyek tidak valid." }, { status: 400 });
  }

  await ensureDatabaseReady();

  try {
    await prisma.homeProject.delete({ where: { id } });
    revalidatePublicSite();
    return NextResponse.json({ ok: true });
  } catch (error) {
    return handlePrismaMutationError(
      error,
      "Proyek tidak ditemukan.",
      "Gagal menghapus proyek beranda.",
    );
  }
}
