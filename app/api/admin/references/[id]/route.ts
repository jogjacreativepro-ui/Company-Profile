import { NextResponse, type NextRequest } from "next/server";
import { getAdminSession } from "@/lib/admin-session";
import { revalidatePublicSite } from "@/lib/cms";
import { ensureDatabaseReady } from "@/lib/db-bootstrap";
import { prisma } from "@/lib/prisma";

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
    return NextResponse.json({ error: "ID referensi tidak valid." }, { status: 400 });
  }

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Format data tidak valid." }, { status: 400 });
  }

  const name = typeof body.name === "string" ? body.name.trim() : "";
  const category = typeof body.category === "string" ? body.category.trim() : "";
  const note = typeof body.note === "string" ? body.note.trim() : "";
  const href = typeof body.href === "string" ? body.href.trim() : "";
  const previewImage =
    typeof body.previewImage === "string" ? body.previewImage.trim() : undefined;

  if (!name || !category || !note) {
    return NextResponse.json(
      { error: "Nama, kategori, dan catatan proyek wajib diisi." },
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

  try {
    const reference = await prisma.serviceReference.update({
      where: { id },
      data: {
        name,
        category,
        note,
        href,
        ...(previewImage !== undefined ? { previewImage } : {}),
      },
      include: { service: { select: { slug: true } } },
    });
    revalidatePublicSite(reference.service.slug);
    return NextResponse.json({ reference });
  } catch {
    return NextResponse.json({ error: "Referensi tidak ditemukan." }, { status: 404 });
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
    return NextResponse.json({ error: "ID referensi tidak valid." }, { status: 400 });
  }

  await ensureDatabaseReady();

  try {
    const deleted = await prisma.serviceReference.delete({
      where: { id },
      include: { service: { select: { slug: true } } },
    });
    revalidatePublicSite(deleted.service.slug);
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Referensi tidak ditemukan." }, { status: 404 });
  }
}
