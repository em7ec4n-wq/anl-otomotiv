import Link from "next/link";
import { ArrowLeft, Search } from "lucide-react";

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-xl flex-col items-center justify-center px-4 py-16 text-center">
      <span className="font-display text-7xl font-extrabold text-[#E50914]">404</span>
      <h1 className="font-display mt-2 text-3xl font-extrabold text-[#101114]">
        Aradığınız Sayfa Bulunamadı
      </h1>
      <p className="mt-2 text-sm text-zinc-600">
        Ulaşmaya çalıştığınız sayfa taşınmış veya kaldırılmış olabilir. Ana sayfaya dönebilir ya da
        yedek parça kataloğumuzu inceleyebilirsiniz.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-xl bg-[#E50914] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#B80000]"
        >
          <ArrowLeft className="h-4 w-4" />
          Ana Sayfaya Dön
        </Link>
        <Link
          href="/yedek-parcalar"
          className="inline-flex items-center gap-2 rounded-xl border border-[#E4E4E7] bg-white px-5 py-2.5 text-sm font-bold text-[#101114] transition hover:border-[#E50914] hover:text-[#E50914]"
        >
          <Search className="h-4 w-4" />
          Yedek Parçalar
        </Link>
      </div>
    </div>
  );
}
