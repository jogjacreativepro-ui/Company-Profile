import { NextResponse, type NextRequest } from "next/server";
import { getAdminSession } from "@/lib/admin-session";
import { getCmsFaqs, revalidatePublicSite } from "@/lib/cms";
import { ensureDatabaseReady } from "@/lib/db-bootstrap";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Tidak memiliki akses." }, { status: 401 });
  }

  const faqs = await getCmsFaqs();
  return NextResponse.json({ faqs });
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

  const question = typeof body.question === "string" ? body.question.trim() : "";
  const answer = typeof body.answer === "string" ? body.answer.trim() : "";

  if (question.length < 5 || answer.length < 5) {
    return NextResponse.json(
      { error: "Pertanyaan dan jawaban wajib diisi (minimal 5 karakter)." },
      { status: 400 },
    );
  }

  await ensureDatabaseReady();

  const maxSort = await prisma.faqItem.aggregate({ _max: { sortOrder: true } });
  const faq = await prisma.faqItem.create({
    data: {
      question,
      answer,
      sortOrder: (maxSort._max.sortOrder ?? 0) + 1,
    },
  });

  revalidatePublicSite();
  return NextResponse.json({ faq }, { status: 201 });
}
