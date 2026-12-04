import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BusinessHeader, BusinessLogo, DemoBanner, PoweredBy } from "@/components/business-bits";
import {
  FacebookIcon,
  InstagramIcon,
  MapIcon,
  PhoneIcon,
  PinIcon,
  WazeIcon,
  WhatsAppIcon,
  ClockIcon,
} from "@/components/icons";
import { ReadMore } from "@/components/read-more";
import { ServiceCatalog } from "@/components/service-catalog";
import { DAY_LONG, formatPhone, formatTime, initials, whatsappLink } from "@/lib/format";
import { getAllBusinesses, getBusiness, type Business } from "@/lib/mock-data";

export function generateStaticParams() {
  return getAllBusinesses().map((b) => ({ slug: b.slug }));
}

export async function generateMetadata(props: PageProps<"/[slug]">): Promise<Metadata> {
  const { slug } = await props.params;
  const business = getBusiness(slug);
  if (!business) return { title: "Negocio no encontrado" };
  return {
    title: `${business.name} · Reservá tu cita`,
    description: `${business.tagline}. Mirá servicios, precios y horarios libres, y agendá en línea.`,
  };
}

export default async function BusinessPage(props: PageProps<"/[slug]">) {
  const { slug } = await props.params;
  const business = getBusiness(slug);
  if (!business) notFound();

  return (
    <div className="min-h-full bg-slate-50">
      <DemoBanner />
      <BusinessHeader business={business} />

      <main id="contenido" className="mx-auto grid w-full max-w-6xl grid-cols-1 gap-6 px-4 pt-4 md:grid-cols-[minmax(0,1fr)_340px] md:pt-6">
        <Profile business={business} />
        <InfoCard business={business} />
      </main>

      <div className="mt-8">
        <ServiceCatalog business={business} />
      </div>

      <PoweredBy />
    </div>
  );
}

function Cover() {
  return (
    <div className="relative h-36 overflow-hidden rounded-2xl bg-gradient-to-br from-slate-900 via-cyan-900 to-cyan-600 sm:h-48">
      {/* Decorative "water beads" until the business uploads a real cover photo */}
      <svg className="absolute inset-0 h-full w-full opacity-30" aria-hidden>
        <defs>
          <pattern id="beads" width="42" height="42" patternUnits="userSpaceOnUse">
            <circle cx="10" cy="12" r="3" fill="white" />
            <circle cx="30" cy="30" r="2" fill="white" />
            <circle cx="34" cy="8" r="1.2" fill="white" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#beads)" />
      </svg>
      <div className="absolute bottom-3 right-4 rounded-full bg-black/30 px-3 py-1 text-xs text-white/90 backdrop-blur">
        Foto de portada del negocio
      </div>
    </div>
  );
}

function Profile({ business }: { business: Business }) {
  return (
    <section className="min-w-0 space-y-4">
      <Cover />
      <div className="flex flex-col gap-4 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200 sm:flex-row sm:p-5">
        <div className="-mt-14 sm:-mt-16">
          <div className="inline-block rounded-2xl bg-white p-1.5 shadow-sm ring-1 ring-slate-200">
            <BusinessLogo business={business} />
          </div>
        </div>
        <div className="min-w-0 flex-1 space-y-2">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <h1 className="text-2xl font-bold text-balance break-words text-slate-900">{business.name}</h1>
              <p className="text-sm text-pretty text-slate-500">{business.tagline}</p>
            </div>
            <div className="flex shrink-0 gap-1">
              {business.instagram && (
                <a href={business.instagram} target="_blank" rel="noopener noreferrer" aria-label="Instagram" className="rounded-full p-2 text-slate-600 hover:bg-slate-100">
                  <InstagramIcon />
                </a>
              )}
              {business.facebook && (
                <a href={business.facebook} target="_blank" rel="noopener noreferrer" aria-label="Facebook" className="rounded-full p-2 text-slate-600 hover:bg-slate-100">
                  <FacebookIcon />
                </a>
              )}
            </div>
          </div>
          <ReadMore text={business.description} />
          <a
            href="#servicios"
            className="inline-block rounded-full bg-cyan-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-cyan-800 md:hidden"
          >
            Ver servicios y agendar
          </a>
        </div>
      </div>
    </section>
  );
}

function InfoCard({ business }: { business: Business }) {
  const mapSrc = `https://maps.google.com/maps?q=${business.lat},${business.lng}&z=16&output=embed`;
  const wazeHref = `https://waze.com/ul?ll=${business.lat},${business.lng}&navigate=yes`;
  const gmapsHref = `https://www.google.com/maps/search/?api=1&query=${business.lat},${business.lng}`;
  const waText = `¡Hola ${business.name}! Quisiera hacer una consulta.`;

  return (
    <aside className="h-fit min-w-0 overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-200">
      <iframe
        title={`Mapa de ${business.name}`}
        src={mapSrc}
        className="h-44 w-full border-0"
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
      />
      <div className="space-y-4 p-4 text-sm text-slate-700">
        <div className="flex gap-3">
          <PinIcon className="mt-0.5 shrink-0 text-slate-500" />
          <div className="min-w-0 break-words">
            <p>{business.address}</p>
            <p className="text-slate-500">{business.city}</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <a href={wazeHref} target="_blank" rel="noopener noreferrer" className="flex items-center justify-center gap-2 rounded-lg border border-slate-300 py-2 font-medium hover:bg-slate-50">
            <WazeIcon width={18} height={18} /> Waze
          </a>
          <a href={gmapsHref} target="_blank" rel="noopener noreferrer" className="flex items-center justify-center gap-2 rounded-lg border border-slate-300 py-2 font-medium hover:bg-slate-50">
            <MapIcon width={18} height={18} /> Google Maps
          </a>
        </div>

        <div className="flex items-center gap-3">
          <PhoneIcon className="shrink-0 text-slate-500" />
          <a href={`tel:+${business.whatsapp}`} className="hover:underline">{formatPhone(business.whatsapp)}</a>
        </div>

        <a
          href={whatsappLink(business.whatsapp, waText)}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-center gap-2 rounded-lg bg-[#25D366] py-2.5 font-semibold text-white hover:brightness-95"
        >
          <WhatsAppIcon /> Escribinos por WhatsApp
        </a>

        <details className="group">
          <summary className="flex cursor-pointer list-none items-center gap-3 font-medium text-cyan-800 hover:underline">
            <ClockIcon className="shrink-0 text-slate-500" /> Ver horario
          </summary>
          <table className="mt-3 w-full text-sm">
            <tbody>
              {[1, 2, 3, 4, 5, 6, 0].map((d) => {
                const h = business.hours[d];
                return (
                  <tr key={d} className="border-b border-slate-100 last:border-0">
                    <td className="py-1.5 text-slate-600">{DAY_LONG[d]}</td>
                    <td className="py-1.5 text-right tabular-nums">
                      {h ? `${formatTime(h.open)} – ${formatTime(h.close)}` : <span className="text-slate-400">Cerrado</span>}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </details>

        {business.staff.length > 0 && (
          <div className="border-t border-slate-100 pt-4">
            <p className="mb-3 font-semibold text-slate-900">Nuestro equipo</p>
            <ul className="flex flex-wrap gap-4">
              {business.staff.map((p) => (
                <li key={p.id} className="flex w-20 flex-col items-center text-center">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-cyan-100 text-sm font-semibold text-cyan-900">
                    {initials(p.name)}
                  </div>
                  <span className="mt-1 w-full break-words text-xs font-medium leading-tight text-slate-800">{p.name}</span>
                  <span className="text-[11px] leading-tight text-slate-500">{p.role}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </aside>
  );
}
