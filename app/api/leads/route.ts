import { NextResponse, type NextRequest } from "next/server";
import { ensureDatabaseReady } from "@/lib/db-bootstrap";
import { getSiteSettings } from "@/lib/cms";
import { buildWhatsAppLink } from "@/lib/default-data";
import { prisma } from "@/lib/prisma";

interface SubmitRecord {
  count: number;
  resetAt: number;
}

const MAX_SUBMITS = 6;
const WINDOW_MS = 10 * 60 * 1000;
const submitsByIp = new Map<string, SubmitRecord>();

function getClientIp(request: NextRequest): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0]?.trim() || "unknown";
  return request.headers.get("x-real-ip") || "local";
}

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const record = submitsByIp.get(ip);
  if (!record || now > record.resetAt) {
    submitsByIp.set(ip, { count: 1, resetAt: now + WINDOW_MS });
    return false;
  }
  if (record.count >= MAX_SUBMITS) {
    return true;
  }
  record.count += 1;
  return false;
}

export async function POST(request: NextRequest) {
  const ip = getClientIp(request);
  if (isRateLimited(ip)) {
    return NextResponse.json(
      { error: "Terlalu banyak pengiriman dalam waktu singkat. Coba lagi beberapa menit lagi." },
      { status: 429 },
    );
  }

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Format data tidak valid." }, { status: 400 });
  }

  // Honeypot anti-bot field
  if (typeof body.website === "string" && body.website.trim().length > 0) {
    return NextResponse.json({ ok: true });
  }

  const name = typeof body.name === "string" ? body.name.trim() : "";
  const whatsapp = typeof body.whatsapp === "string" ? body.whatsapp.trim() : "";
  const serviceSlug =
    typeof body.serviceSlug === "string" && body.serviceSlug.trim()
      ? body.serviceSlug.trim().slice(0, 80)
      : null;
  const serviceLabel =
    typeof body.serviceLabel === "string" && body.serviceLabel.trim()
      ? body.serviceLabel.trim().slice(0, 120)
      : serviceSlug;
  const message = typeof body.message === "string" ? body.message.trim() : "";

  if (name.length < 2 || name.length > 100) {
    return NextResponse.json({ error: "Nama wajib diisi (minimal 2 karakter)." }, { status: 400 });
  }

  const digits = whatsapp.replace(/\D/g, "");
  if (digits.length < 8 || digits.length > 16) {
    return NextResponse.json(
      { error: "Nomor WhatsApp tidak valid (masukkan 8-16 digit angka)." },
      { status: 400 },
    );
  }

  if (message.length < 5 || message.length > 1500) {
    return NextResponse.json(
      { error: "Ceritakan kebutuhan singkat Anda (minimal 5 karakter)." },
      { status: 400 },
    );
  }

  await ensureDatabaseReady();

  const created = await prisma.lead.create({
    data: {
      name,
      whatsapp,
      serviceSlug,
      message,
      status: "NEW",
      notes: "",
    },
  });

  const settings = await getSiteSettings();
  const waText = [
    `Halo JCPWebSolutions, saya ${name}.`,
    serviceLabel ? `Layanan yang diminati: ${serviceLabel}.` : null,
    `Kebutuhan: ${message}`,
  ]
    .filter(Boolean)
    .join("\n");

  return NextResponse.json(
    {
      ok: true,
      id: created.id,
      whatsappUrl: buildWhatsAppLink(settings.whatsapp_number, waText),
    },
    { status: 201 },
  );
}
