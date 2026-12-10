import fs from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";

const ALLOWED_MIME_TYPES: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/gif": ".gif",
};

const MAX_UPLOAD_BYTES = 5 * 1024 * 1024; // 5 MB

export function getUploadsDir(): string {
  const configured = process.env.UPLOADS_DIR?.trim();
  if (configured) {
    return path.resolve(configured);
  }
  return path.resolve(process.cwd(), "data", "uploads");
}

export async function saveUploadedImage(file: File): Promise<{ url: string; filename: string }> {
  const ext = ALLOWED_MIME_TYPES[file.type];
  if (!ext) {
    throw new Error("Format gambar harus JPG, PNG, WebP, atau GIF.");
  }

  if (file.size === 0) {
    throw new Error("File gambar kosong.");
  }

  if (file.size > MAX_UPLOAD_BYTES) {
    throw new Error("Ukuran gambar maksimal 5 MB.");
  }

  const uploadsDir = getUploadsDir();
  await fs.mkdir(uploadsDir, { recursive: true });

  const randomId = crypto.randomBytes(12).toString("hex");
  const filename = `ref-${Date.now()}-${randomId}${ext}`;
  const targetPath = path.join(uploadsDir, filename);

  const buffer = Buffer.from(await file.arrayBuffer());
  await fs.writeFile(targetPath, buffer);

  return {
    filename,
    url: `/api/uploads/${filename}`,
  };
}

export function getMimeTypeForFilename(filename: string): string | null {
  const ext = path.extname(filename).toLowerCase();
  if (ext === ".jpg" || ext === ".jpeg") return "image/jpeg";
  if (ext === ".png") return "image/png";
  if (ext === ".webp") return "image/webp";
  if (ext === ".gif") return "image/gif";
  return null;
}

export function isSafeUploadFilename(filename: string): boolean {
  return /^[a-zA-Z0-9._-]+$/.test(filename) && !filename.includes("..");
}
