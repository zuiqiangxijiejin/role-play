import { mkdir, writeFile } from "fs/promises";
import path from "path";

import { requireCurrentUser } from "@/lib/auth";
import { fail, handleApiError, ok } from "@/lib/http";

const allowedMimeTypes = new Set(["image/png", "image/jpeg", "image/webp"]);
const maxFileSize = 4 * 1024 * 1024;

function extensionFromMimeType(mimeType: string) {
  switch (mimeType) {
    case "image/png":
      return "png";
    case "image/jpeg":
      return "jpg";
    case "image/webp":
      return "webp";
    default:
      return null;
  }
}

export async function POST(request: Request) {
  try {
    await requireCurrentUser();

    const formData = await request.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return fail("没有接收到图片文件。", 400);
    }

    if (!allowedMimeTypes.has(file.type)) {
      return fail("仅支持 png、jpg、webp 格式。", 400);
    }

    if (file.size > maxFileSize) {
      return fail("图片大小不能超过 4MB。", 400);
    }

    const extension = extensionFromMimeType(file.type);
    if (!extension) {
      return fail("暂不支持该图片格式。", 400);
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    const fileName = `${Date.now()}-${Math.random().toString(36).slice(2, 10)}.${extension}`;
    const targetDirectory = path.join(process.cwd(), "public", "uploads", "portraits");
    const targetPath = path.join(targetDirectory, fileName);

    await mkdir(targetDirectory, { recursive: true });
    await writeFile(targetPath, buffer);

    return ok({
      imageUrl: `/uploads/portraits/${fileName}`,
    });
  } catch (error) {
    return handleApiError(error);
  }
}
