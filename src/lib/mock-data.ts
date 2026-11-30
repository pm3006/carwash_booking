// Fake data for the Phase 1A mockup. Replaced by Supabase in Phase 5.

export type VehicleType = "carro" | "moto";

export type Category = {
  id: string;
  name: string;
};

export type Service = {
  id: string;
  categoryId: string;
  name: string;
  description: string;
  price: number; // colones
  durationMin: number;
  vehicleTypes: VehicleType[];
  popular?: boolean;
};

export type Staff = {
  id: string;
  name: string;
  role: string;
};

/** Opening hours per weekday (0 = Sunday). `null` means closed. */
export type DayHours = { open: string; close: string } | null;

export type Business = {
  slug: string;
  name: string;
  tagline: string;
  description: string;
  address: string;
  city: string;
  lat: number;
  lng: number;
  whatsapp: string; // digits only, with country code
  instagram?: string;
  facebook?: string;
  hours: DayHours[];
  categories: Category[];
  services: Service[];
  staff: Staff[];
};

const demo: Business = {
  slug: "demo",
  name: "Brillo Total Detailing",
  tagline: "Detallado de carros y motos",
  description:
    "Cuidamos tu carro o moto como si fuera nuestro. Lavados, detallado interior y exterior, pulido y protección cerámica con productos profesionales. " +
    "Trabajamos con cita para darte un servicio sin prisas y entregarte el vehículo a tiempo. Contamos con sala de espera con Wi-Fi y café.",
  address: "200 m sur de la iglesia, local esquinero color gris",
  city: "San Pedro, Montes de Oca, San José",
  lat: 9.9326,
  lng: -84.0505,
  whatsapp: "50688888888",
  instagram: "https://instagram.com",
  facebook: "https://facebook.com",
  hours: [
    null, // Sunday
    { open: "08:00", close: "17:00" },
    { open: "08:00", close: "17:00" },
    { open: "08:00", close: "17:00" },
    { open: "08:00", close: "17:00" },
    { open: "08:00", close: "17:00" },
    { open: "08:00", close: "14:00" },
  ],
  categories: [
    { id: "lavado", name: "Lavado" },
    { id: "detallado", name: "Detallado" },
    { id: "pulido", name: "Pulido y corrección" },
    { id: "ceramico", name: "Protección cerámica" },
    { id: "extras", name: "Extras" },
  ],
  services: [
    {
      id: "lavado-exterior",
      categoryId: "lavado",
      name: "Lavado exterior",
      description: "Lavado a mano con champú pH neutro, aros, llantas y secado con microfibra.",
      price: 6000,
      durationMin: 45,
      vehicleTypes: ["carro"],
    },
    {
      id: "lavado-completo",
      categoryId: "lavado",
      name: "Lavado completo",
      description: "Exterior a mano más aspirado, tablero, vidrios por dentro y aromatizante.",
      price: 9000,
      durationMin: 90,
      vehicleTypes: ["carro"],
      popular: true,
    },
    {
      id: "lavado-moto",
      categoryId: "lavado",
      name: "Lavado de moto",
      description: "Lavado a mano, desengrase de cadena y aros, secado con aire.",
      price: 5000,
      durationMin: 40,
      vehicleTypes: ["moto"],
      popular: true,
    },
    {
      id: "detallado-interior",
      categoryId: "detallado",
      name: "Detallado interior",
      description: "Limpieza profunda de asientos, alfombras, techo, plásticos y ductos. Incluye hidratación de plásticos.",
      price: 30000,
      durationMin: 180,
      vehicleTypes: ["carro"],
    },
    {
      id: "detallado-completo",
      categoryId: "detallado",
      name: "Detallado completo",
      description: "Detallado interior más descontaminado de pintura con clay bar y cera de protección.",
      price: 40000,
      durationMin: 240,
      vehicleTypes: ["carro"],
      popular: true,
    },
    {
      id: "detallado-moto",
      categoryId: "detallado",
      name: "Detallado de moto",
      description: "Desarmado básico de carenajes, limpieza profunda, pulido de partes metálicas y protección.",
      price: 25000,
      durationMin: 150,
      vehicleTypes: ["moto"],
    },
    {
      id: "pulido-1",
      categoryId: "pulido",
      name: "Pulido una etapa",
      description: "Elimina rayones leves y devuelve el brillo. Recomendado una o dos veces al año.",
      price: 60000,
      durationMin: 300,
      vehicleTypes: ["carro"],
    },
    {
      id: "correccion-2",
      categoryId: "pulido",
      name: "Corrección de pintura dos etapas",
      description: "Corte y abrillantado para eliminar hologramas, marcas de lavado y rayones medios.",
      price: 95000,
      durationMin: 420,
      vehicleTypes: ["carro"],
    },
    {
      id: "ceramico-1",
      categoryId: "ceramico",
      name: "Cerámico 1 año",
      description: "Pulido de preparación más una capa de recubrimiento cerámico. Protección y brillo por 12 meses.",
      price: 150000,
      durationMin: 480,
      vehicleTypes: ["carro"],
    },
    {
      id: "ceramico-3",
      categoryId: "ceramico",
      name: "Cerámico 3 años",
      description: "Corrección de pintura más dos capas de cerámico profesional. Incluye aros y vidrios.",
      price: 250000,
      durationMin: 540,
      vehicleTypes: ["carro"],
    },
    {
      id: "ceramico-moto",
      categoryId: "ceramico",
      name: "Cerámico para moto",
      description: "Recubrimiento cerámico en pintura, plásticos y partes metálicas.",
      price: 120000,
      durationMin: 360,
      vehicleTypes: ["moto"],
    },
    {
      id: "motor",
      categoryId: "extras",
      name: "Limpieza de motor",
      description: "Desengrase seguro y protección de plásticos del compartimento del motor.",
      price: 15000,
      durationMin: 60,
      vehicleTypes: ["carro", "moto"],
    },
    {
      id: "focos",
      categoryId: "extras",
      name: "Restauración de focos",
      description: "Lijado, pulido y sellado UV de focos opacos o amarillentos.",
      price: 18000,
      durationMin: 60,
      vehicleTypes: ["carro"],
    },
    {
      id: "tapiceria",
      categoryId: "extras",
      name: "Lavado de tapicería",
      description: "Lavado con inyección-extracción de asientos de tela y alfombras.",
      price: 35000,
      durationMin: 180,
      vehicleTypes: ["carro"],
    },
  ],
  staff: [
    { id: "marco", name: "Marco Solís", role: "Detallador principal" },
    { id: "andrea", name: "Andrea Mora", role: "Especialista en cerámicos" },
    { id: "luis", name: "Luis Vargas", role: "Lavado y motos" },
  ],
};

const businesses: Business[] = [demo];

export function getBusiness(slug: string): Business | undefined {
  return businesses.find((b) => b.slug === slug);
}

export function getAllBusinesses(): Business[] {
  return businesses;
}
