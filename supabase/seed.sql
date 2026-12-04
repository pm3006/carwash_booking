-- =============================================================================
-- Test data: the /demo business (same data as src/lib/mock-data.ts).
-- Safe to re-run: it deletes the demo business first (cascades to its rows).
-- =============================================================================

delete from businesses where slug = 'demo';

insert into businesses (
  slug, name, tagline, description, phone_whatsapp, address, city, lat, lng,
  instagram_url, facebook_url, welcome_message
) values (
  'demo',
  'Brillo Total Detailing',
  'Detallado de carros y motos',
  'Cuidamos tu carro o moto como si fuera nuestro. Lavados, detallado interior y exterior, pulido y protección cerámica con productos profesionales. '
    || 'Trabajamos con cita para darte un servicio sin prisas y entregarte el vehículo a tiempo. Contamos con sala de espera con Wi-Fi y café.',
  '50688888888',
  '200 m sur de la iglesia, local esquinero color gris',
  'San Pedro, Montes de Oca, San José',
  9.9326, -84.0505,
  'https://instagram.com',
  'https://facebook.com',
  '¡Hola! Bienvenido a Brillo Total Detailing 🚗🏍️ Para ver nuestros servicios, precios y agendar tu cita, entrá aquí:'
);

-- Opening hours: Mon–Fri 8–17, Sat 8–14, Sun closed.
insert into business_hours (business_id, weekday, opens_at, closes_at)
select b.id, h.weekday, h.opens_at, h.closes_at
from businesses b,
  (values (1, time '08:00', time '17:00'), (2, '08:00', '17:00'), (3, '08:00', '17:00'),
          (4, '08:00', '17:00'), (5, '08:00', '17:00'), (6, '08:00', '14:00'))
    as h (weekday, opens_at, closes_at)
where b.slug = 'demo';

insert into categories (business_id, name, sort_order)
select b.id, c.name, c.sort_order
from businesses b,
  (values ('Lavado', 1), ('Detallado', 2), ('Pulido y corrección', 3),
          ('Protección cerámica', 4), ('Extras', 5)) as c (name, sort_order)
where b.slug = 'demo';

insert into services (
  business_id, category_id, slug, name, description, price_crc, duration_min,
  vehicle_types, is_popular, sort_order
)
select b.id, c.id, s.slug, s.name, s.description, s.price_crc, s.duration_min,
       s.vehicle_types::vehicle_type[], s.is_popular, s.sort_order
from businesses b
join (values
  ('Lavado', 'lavado-exterior', 'Lavado exterior',
   'Lavado a mano con champú pH neutro, aros, llantas y secado con microfibra.',
   6000, 45, '{car}', false, 1),
  ('Lavado', 'lavado-completo', 'Lavado completo',
   'Exterior a mano más aspirado, tablero, vidrios por dentro y aromatizante.',
   9000, 90, '{car}', true, 2),
  ('Lavado', 'lavado-moto', 'Lavado de moto',
   'Lavado a mano, desengrase de cadena y aros, secado con aire.',
   5000, 40, '{motorcycle}', true, 3),
  ('Detallado', 'detallado-interior', 'Detallado interior',
   'Limpieza profunda de asientos, alfombras, techo, plásticos y ductos. Incluye hidratación de plásticos.',
   30000, 180, '{car}', false, 1),
  ('Detallado', 'detallado-completo', 'Detallado completo',
   'Detallado interior más descontaminado de pintura con clay bar y cera de protección.',
   40000, 240, '{car}', true, 2),
  ('Detallado', 'detallado-moto', 'Detallado de moto',
   'Desarmado básico de carenajes, limpieza profunda, pulido de partes metálicas y protección.',
   25000, 150, '{motorcycle}', false, 3),
  ('Pulido y corrección', 'pulido-1', 'Pulido una etapa',
   'Elimina rayones leves y devuelve el brillo. Recomendado una o dos veces al año.',
   60000, 300, '{car}', false, 1),
  ('Pulido y corrección', 'correccion-2', 'Corrección de pintura dos etapas',
   'Corte y abrillantado para eliminar hologramas, marcas de lavado y rayones medios.',
   95000, 420, '{car}', false, 2),
  ('Protección cerámica', 'ceramico-1', 'Cerámico 1 año',
   'Pulido de preparación más una capa de recubrimiento cerámico. Protección y brillo por 12 meses.',
   150000, 480, '{car}', false, 1),
  ('Protección cerámica', 'ceramico-3', 'Cerámico 3 años',
   'Corrección de pintura más dos capas de cerámico profesional. Incluye aros y vidrios.',
   250000, 540, '{car}', false, 2),
  ('Protección cerámica', 'ceramico-moto', 'Cerámico para moto',
   'Recubrimiento cerámico en pintura, plásticos y partes metálicas.',
   120000, 360, '{motorcycle}', false, 3),
  ('Extras', 'motor', 'Limpieza de motor',
   'Desengrase seguro y protección de plásticos del compartimento del motor.',
   15000, 60, '{car,motorcycle}', false, 1),
  ('Extras', 'focos', 'Restauración de focos',
   'Lijado, pulido y sellado UV de focos opacos o amarillentos.',
   18000, 60, '{car}', false, 2),
  ('Extras', 'tapiceria', 'Lavado de tapicería',
   'Lavado con inyección-extracción de asientos de tela y alfombras.',
   35000, 180, '{car}', false, 3)
) as s (category, slug, name, description, price_crc, duration_min, vehicle_types, is_popular, sort_order)
  on true
join categories c on c.business_id = b.id and c.name = s.category
where b.slug = 'demo';

insert into professionals (business_id, name, role, sort_order)
select b.id, p.name, p.role, p.sort_order
from businesses b,
  (values ('Marco Solís', 'Detallador principal', 1),
          ('Andrea Mora', 'Especialista en cerámicos', 2),
          ('Luis Vargas', 'Lavado y motos', 3)) as p (name, role, sort_order)
where b.slug = 'demo';

-- A few appointments over the next days so the panel and busy slots have data.
insert into customers (business_id, name, phone, email)
select b.id, c.name, c.phone, c.email
from businesses b,
  (values ('Carlos Jiménez', '50687654321', 'carlos@example.com'),
          ('María Rodríguez', '50671234567', null),
          ('José Castro', '50660001122', null)) as c (name, phone, email)
where b.slug = 'demo';

insert into appointments (
  business_id, customer_id, service_id, professional_id, starts_at, ends_at,
  service_name, price_crc, vehicle_type, vehicle_make_model, vehicle_plate, status, channel
)
select b.id, cu.id, s.id, p.id,
       a.starts_at, a.starts_at + make_interval(mins => s.duration_min),
       s.name, s.price_crc, a.vehicle_type::vehicle_type, a.make_model, a.plate,
       a.status::appointment_status, a.channel::appointment_channel
from businesses b
join (values
  -- Times are in Costa Rica local time.
  ('50687654321', 'detallado-completo', 'Marco Solís',
   ((current_date + 1) + time '08:00') at time zone 'America/Costa_Rica', 'car', 'Toyota RAV4', 'BKL123', 'confirmed', 'link'),
  ('50671234567', 'lavado-moto', 'Luis Vargas',
   ((current_date + 1) + time '10:00') at time zone 'America/Costa_Rica', 'motorcycle', 'Yamaha MT-07', 'MOT456', 'pending', 'whatsapp'),
  ('50660001122', 'ceramico-1', 'Andrea Mora',
   ((current_date + 2) + time '08:00') at time zone 'America/Costa_Rica', 'car', 'Hyundai Tucson', 'CRC789', 'pending', 'link')
) as a (phone, service_slug, professional, starts_at, vehicle_type, make_model, plate, status, channel)
  on true
join customers cu on cu.business_id = b.id and cu.phone = a.phone
join services s on s.business_id = b.id and s.slug = a.service_slug
join professionals p on p.business_id = b.id and p.name = a.professional
where b.slug = 'demo';
