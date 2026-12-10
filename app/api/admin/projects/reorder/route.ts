import { NextResponse, type NextRequest } from "next/server";
import { getAdminSession } from "@/lib/admin-session";
import { getCmsHomeProjects, revalidatePublicSite } from "@/lib/cms";
import { ensureDatabaseReady } from "@/lib/db-bootstrap";
import { prisma } from "@/lib/prisma";
import { handlePrismaMutationError } from "@/lib/prisma-errors";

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

  const rawIds = body.orderedIds;
  if (!Array.isArray(rawIds) || rawIds.length === 0) {
    return NextResponse.json(
      { error: "Daftar urutan ID proyek tidak valid." },
      { status: 400 },
    );
  }

  const seen = new Set<number>();
  const orderedIds: number[] = [];
  for (const raw of rawIds) {
    if (typeof raw !== "number" || !Number.isInteger(raw) || raw <= 0) {
      return NextResponse.json(
        { error: "Setiap ID proyek harus berupa angka bulat positif." },
        { status: 400 },
      );
    }
    if (!seen.has(raw)) {
      seen.add(raw);
      orderedIds.push(raw);
    }
  }

  await ensureDatabaseReady();

  try {
    const existing = await prisma.homeProject.findMany({
      select: { id: true },
      orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
    });
    const existingIds = new Set(existing.map((row) => row.id));

    const validSubmitted = orderedIds.filter((id) => existingIds.has(id));
    if (validSubmitted.length === 0) {
      return NextResponse.json(
        { error: "Tidak ada proyek valid yang dapat diatur urutannya." },
        { status: 404 },
      );
    }

    const submittedSet = new Set(validSubmitted);
    const remainingIds = existing
      .map((row) => row.id)
      .filter((id) => !submittedSet.has(id));

    const finalOrder = [...validSubmitted, ...remainingIds];

    await prisma.$transaction(
      finalOrder.map((id, index) =>
        prisma.homeProject.update({
          where: { id },
          data: { sortOrder: index + 1 },
        }),
      ),
    );

    revalidatePublicSite();
    const projects = await getCmsHomeProjects();
    return NextResponse.json({ projects });
  } catch (error) {
    return handlePrismaMutationError(
      error,
      "Proyek tidak ditemukan.",
      "Gagal menyimpan urutan proyek beranda.",
    );
  }
}
