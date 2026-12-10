import { NextResponse } from "next/server";

export function handlePrismaMutationError(
  error: unknown,
  notFoundMessage: string,
  fallbackMessage: string,
) {
  const code =
    typeof error === "object" && error !== null && "code" in error
      ? String((error as { code?: unknown }).code)
      : null;

  if (code === "P2025") {
    return NextResponse.json({ error: notFoundMessage }, { status: 404 });
  }

  console.error("[Prisma mutation error]", error);

  if (error instanceof TypeError && error.message.includes("Cannot read properties of undefined")) {
    return NextResponse.json(
      {
        error:
          "Model database terbaru belum termuat di server dev. Silakan restart `npm run dev` lalu coba lagi.",
      },
      { status: 503 },
    );
  }

  return NextResponse.json({ error: fallbackMessage }, { status: 500 });
}
