import { NextResponse, type NextRequest } from "next/server";
import { getAdminSession } from "@/lib/admin-session";
import { ensureDatabaseReady } from "@/lib/db-bootstrap";
import { prisma } from "@/lib/prisma";

const VALID_STATUSES = new Set(["NEW", "CONTACTED", "DEAL", "CANCELLED"]);

export async function GET(request: NextRequest) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Tidak memiliki akses." }, { status: 401 });
  }

  await ensureDatabaseReady();

  const statusParam = request.nextUrl.searchParams.get("status")?.trim().toUpperCase();
  const q = request.nextUrl.searchParams.get("q")?.trim();

  const where: {
    status?: string;
    OR?: Array<{ name?: { contains: string }; whatsapp?: { contains: string }; message?: { contains: string } }>;
  } = {};

  if (statusParam && VALID_STATUSES.has(statusParam)) {
    where.status = statusParam;
  }
  if (q) {
    where.OR = [
      { name: { contains: q } },
      { whatsapp: { contains: q } },
      { message: { contains: q } },
    ];
  }

  const leads = await prisma.lead.findMany({
    where,
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
  });

  return NextResponse.json({ leads });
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

  const name = typeof body.name === "string" ? body.name.trim() : "";
  const whatsapp = typeof body.whatsapp === "string" ? body.whatsapp.trim() : "";
  const serviceSlug =
    typeof body.serviceSlug === "string" && body.serviceSlug.trim()
      ? body.serviceSlug.trim()
      : null;
  const message = typeof body.message === "string" ? body.message.trim() : "";
  const status =
    typeof body.status === "string" && VALID_STATUSES.has(body.status)
      ? body.status
      : "NEW";
  const notes = typeof body.notes === "string" ? body.notes.trim() : "";

  if (name.length < 2 || whatsapp.replace(/\D/g, "").length < 8 || message.length < 3) {
    return NextResponse.json(
      { error: "Nama, nomor WhatsApp, dan kebutuhan wajib diisi dengan benar." },
      { status: 400 },
    );
  }

  await ensureDatabaseReady();

  const lead = await prisma.lead.create({
    data: { name, whatsapp, serviceSlug, message, status, notes },
  });

  return NextResponse.json({ lead }, { status: 201 });
}
