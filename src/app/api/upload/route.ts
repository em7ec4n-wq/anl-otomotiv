import { put } from "@vercel/blob";
import fs from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { slugifyTr } from "@/lib/merge-db";

export const dynamic = "force-dynamic";

const ALLOWED_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/svg+xml",
]);

const MAX_BYTES = 4 * 1024 * 1024; // 4 MB

function getExtension(file: File): string {
  const fromName = file.name.split(".").pop()?.toLowerCase() ?? "";
  if (["jpg", "jpeg", "png", "webp", "gif", "svg"].includes(fromName)) {
    return fromName === "jpeg" ? "jpg" : fromName;
  }
  switch (file.type) {
    case "image/jpeg":
      return "jpg";
    case "image/png":
      return "png";
    case "image/webp":
      return "webp";
    case "image/gif":
      return "gif";
    case "image/svg+xml":
      return "svg";
    default:
      return "webp";
  }
}

export async function POST(request: Request) {
  const authed = await isAdminAuthenticated();
  if (!authed) {
    return NextResponse.json(
      { error: "Oturumunuz sona erdi. Lütfen tekrar giriş yapın." },
      { status: 401 }
    );
  }

  try {
    const formData = await request.formData();
    const file = formData.get("file");
    if (!(file instanceof File)) {
      return NextResponse.json({ error: "Yüklenecek görsel bulunamadı." }, { status: 400 });
    }
    if (!ALLOWED_TYPES.has(file.type)) {
      return NextResponse.json(
        { error: "Sadece JPG, PNG, WebP, GIF veya SVG görseller yüklenebilir." },
        { status: 400 }
      );
    }
    if (file.size > MAX_BYTES) {
      return NextResponse.json(
        { error: "Görsel boyutu en fazla 4 MB olabilir." },
        { status: 400 }
      );
    }

    const baseName = slugifyTr(file.name.replace(/\.[^/.]+$/, "")) || "gorsel";
    const ext = getExtension(file);
    const pathname = `media/${Date.now()}-${baseName}.${ext}`;

    if (process.env.BLOB_READ_WRITE_TOKEN) {
      const blob = await put(pathname, file, {
        access: "public",
        contentType: file.type,
        addRandomSuffix: true,
        cacheControlMaxAge: 60 * 60 * 24 * 30,
      });
      return NextResponse.json({
        ok: true,
        url: blob.url,
        pathname: blob.pathname,
        name: file.name,
      });
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const localRel = path.join("uploads", `${Date.now()}-${baseName}.${ext}`);
    const localAbs = path.join(process.cwd(), "public", localRel);
    await fs.mkdir(path.dirname(localAbs), { recursive: true });
    await fs.writeFile(localAbs, buffer);
    return NextResponse.json({
      ok: true,
      url: `/${localRel.replace(/\\/g, "/")}`,
      pathname: localRel,
      name: file.name,
    });
  } catch (err) {
    console.error("[api/upload] POST error:", err);
    return NextResponse.json(
      { error: "Görsel sunucuya yüklenemedi." },
      { status: 500 }
    );
  }
}
