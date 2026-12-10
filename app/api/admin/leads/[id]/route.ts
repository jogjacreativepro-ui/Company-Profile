import { NextResponse, type NextRequest } from "next/server";
import { getAdminSession } from "@/lib/admin-session";
import { ensureDatabaseReady } from "@/lib/db-bootstrap";
import { prisma } from "@/lib/prisma";

const VALID_STATUSES = new Set(["NEW", "CONTACTED", "DEAL", "CANCELLED"]);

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
    return NextResponse.json({ error: "ID lead tidak valid." }, { status: 400 });
  }

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Format data tidak valid." }, { status: 400 });
  }

  const data: {
    status?: string;
    notes?: string;
    name?: string;
    whatsapp?: string;
    serviceSlug?: string | null;
    message?: string;
  } = {};

  if (typeof body.status === "string") {
    if (!VALID_STATUSES.has(body.status)) {
      return NextResponse.json({ error: "Status tidak valid." }, { status: 400 });
    }
    data.status = body.status;
  }

  if (typeof body.notes === "string") data.notes = body.notes.trim();
  if (typeof body.name === "string" && body.name.trim()) data.name = body.name.trim();
  if (typeof body.whatsapp === "string" && body.whatsapp.trim()) data.whatsapp = body.whatsapp.trim();
  if (typeof body.serviceSlug === "string") data.serviceSlug = body.serviceSlug.trim() || null;
  if (typeof body.message === "string" && body.message.trim()) data.message = body.message.trim();

  await ensureDatabaseReady();

  try {
    const lead = await prisma.lead.update({
      where: { id },
      data,
    });
    return NextResponse.json({ lead });
  } catch {
    return NextResponse.json({ error: "Lead tidak ditemukan." }, { status: 404 });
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
    return NextResponse.json({ error: "ID lead tidak valid." }, { status: 400 });
  }

  await ensureDatabaseReady();

  try {
    await prisma.lead.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Lead tidak ditemukan." }, { status: 404 });
  }
}
