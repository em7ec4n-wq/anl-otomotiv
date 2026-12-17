import Link from "next/link";
import { ChevronRight } from "lucide-react";

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

export function Breadcrumb({ items }: { items: BreadcrumbItem[] }) {
  return (
    <nav aria-label="Breadcrumb" className="mb-4 flex flex-wrap items-center gap-1.5 text-xs text-zinc-500">
      <Link href="/" className="font-medium transition hover:text-[#E50914]">
        Ana Sayfa
      </Link>
      {items.map((item, idx) => (
        <span key={idx} className="inline-flex items-center gap-1.5">
          <ChevronRight className="h-3.5 w-3.5 text-zinc-400" />
          {item.href ? (
            <Link href={item.href} className="font-medium transition hover:text-[#E50914]">
              {item.label}
            </Link>
          ) : (
            <span className="font-semibold text-[#101114]">{item.label}</span>
          )}
        </span>
      ))}
    </nav>
  );
}
