import Link from "next/link";

export default function Home() {
  return (
    <main id="contenido" className="flex flex-1 items-center justify-center bg-slate-50 px-4 py-16">
      <div className="max-w-md space-y-6 text-center">
        <p className="text-sm font-medium uppercase tracking-wider text-cyan-700">Próximamente</p>
        <h1 className="text-3xl font-bold text-slate-900 text-balance">
          Reservas en línea para detalladores de carros y motos
        </h1>
        <p className="text-slate-600">
          Tu propia página con servicios, precios en colones y horarios libres. Tus clientes agendan desde WhatsApp en
          segundos.
        </p>
        <Link
          href="/demo"
          className="inline-block rounded-full bg-cyan-700 px-6 py-3 font-semibold text-white hover:bg-cyan-800"
        >
          Ver página de ejemplo
        </Link>
      </div>
    </main>
  );
}
