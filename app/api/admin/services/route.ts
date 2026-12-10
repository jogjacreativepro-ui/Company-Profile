import { NextResponse, type NextRequest } from "next/server";
import { getAdminSession } from "@/lib/admin-session";
import { getCmsServices, revalidatePublicSite } from "@/lib/cms";
import { ensureDatabaseReady } from "@/lib/db-bootstrap";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Tidak memiliki akses." }, { status: 401 });
  }

  const services = await getCmsServices();
  return NextResponse.json({ services });
}

export async function PATCH(request: NextRequest) {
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

  const id = typeof body.id === "number" ? body.id : Number.parseInt(String(body.id ?? ""), 10);
  if (!Number.isInteger(id) || id <= 0) {
    return NextResponse.json({ error: "ID layanan tidak valid." }, { status: 400 });
  }

  const title = typeof body.title === "string" ? body.title.trim() : "";
  const description = typeof body.description === "string" ? body.description.trim() : "";
  const pageDescription =
    typeof body.pageDescription === "string" ? body.pageDescription.trim() : "";
  const detailParagraphs = Array.isArray(body.detailParagraphs)
    ? body.detailParagraphs
        .filter((p): p is string => typeof p === "string" && p.trim().length > 0)
        .map((p) => p.trim())
    : null;
  const examples = Array.isArray(body.examples)
    ? body.examples
        .filter((e): e is string => typeof e === "string" && e.trim().length > 0)
        .map((e) => e.trim())
    : null;

  if (!title || !description) {
    return NextResponse.json(
      { error: "Judul dan deskripsi layanan wajib diisi." },
      { status: 400 },
    );
  }

  await ensureDatabaseReady();

  try {
    const updated = await prisma.service.update({
      where: { id },
      data: {
        title,
        description,
        pageDescription: pageDescription || description,
        ...(detailParagraphs ? { detailParagraphs: JSON.stringify(detailParagraphs) } : {}),
        ...(examples ? { examples: JSON.stringify(examples) } : {}),
      },
    });
    revalidatePublicSite(updated.slug);
    return NextResponse.json({ service: updated });
  } catch {
    return NextResponse.json({ error: "Layanan tidak ditemukan." }, { status: 404 });
  }
}
