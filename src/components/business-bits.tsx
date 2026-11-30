import Link from "next/link";
import { initials } from "@/lib/format";
import type { Business } from "@/lib/mock-data";

export function BusinessLogo({ business, size = "lg" }: { business: Business; size?: "sm" | "lg" }) {
  const cls =
    size === "lg"
      ? "h-24 w-24 rounded-2xl text-3xl sm:h-28 sm:w-28"
      : "h-10 w-10 rounded-xl text-sm";
  return (
    <div
      className={`${cls} flex shrink-0 items-center justify-center bg-gradient-to-br from-slate-900 to-cyan-800 font-bold tracking-tight text-white`}
    >
      {initials(business.name)}
    </div>
  );
}

export function DemoBanner() {
  return (
    <div className="bg-amber-100 px-4 py-2 text-center text-xs text-amber-900 sm:text-sm">
      Modo demostración: los datos son de ejemplo y las citas no se guardan.
    </div>
  );
}

export function BusinessHeader({ business }: { business: Business }) {
  return (
    <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-6xl items-center gap-3 px-4">
        <Link href={`/${business.slug}`} className="flex min-w-0 items-center gap-3">
          <BusinessLogo business={business} size="sm" />
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-slate-900">{business.name}</p>
            <p className="truncate text-xs text-slate-500">{business.tagline}</p>
          </div>
        </Link>
      </div>
    </header>
  );
}

export function PoweredBy() {
  return (
    <footer className="mt-12 border-t border-slate-200 bg-white">
      <div className="mx-auto max-w-6xl px-4 py-6 text-center text-xs text-slate-500">
        Reservas en línea para detalladores de Costa Rica
      </div>
    </footer>
  );
}
