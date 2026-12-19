import type { Product } from "./types";

export interface CatalogProduct extends Product {
  source: "cms" | "excel";
  brandIds: string[];
  brandName: string;
  categoryName: string;
  oemNumbers: string[];
  models: string[];
}

export interface CatalogQueryResponse {
  items: CatalogProduct[];
  total: number;
  excelTotal: number;
  cmsTotal: number;
  page: number;
  totalPages: number;
  limit: number;
  models: string[];
  brandCounts: Record<string, number>;
  categoryCounts: Record<string, number>;
}
