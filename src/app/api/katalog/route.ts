import { NextRequest, NextResponse } from "next/server";
import { getServerSiteDatabase } from "@/lib/server-store";
import { queryCatalog } from "@/lib/excel-catalog";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;
  const db = await getServerSiteDatabase();

  const pageNum = parseInt(sp.get("page") || "1", 10);
  const limitNum = parseInt(sp.get("limit") || "24", 10);

  const result = queryCatalog(db, {
    q: sp.get("q") || "",
    oem: sp.get("oem") || "",
    brand: sp.get("brand") || "",
    model: sp.get("model") || "",
    category: sp.get("category") || "",
    condition: sp.get("condition") || "",
    page: Number.isNaN(pageNum) ? 1 : pageNum,
    limit: Number.isNaN(limitNum) ? 24 : limitNum,
  });

  return NextResponse.json(result, {
    headers: {
      "Cache-Control": "no-store",
    },
  });
}
