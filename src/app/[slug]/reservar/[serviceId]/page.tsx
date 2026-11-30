import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BookingFlow } from "@/components/booking-flow";
import { BusinessHeader, DemoBanner, PoweredBy } from "@/components/business-bits";
import { getAllBusinesses, getBusiness } from "@/lib/mock-data";

export function generateStaticParams() {
  return getAllBusinesses().flatMap((b) => b.services.map((s) => ({ slug: b.slug, serviceId: s.id })));
}

export async function generateMetadata(props: PageProps<"/[slug]/reservar/[serviceId]">): Promise<Metadata> {
  const { slug, serviceId } = await props.params;
  const business = getBusiness(slug);
  const service = business?.services.find((s) => s.id === serviceId);
  if (!business || !service) return { title: "Servicio no encontrado" };
  return { title: `Agendar ${service.name} · ${business.name}` };
}

export default async function BookingPage(props: PageProps<"/[slug]/reservar/[serviceId]">) {
  const { slug, serviceId } = await props.params;
  const business = getBusiness(slug);
  const service = business?.services.find((s) => s.id === serviceId);
  if (!business || !service) notFound();

  return (
    <div className="min-h-full bg-slate-50">
      <DemoBanner />
      <BusinessHeader business={business} />
      <BookingFlow business={business} service={service} />
      <PoweredBy />
    </div>
  );
}
