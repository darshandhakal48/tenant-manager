"use server";

import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { v4 as uuidV4 } from "uuid";

const PUBLIC_UPLOAD_ROOT = path.join(process.cwd(), "public", "uploads");

function isImageFile(mimeType: string): boolean {
  return mimeType.startsWith("image/");
}

export async function saveUploadedFile(
  file: File,
  category: "rent" | "electricity" | "gas" | "internet",
) {
  const buffer = Buffer.from(await file.arrayBuffer());
  const extension = file.name.split(".").pop()?.toLowerCase() ?? "bin";
  const uniqueName = `${uuidV4()}.${extension}`;
  const categoryDir = path.join(PUBLIC_UPLOAD_ROOT, category);
  const targetPath = path.join(categoryDir, uniqueName);
  const webPath = `/uploads/${category}/${uniqueName}`;

  await mkdir(categoryDir, { recursive: true });
  await writeFile(targetPath, buffer);

  let thumbnailPath: string | null = null;

  if (isImageFile(file.type)) {
    const thumbName = `${uuidV4()}-thumb.webp`;
    const thumbDiskPath = path.join(categoryDir, thumbName);
    await sharp(buffer).resize(320, 320, { fit: "cover" }).webp({ quality: 75 }).toFile(thumbDiskPath);
    thumbnailPath = `/uploads/${category}/${thumbName}`;
  }

  return {
    filePath: webPath,
    thumbnailPath,
    mimeType: file.type || "application/octet-stream",
  };
}
