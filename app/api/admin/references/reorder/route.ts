import { NextResponse, type NextRequest } from "next/server";
import { getAdminSession } from "@/lib/admin-session";
import { revalidatePublicSite } from "@/lib/cms";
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

  const serviceId =
    typeof body.serviceId === "number" && Number.isInteger(body.serviceId)
      ? body.serviceId
      : Number.parseInt(String(body.serviceId ?? ""), 10);

  if (!Number.isInteger(serviceId) || serviceId <= 0) {
    return NextResponse.json({ error: "ID layanan tidak valid." }, { status: 400 });
  }

  const rawIds = body.orderedIds;
  if (!Array.isArray(rawIds) || rawIds.length === 0) {
    return NextResponse.json(
      { error: "Daftar urutan ID referensi tidak valid." },
      { status: 400 },
    );
  }

  const seen = new Set<number>();
  const orderedIds: number[] = [];
  for (const raw of rawIds) {
    if (typeof raw !== "number" || !Number.isInteger(raw) || raw <= 0) {
      return NextResponse.json(
        { error: "Setiap ID referensi harus berupa angka bulat positif." },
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
    const service = await prisma.service.findUnique({
      where: { id: serviceId },
      select: { id: true, slug: true },
    });

    if (!service) {
      return NextResponse.json({ error: "Layanan tidak ditemukan." }, { status: 404 });
    }

    const existing = await prisma.serviceReference.findMany({
      where: { serviceId },
      select: { id: true },
      orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
    });
    const existingIds = new Set(existing.map((row) => row.id));

    const validSubmitted = orderedIds.filter((id) => existingIds.has(id));
    if (validSubmitted.length === 0) {
      return NextResponse.json(
        { error: "Tidak ada referensi valid pada layanan ini." },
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
        prisma.serviceReference.update({
          where: { id },
          data: { sortOrder: index + 1 },
        }),
      ),
    );

    revalidatePublicSite(service.slug);

    const updatedRows = await prisma.serviceReference.findMany({
      where: { serviceId },
      orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
    });

    const references = updatedRows.map((ref) => ({
      id: ref.id,
      serviceId: ref.serviceId,
      name: ref.name,
      category: ref.category,
      note: ref.note,
      href: ref.href,
      previewImage: ref.previewImage || undefined,
      sortOrder: ref.sortOrder,
    }));

    return NextResponse.json({ serviceId, references });
  } catch (error) {
    return handlePrismaMutationError(
      error,
      "Referensi tidak ditemukan.",
      "Gagal menyimpan urutan referensi layanan.",
    );
  }
}
