import fs from "node:fs/promises";
import path from "node:path";
import { NextResponse, type NextRequest } from "next/server";
import {
  getMimeTypeForFilename,
  getUploadsDir,
  isSafeUploadFilename,
} from "@/lib/uploads";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ filename: string }> },
) {
  const { filename } = await context.params;
  if (!isSafeUploadFilename(filename)) {
    return new NextResponse("Not Found", { status: 404 });
  }

  const mimeType = getMimeTypeForFilename(filename);
  if (!mimeType) {
    return new NextResponse("Not Found", { status: 404 });
  }

  const targetPath = path.join(getUploadsDir(), filename);
  try {
    const fileBuffer = await fs.readFile(targetPath);
    return new NextResponse(fileBuffer, {
      status: 200,
      headers: {
        "Content-Type": mimeType,
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    });
  } catch {
    return new NextResponse("Not Found", { status: 404 });
  }
}
