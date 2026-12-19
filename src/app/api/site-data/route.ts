import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { getServerSiteDatabase, saveServerSiteDatabase } from "@/lib/server-store";
import type { SiteDatabase } from "@/lib/types";

export const dynamic = "force-dynamic";
export const revalidate = 0;

const NO_STORE_HEADERS = {
  "Cache-Control": "no-store, no-cache, must-revalidate, proxy-revalidate",
  Pragma: "no-cache",
  Expires: "0",
};

export async function GET() {
  try {
    const data = await getServerSiteDatabase();
    return NextResponse.json(data, { headers: NO_STORE_HEADERS });
  } catch (err) {
    console.error("[api/site-data] GET error:", err);
    return NextResponse.json(
      { error: "Veriler yüklenemedi." },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}

export async function PUT(request: Request) {
  const authed = await isAdminAuthenticated();
  if (!authed) {
    return NextResponse.json(
      { error: "Oturumunuz sona erdi. Lütfen tekrar giriş yapın." },
      { status: 401, headers: NO_STORE_HEADERS }
    );
  }

  try {
    const body = (await request.json()) as Partial<SiteDatabase>;
    if (!body || typeof body !== "object") {
      return NextResponse.json(
        { error: "Geçersiz veri formatı." },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    const saved = await saveServerSiteDatabase(body);
    return NextResponse.json({ ok: true, data: saved }, { headers: NO_STORE_HEADERS });
  } catch (err) {
    console.error("[api/site-data] PUT error:", err);
    const message =
      err instanceof Error && /too large|size|413/i.test(err.message)
        ? "Veri boyutu çok büyük. Görselleri medya yükleyici üzerinden yükleyin."
        : "Değişiklikler sunucuya kaydedilemedi. Lütfen tekrar deneyin.";
    return NextResponse.json({ error: message }, { status: 500, headers: NO_STORE_HEADERS });
  }
}
