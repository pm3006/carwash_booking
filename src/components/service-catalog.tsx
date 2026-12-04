"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { formatColones, formatDuration } from "@/lib/format";
import type { Business, Service, VehicleType } from "@/lib/mock-data";
import { CarIcon, ClockIcon, MinusIcon, MotoIcon, PlusIcon, SearchIcon } from "./icons";

type VehicleFilter = "todos" | VehicleType;

const VEHICLE_FILTERS: { id: VehicleFilter; label: string }[] = [
  { id: "todos", label: "Todos" },
  { id: "carro", label: "Carro" },
  { id: "moto", label: "Moto" },
];

function normalize(s: string) {
  return s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
}

export function ServiceCatalog({ business }: { business: Business }) {
  const [query, setQuery] = useState("");
  const [vehicle, setVehicle] = useState<VehicleFilter>("todos");
  const [category, setCategory] = useState<string>("todas");
  const [openIds, setOpenIds] = useState<Set<string>>(() => new Set([business.categories[0]?.id]));

  const groups = useMemo(() => {
    const q = normalize(query.trim());
    return business.categories
      .filter((c) => category === "todas" || c.id === category)
      .map((c) => ({
        category: c,
        services: business.services.filter(
          (s) =>
            s.categoryId === c.id &&
            (vehicle === "todos" || s.vehicleTypes.includes(vehicle)) &&
            (q === "" || normalize(`${s.name} ${s.description}`).includes(q)),
        ),
      }))
      .filter((g) => g.services.length > 0);
  }, [business, query, vehicle, category]);

  // While searching or filtering by category, show every matching group expanded.
  const forceOpen = query.trim() !== "" || category !== "todas";

  function toggle(id: string) {
    setOpenIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  const categoryButtons = [{ id: "todas", name: "Todos los servicios" }, ...business.categories];

  return (
    <section id="servicios" className="mx-auto w-full max-w-6xl px-4">
      <h2 className="mb-4 text-xl font-bold text-balance text-slate-900">Servicios</h2>

      {/* grid-cols-1 + min-w-0 keep the scrollable chip row from stretching the page past the screen on phones. */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-[240px_minmax(0,1fr)]">
        {/* Filters */}
        <div className="min-w-0 space-y-4 md:sticky md:top-20 md:self-start">
          <label className="relative block">
            <span className="sr-only">Buscar servicio</span>
            <SearchIcon className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" width={18} height={18} />
            <input
              id="buscar-servicio"
              name="buscar"
              type="search"
              autoComplete="off"
              enterKeyHint="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="¿Qué buscás? Ej. pulido…"
              className="w-full rounded-full border border-slate-300 bg-white py-2.5 pl-10 pr-4 text-base text-slate-900 outline-none placeholder:text-slate-400 focus-visible:border-cyan-600 focus-visible:ring-2 focus-visible:ring-cyan-600/20 sm:text-sm"
            />
          </label>

          <div className="grid grid-cols-3 gap-1 rounded-full bg-slate-200/70 p-1" role="group" aria-label="Tipo de vehículo">
            {VEHICLE_FILTERS.map((f) => (
              <button
                key={f.id}
                type="button"
                aria-pressed={vehicle === f.id}
                onClick={() => setVehicle(f.id)}
                className={`flex items-center justify-center gap-1.5 rounded-full py-1.5 text-sm font-medium transition ${
                  vehicle === f.id ? "bg-white text-slate-900 shadow-sm" : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {f.id === "carro" && <CarIcon width={16} height={16} />}
                {f.id === "moto" && <MotoIcon width={16} height={16} />}
                {f.label}
              </button>
            ))}
          </div>

          {/* Categories: chips on mobile, list on desktop */}
          <nav aria-label="Categorías" className="-mx-4 flex snap-x scroll-px-4 gap-2 overflow-x-auto overscroll-x-contain px-4 pb-1 [scrollbar-width:none] md:mx-0 md:flex-col md:gap-0 md:overflow-visible md:px-0">
            {categoryButtons.map((c) => {
              const active = category === c.id;
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setCategory(c.id)}
                  aria-pressed={active}
                  className={`shrink-0 snap-start rounded-full border px-3.5 py-1.5 text-sm font-medium transition md:rounded-lg md:border-0 md:px-3 md:py-2.5 md:text-left ${
                    active
                      ? "border-slate-900 bg-slate-900 text-white md:bg-slate-200 md:text-slate-900"
                      : "border-slate-300 bg-white text-slate-700 hover:border-slate-400 md:bg-transparent md:hover:bg-slate-100"
                  }`}
                >
                  {c.name}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Accordions */}
        <div className="min-w-0 space-y-3">
          {groups.length === 0 && (
            <div role="status" className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
              No encontramos servicios con esos filtros. Probá con otra palabra o elegí &ldquo;Todos&rdquo;.
            </div>
          )}

          {groups.map(({ category: c, services }) => {
            const open = forceOpen || openIds.has(c.id);
            return (
              <div key={c.id} className="overflow-hidden rounded-xl border border-slate-200 bg-white">
                <button
                  type="button"
                  onClick={() => toggle(c.id)}
                  aria-expanded={open}
                  className="flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left hover:bg-slate-50"
                >
                  <span className="min-w-0 break-words font-semibold text-slate-900">
                    {c.name} <span className="ml-1 text-sm font-normal text-slate-500">({services.length})</span>
                  </span>
                  {open ? <MinusIcon className="shrink-0 text-slate-500" /> : <PlusIcon className="shrink-0 text-slate-500" />}
                </button>
                {open && (
                  <ul className="divide-y divide-slate-100 border-t border-slate-100">
                    {services.map((s) => (
                      <ServiceRow key={s.id} service={s} slug={business.slug} />
                    ))}
                  </ul>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function ServiceRow({ service, slug }: { service: Service; slug: string }) {
  return (
    <li className="flex flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0 space-y-1">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="min-w-0 break-words font-medium text-slate-900">{service.name}</h3>
          {service.popular && (
            <span className="rounded-full bg-cyan-50 px-2 py-0.5 text-xs font-medium text-cyan-800">Más pedido</span>
          )}
        </div>
        <p className="text-sm text-pretty break-words text-slate-600">{service.description}</p>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-slate-500">
          <span className="inline-flex items-center gap-1">
            <ClockIcon width={16} height={16} /> {formatDuration(service.durationMin)}
          </span>
          <span className="inline-flex items-center gap-1.5">
            {service.vehicleTypes.includes("carro") && <CarIcon width={16} height={16} aria-label="Carro" />}
            {service.vehicleTypes.includes("moto") && <MotoIcon width={16} height={16} aria-label="Moto" />}
            {service.vehicleTypes.map((v) => (v === "carro" ? "Carro" : "Moto")).join(" y ")}
          </span>
        </div>
      </div>
      <div className="flex shrink-0 items-center justify-between gap-4 sm:flex-col sm:items-end sm:gap-2">
        <span className="text-lg font-semibold whitespace-nowrap tabular-nums text-slate-900">{formatColones(service.price)}</span>
        <Link
          href={`/${slug}/reservar/${service.id}`}
          aria-label={`Agendar ${service.name}`}
          className="rounded-full bg-cyan-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-cyan-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-700"
        >
          Agendar
        </Link>
      </div>
    </li>
  );
}
