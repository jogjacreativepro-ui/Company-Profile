import { NextResponse, type NextRequest } from "next/server";
import { getAdminSession } from "@/lib/admin-session";
import { getCmsHomeProjects, revalidatePublicSite } from "@/lib/cms";
import { ensureDatabaseReady } from "@/lib/db-bootstrap";
import { prisma } from "@/lib/prisma";
import { handlePrismaMutationError } from "@/lib/prisma-errors";

function isValidHref(href: string): boolean {
  try {
    const parsed = new URL(href);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Tidak memiliki akses." }, { status: 401 });
  }

  const projects = await getCmsHomeProjects();
  return NextResponse.json({ projects });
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
  const category = typeof body.category === "string" ? body.category.trim() : "";
  const badgeLabel = typeof body.badgeLabel === "string" ? body.badgeLabel.trim() : "";
  const description = typeof body.description === "string" ? body.description.trim() : "";
  const href = typeof body.href === "string" ? body.href.trim() : "";
  const imageUrl = typeof body.imageUrl === "string" ? body.imageUrl.trim() : "";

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

  try {
    const maxSort = await prisma.homeProject.aggregate({ _max: { sortOrder: true } });
    const fallbackBadge = `WEBSITE REFERENSI · ${title.split(":")[0]?.trim().toUpperCase() || title.toUpperCase()}`;

    const project = await prisma.homeProject.create({
      data: {
        title,
        category,
        badgeLabel: badgeLabel || fallbackBadge,
        description,
        href,
        imageUrl,
        sortOrder: (maxSort._max.sortOrder ?? 0) + 1,
      },
    });

    revalidatePublicSite();
    return NextResponse.json({ project }, { status: 201 });
  } catch (error) {
    return handlePrismaMutationError(
      error,
      "Proyek tidak ditemukan.",
      "Gagal menambahkan proyek beranda.",
    );
  }
}
