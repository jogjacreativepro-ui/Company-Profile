import { NextResponse, type NextRequest } from "next/server";
import { getAdminSession } from "@/lib/admin-session";
import { revalidatePublicSite } from "@/lib/cms";
import { ensureDatabaseReady } from "@/lib/db-bootstrap";
import { prisma } from "@/lib/prisma";

function isValidHref(href: string): boolean {
  try {
    const parsed = new URL(href);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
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

  const serviceId =
    typeof body.serviceId === "number"
      ? body.serviceId
      : Number.parseInt(String(body.serviceId ?? ""), 10);
  const name = typeof body.name === "string" ? body.name.trim() : "";
  const category = typeof body.category === "string" ? body.category.trim() : "";
  const note = typeof body.note === "string" ? body.note.trim() : "";
  const href = typeof body.href === "string" ? body.href.trim() : "";
  const previewImage =
    typeof body.previewImage === "string" ? body.previewImage.trim() : "";

  if (!Number.isInteger(serviceId) || serviceId <= 0) {
    return NextResponse.json({ error: "Layanan tujuan tidak valid." }, { status: 400 });
  }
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

  const service = await prisma.service.findUnique({ where: { id: serviceId } });
  if (!service) {
    return NextResponse.json({ error: "Layanan tidak ditemukan." }, { status: 404 });
  }

  const maxSort = await prisma.serviceReference.aggregate({
    where: { serviceId },
    _max: { sortOrder: true },
  });

  const reference = await prisma.serviceReference.create({
    data: {
      serviceId,
      name,
      category,
      note,
      href,
      previewImage,
      sortOrder: (maxSort._max.sortOrder ?? 0) + 1,
    },
  });

  revalidatePublicSite(service.slug);
  return NextResponse.json({ reference }, { status: 201 });
}
