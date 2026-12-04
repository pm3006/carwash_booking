-- =============================================================================
-- Phase 2: initial schema
-- Tables, constraints, row level security and the public booking functions.
-- Run once in the Supabase SQL editor (or with `supabase db push`).
-- =============================================================================

create extension if not exists btree_gist; -- needed for the no-double-booking constraint


-- -----------------------------------------------------------------------------
-- Enums
-- -----------------------------------------------------------------------------

create type vehicle_type as enum ('car', 'motorcycle');
create type appointment_status as enum ('pending', 'confirmed', 'completed', 'cancelled');
create type appointment_channel as enum ('link', 'whatsapp', 'manual');
create type plan_type as enum ('free', 'pro', 'taller');
create type subscription_status as enum ('active', 'past_due', 'cancelled');
create type whatsapp_category as enum ('utility', 'marketing', 'service', 'authentication');


-- -----------------------------------------------------------------------------
-- Tables
-- -----------------------------------------------------------------------------

-- One row per detailer business. `owner_id` is the Supabase Auth user that manages it.
-- `owner_id` is nullable only so the /demo business can exist without an account.
create table businesses (
  id              uuid primary key default gen_random_uuid(),
  owner_id        uuid references auth.users (id) on delete set null,
  slug            text not null unique
                  check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and length(slug) between 3 and 40),
  name            text not null check (length(name) between 1 and 80),
  tagline         text,
  description     text,
  phone_whatsapp  text check (phone_whatsapp ~ '^[0-9]{8,15}$'), -- digits only, with country code
  welcome_message text,                                          -- custom WhatsApp greeting
  logo_url        text,
  cover_url       text,
  address         text,
  city            text,
  lat             double precision check (lat between -90 and 90),
  lng             double precision check (lng between -180 and 180),
  instagram_url   text,
  facebook_url    text,
  timezone        text not null default 'America/Costa_Rica',
  is_active       boolean not null default true,  -- false hides the public page
  created_at      timestamptz not null default now() -- also the start of the free first month
);
create index businesses_owner_id_idx on businesses (owner_id);

-- Groups services on the public page (Lavado, Detallado, Cerámico...).
create table categories (
  id          uuid primary key default gen_random_uuid(),
  business_id uuid not null references businesses (id) on delete cascade,
  name        text not null check (length(name) between 1 and 60),
  sort_order  int not null default 0,
  created_at  timestamptz not null default now()
);
create index categories_business_id_idx on categories (business_id, sort_order);

create table services (
  id            uuid primary key default gen_random_uuid(),
  business_id   uuid not null references businesses (id) on delete cascade,
  category_id   uuid references categories (id) on delete set null,
  slug          text not null check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'), -- used in /[slug]/reservar/[service]
  name          text not null check (length(name) between 1 and 80),
  description   text,
  price_crc     int not null check (price_crc >= 0),                  -- colones, no decimals
  duration_min  int not null check (duration_min between 5 and 1440),
  vehicle_types vehicle_type[] not null default '{car}' check (cardinality(vehicle_types) > 0),
  photo_urls    text[] not null default '{}',
  is_popular    boolean not null default false,
  is_active     boolean not null default true,
  sort_order    int not null default 0,
  created_at    timestamptz not null default now(),
  unique (business_id, slug)
);
create index services_category_id_idx on services (category_id);

-- Workers. A business with a single professional hides the "Profesional" step.
create table professionals (
  id          uuid primary key default gen_random_uuid(),
  business_id uuid not null references businesses (id) on delete cascade,
  name        text not null check (length(name) between 1 and 80),
  role        text,
  photo_url   text,
  is_active   boolean not null default true,
  sort_order  int not null default 0,
  created_at  timestamptz not null default now()
);
create index professionals_business_id_idx on professionals (business_id, sort_order);

-- Weekly opening hours. A weekday with no rows is closed.
-- Several rows on the same day allow split shifts (e.g. closed for lunch).
create table business_hours (
  id          uuid primary key default gen_random_uuid(),
  business_id uuid not null references businesses (id) on delete cascade,
  weekday     smallint not null check (weekday between 0 and 6), -- 0 = Sunday
  opens_at    time not null,
  closes_at   time not null,
  check (opens_at < closes_at)
);
create index business_hours_business_id_idx on business_hours (business_id, weekday);

-- One-off closures: holidays, vacations, a professional's day off.
-- `professional_id` null = the whole business is closed.
create table schedule_blocks (
  id              uuid primary key default gen_random_uuid(),
  business_id     uuid not null references businesses (id) on delete cascade,
  professional_id uuid references professionals (id) on delete cascade,
  starts_at       timestamptz not null,
  ends_at         timestamptz not null,
  reason          text,
  created_at      timestamptz not null default now(),
  check (starts_at < ends_at)
);
create index schedule_blocks_business_id_idx on schedule_blocks (business_id, starts_at);

-- The business's customers. One row per phone number per business.
create table customers (
  id          uuid primary key default gen_random_uuid(),
  business_id uuid not null references businesses (id) on delete cascade,
  name        text not null check (length(name) between 1 and 80),
  phone       text not null check (phone ~ '^[0-9]{8,15}$'),
  email       text,
  created_at  timestamptz not null default now(),
  unique (business_id, phone)
);

create table appointments (
  id                 uuid primary key default gen_random_uuid(),
  business_id        uuid not null references businesses (id) on delete cascade,
  customer_id        uuid not null references customers (id), -- default NO ACTION: blocks deleting a customer with appointments
  service_id         uuid references services (id) on delete set null,
  professional_id    uuid references professionals (id) on delete set null,
  starts_at          timestamptz not null,
  ends_at            timestamptz not null,
  -- Snapshots: the appointment keeps what was booked even if the service changes later.
  service_name       text not null,
  price_crc          int not null check (price_crc >= 0),
  vehicle_type       vehicle_type not null,
  vehicle_make_model text,
  vehicle_plate      text,
  notes              text,
  status             appointment_status not null default 'pending',
  channel            appointment_channel not null default 'link',
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now(),
  check (starts_at < ends_at),
  -- A professional can't have two active appointments that overlap.
  constraint appointments_no_overlap exclude using gist (
    professional_id with =,
    tstzrange(starts_at, ends_at) with &&
  ) where (professional_id is not null and status in ('pending', 'confirmed'))
);
create index appointments_business_starts_idx on appointments (business_id, starts_at);
create index appointments_customer_id_idx on appointments (customer_id);

-- Log of every WhatsApp API message, to track real cost per appointment.
create table whatsapp_messages (
  id              uuid primary key default gen_random_uuid(),
  business_id     uuid not null references businesses (id) on delete cascade,
  appointment_id  uuid references appointments (id) on delete set null,
  to_phone        text not null,
  template_name   text,
  category        whatsapp_category not null,
  meta_message_id text unique,
  status          text,                  -- sent / delivered / read / failed (from Meta webhooks)
  cost_usd        numeric(10, 4),
  sent_at         timestamptz not null default now()
);
create index whatsapp_messages_business_sent_idx on whatsapp_messages (business_id, sent_at);

-- One subscription per business. Only the app admin (secret key) changes it.
create table subscriptions (
  id                   uuid primary key default gen_random_uuid(),
  business_id          uuid not null unique references businesses (id) on delete cascade,
  plan                 plan_type not null default 'free',
  status               subscription_status not null default 'active',
  price_crc            int check (price_crc >= 0), -- monthly price; frozen for founders
  is_founder           boolean not null default false,
  free_months_until    date,                       -- pilot clients: Pro for free until this date
  current_period_end   date,
  last_payment_at      timestamptz,
  payment_method       text,                       -- 'sinpe' for now
  created_at           timestamptz not null default now()
);


-- -----------------------------------------------------------------------------
-- Triggers
-- -----------------------------------------------------------------------------

create function set_updated_at() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  return new;
end $$;

create trigger appointments_set_updated_at
  before update on appointments
  for each row execute function set_updated_at();

-- Every new business starts on the free plan.
create function create_default_subscription() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.subscriptions (business_id) values (new.id);
  return new;
end $$;

create trigger businesses_create_subscription
  after insert on businesses
  for each row execute function create_default_subscription();


-- -----------------------------------------------------------------------------
-- Helper functions
-- -----------------------------------------------------------------------------

-- True when the logged-in user owns the business. Used by the RLS policies.
create function is_business_owner(p_business_id uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.businesses
    where id = p_business_id and owner_id = (select auth.uid())
  );
$$;

-- Appointments counted toward the plan limit in a calendar month (Costa Rica time).
-- Cancelled appointments don't count.
create function monthly_appointment_count(p_business_id uuid, p_month date default null)
returns int
language sql stable security definer set search_path = '' as $$
  select count(*)::int
  from public.appointments a
  join public.businesses b on b.id = a.business_id
  where a.business_id = p_business_id
    and a.status <> 'cancelled'
    and date_trunc('month', a.created_at at time zone b.timezone)
        = date_trunc('month', coalesce(p_month, (now() at time zone b.timezone)::date));
$$;


-- -----------------------------------------------------------------------------
-- Public booking functions (callable without login)
-- The public page never reads `appointments` or `customers` directly.
-- -----------------------------------------------------------------------------

-- Busy time ranges for a business, without any customer data.
-- Includes active appointments and schedule blocks.
create function get_busy_ranges(p_business_id uuid, p_from timestamptz, p_to timestamptz)
returns table (professional_id uuid, starts_at timestamptz, ends_at timestamptz)
language sql stable security definer set search_path = '' as $$
  select a.professional_id, a.starts_at, a.ends_at
  from public.appointments a
  where a.business_id = p_business_id
    and a.status in ('pending', 'confirmed')
    and a.starts_at < p_to and a.ends_at > p_from
  union all
  select s.professional_id, s.starts_at, s.ends_at
  from public.schedule_blocks s
  where s.business_id = p_business_id
    and s.starts_at < p_to and s.ends_at > p_from;
$$;

-- Creates a booking from the public page: finds or creates the customer, copies
-- the service name and price, and computes the end time from the duration.
-- Double booking of the same professional is rejected by appointments_no_overlap.
-- TODO (Phase 5): validate opening hours and auto-assign "Cualquiera disponible".
-- TODO (Phase 8): enforce the free plan limit with monthly_appointment_count().
create function create_booking(
  p_business_slug      text,
  p_service_id         uuid,
  p_starts_at          timestamptz,
  p_customer_name      text,
  p_customer_phone     text,
  p_vehicle_type       vehicle_type,
  p_professional_id    uuid default null,
  p_customer_email     text default null,
  p_vehicle_make_model text default null,
  p_vehicle_plate      text default null,
  p_notes              text default null
) returns uuid
language plpgsql security definer set search_path = '' as $$
declare
  v_business_id    uuid;
  v_service        public.services%rowtype;
  v_customer_id    uuid;
  v_appointment_id uuid;
begin
  select id into v_business_id
  from public.businesses where slug = p_business_slug and is_active;
  if v_business_id is null then
    raise exception 'Negocio no encontrado' using errcode = 'P0002';
  end if;

  select * into v_service
  from public.services
  where id = p_service_id and business_id = v_business_id and is_active;
  if v_service.id is null then
    raise exception 'Servicio no disponible' using errcode = 'P0002';
  end if;

  if not (p_vehicle_type = any (v_service.vehicle_types)) then
    raise exception 'Este servicio no está disponible para ese tipo de vehículo' using errcode = '22023';
  end if;

  if p_starts_at < now() then
    raise exception 'La hora seleccionada ya pasó' using errcode = '22023';
  end if;

  if p_professional_id is not null and not exists (
    select 1 from public.professionals
    where id = p_professional_id and business_id = v_business_id and is_active
  ) then
    raise exception 'Profesional no disponible' using errcode = 'P0002';
  end if;

  insert into public.customers (business_id, name, phone, email)
  values (v_business_id, trim(p_customer_name), p_customer_phone, nullif(trim(p_customer_email), ''))
  on conflict (business_id, phone) do update
    set name  = excluded.name,
        email = coalesce(excluded.email, public.customers.email)
  returning id into v_customer_id;

  begin
    insert into public.appointments (
      business_id, customer_id, service_id, professional_id, starts_at, ends_at,
      service_name, price_crc, vehicle_type, vehicle_make_model, vehicle_plate, notes,
      status, channel
    ) values (
      v_business_id, v_customer_id, v_service.id, p_professional_id, p_starts_at,
      p_starts_at + make_interval(mins => v_service.duration_min),
      v_service.name, v_service.price_crc, p_vehicle_type,
      nullif(trim(p_vehicle_make_model), ''), nullif(upper(trim(p_vehicle_plate)), ''),
      nullif(trim(p_notes), ''),
      'pending', 'link'
    )
    returning id into v_appointment_id;
  exception when exclusion_violation then
    raise exception 'Esa hora ya no está disponible' using errcode = '23P01';
  end;

  return v_appointment_id;
end $$;


-- -----------------------------------------------------------------------------
-- Function permissions
-- Postgres lets everyone run new functions by default; lock that down.
-- -----------------------------------------------------------------------------

revoke execute on all functions in schema public from public, anon, authenticated;

grant execute on function is_business_owner(uuid) to authenticated;
-- monthly_appointment_count stays internal (used by create_booking in Phase 8);
-- the panel can count its own appointments through RLS.
grant execute on function get_busy_ranges(uuid, timestamptz, timestamptz) to anon, authenticated;
grant execute on function create_booking(
  text, uuid, timestamptz, text, text, vehicle_type, uuid, text, text, text, text
) to anon, authenticated;


-- -----------------------------------------------------------------------------
-- Row level security
-- Public page: read-only access to active catalog data.
-- Detailer (logged in): full access to their own business's rows.
-- Admin tasks (subscriptions, WhatsApp log writes) use the secret key, which skips RLS.
-- -----------------------------------------------------------------------------

alter table businesses        enable row level security;
alter table categories        enable row level security;
alter table services          enable row level security;
alter table professionals     enable row level security;
alter table business_hours    enable row level security;
alter table schedule_blocks   enable row level security;
alter table customers         enable row level security;
alter table appointments      enable row level security;
alter table whatsapp_messages enable row level security;
alter table subscriptions     enable row level security;

-- businesses
create policy "Public can view active businesses" on businesses
  for select to anon, authenticated using (is_active);
create policy "Owners can view their business" on businesses
  for select to authenticated using (owner_id = (select auth.uid()));
create policy "Users can create their own business" on businesses
  for insert to authenticated with check (owner_id = (select auth.uid()));
create policy "Owners can update their business" on businesses
  for update to authenticated
  using (owner_id = (select auth.uid())) with check (owner_id = (select auth.uid()));
create policy "Owners can delete their business" on businesses
  for delete to authenticated using (owner_id = (select auth.uid()));

-- Catalog tables: public read + owner write.
create policy "Public can view categories" on categories
  for select to anon, authenticated
  using (exists (select 1 from businesses b where b.id = business_id and b.is_active));
create policy "Owners manage categories" on categories
  for all to authenticated
  using (is_business_owner(business_id)) with check (is_business_owner(business_id));

create policy "Public can view active services" on services
  for select to anon, authenticated
  using (is_active and exists (select 1 from businesses b where b.id = business_id and b.is_active));
create policy "Owners manage services" on services
  for all to authenticated
  using (is_business_owner(business_id)) with check (is_business_owner(business_id));

create policy "Public can view active professionals" on professionals
  for select to anon, authenticated
  using (is_active and exists (select 1 from businesses b where b.id = business_id and b.is_active));
create policy "Owners manage professionals" on professionals
  for all to authenticated
  using (is_business_owner(business_id)) with check (is_business_owner(business_id));

create policy "Public can view business hours" on business_hours
  for select to anon, authenticated
  using (exists (select 1 from businesses b where b.id = business_id and b.is_active));
create policy "Owners manage business hours" on business_hours
  for all to authenticated
  using (is_business_owner(business_id)) with check (is_business_owner(business_id));

-- Private tables: owner only. The public page goes through get_busy_ranges / create_booking.
create policy "Owners manage schedule blocks" on schedule_blocks
  for all to authenticated
  using (is_business_owner(business_id)) with check (is_business_owner(business_id));

create policy "Owners manage customers" on customers
  for all to authenticated
  using (is_business_owner(business_id)) with check (is_business_owner(business_id));

create policy "Owners manage appointments" on appointments
  for all to authenticated
  using (is_business_owner(business_id)) with check (is_business_owner(business_id));

-- Read-only for owners; written by the server with the secret key.
create policy "Owners can view their WhatsApp log" on whatsapp_messages
  for select to authenticated using (is_business_owner(business_id));

create policy "Owners can view their subscription" on subscriptions
  for select to authenticated using (is_business_owner(business_id));
