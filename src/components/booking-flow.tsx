"use client";

import Link from "next/link";
import { useMemo, useRef, useState, useSyncExternalStore } from "react";
import { addDays, fromISODate, getSlots, isOpen, toISODate, type Slot } from "@/lib/availability";
import {
  DAY_SHORT,
  MONTHS,
  formatColones,
  formatDuration,
  formatLongDate,
  formatTime,
  initials,
  whatsappLink,
} from "@/lib/format";
import type { Business, Service, VehicleType } from "@/lib/mock-data";
import {
  CalendarIcon,
  CheckIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  ClockIcon,
  MoneyIcon,
  UserIcon,
  WarningIcon,
  WhatsAppIcon,
} from "./icons";

const DAYS_AHEAD = 21;

type StepId = "fecha" | "profesional" | "datos";
const STEP_LABEL: Record<StepId, string> = {
  fecha: "Fecha y hora",
  profesional: "Profesional",
  datos: "Tus datos",
};

type Form = {
  name: string;
  phone: string;
  email: string;
  vehicleType: VehicleType;
  vehicle: string;
  plate: string;
  notes: string;
};
type FormErrors = Partial<Record<keyof Form, string>>;
const FIELD_ORDER: (keyof Form)[] = ["name", "phone", "email", "vehicleType", "vehicle", "plate", "notes"];

// "Now" only exists in the browser; the server renders a placeholder (null) and the
// client fills it in after hydration. Snapshot is a string so it stays stable between renders.
const noopSubscribe = () => () => {};
function getNowKey() {
  const d = new Date();
  return `${toISODate(d)}|${d.getHours() * 60 + d.getMinutes()}`;
}
function useNow(): { todayISO: string; minutes: number } | null {
  const key = useSyncExternalStore(noopSubscribe, getNowKey, () => null);
  if (!key) return null;
  const [todayISO, minutes] = key.split("|");
  return { todayISO, minutes: Number(minutes) };
}

export function BookingFlow({ business, service }: { business: Business; service: Service }) {
  const now = useNow();
  const steps: StepId[] = business.staff.length > 1 ? ["fecha", "profesional", "datos"] : ["fecha", "datos"];

  const [stepIndex, setStepIndex] = useState(0);
  const [pickedDate, setPickedDate] = useState<string | null>(null);
  const [time, setTime] = useState<string | null>(null);
  const [staffId, setStaffId] = useState<string>("any");
  const [form, setForm] = useState<Form>({
    name: "",
    phone: "",
    email: "",
    vehicleType: service.vehicleTypes[0],
    vehicle: "",
    plate: "",
    notes: "",
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [done, setDone] = useState(false);

  const days = useMemo(() => {
    if (!now) return [];
    const start = fromISODate(now.todayISO);
    return Array.from({ length: DAYS_AHEAD }, (_, i) => {
      const date = addDays(start, i);
      const iso = toISODate(date);
      const open = isOpen(business, date);
      const slots = open
        ? getSlots(business, iso, service.durationMin, iso === now.todayISO ? now.minutes : null)
        : [];
      return { iso, date, open, hasFree: slots.some((s) => !s.taken), slots };
    });
  }, [now, business, service.durationMin]);

  // Default to the first day with free times until the customer picks one.
  const dateISO = pickedDate ?? days.find((d) => d.hasFree)?.iso ?? null;
  const day = days.find((d) => d.iso === dateISO);
  const staff = business.staff.find((s) => s.id === staffId);
  const step = steps[stepIndex];

  function goTo(i: number) {
    setStepIndex(i);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function validate(): FormErrors {
    const e: FormErrors = {};
    if (form.name.trim().length < 2) e.name = "Escribí tu nombre.";
    if (!/^[2-8]\d{7}$/.test(form.phone.replace(/\D/g, ""))) e.phone = "Escribí un número de 8 dígitos, por ejemplo 8888 8888.";
    if (form.email && !/^\S+@\S+\.\S+$/.test(form.email)) e.email = "Revisá el correo, parece incompleto.";
    if (form.vehicle.trim().length < 2) e.vehicle = "Contanos la marca y el modelo.";
    return e;
  }

  function submit(ev: React.FormEvent<HTMLFormElement>) {
    ev.preventDefault();
    const e = validate();
    setErrors(e);
    const firstError = FIELD_ORDER.find((k) => e[k]);
    if (firstError) {
      ev.currentTarget.querySelector<HTMLElement>(`#${firstError}`)?.focus();
      return;
    }
    setDone(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  const summary = (
    <Summary
      service={service}
      dateISO={dateISO}
      time={time}
      staffName={steps.includes("profesional") ? (staff?.name ?? "Cualquiera disponible") : null}
    />
  );

  if (done && dateISO && time) {
    return (
      <Confirmation
        business={business}
        service={service}
        dateISO={dateISO}
        time={time}
        staffName={staff?.name ?? null}
        form={form}
      />
    );
  }

  return (
    <main
      id="contenido"
      className="mx-auto grid w-full max-w-6xl grid-cols-1 gap-4 px-4 py-4 md:grid-cols-[minmax(0,1fr)_320px] md:gap-6 md:py-6"
    >
      <div className="min-w-0 md:order-2">{summary}</div>

      {/* overflow-clip (not hidden) so the action bar below can stick to the bottom on phones. */}
      <div className="min-w-0 overflow-clip rounded-2xl bg-white shadow-sm ring-1 ring-slate-200 md:order-1">
        <div className="border-b border-slate-200 px-4 pt-4 sm:px-5">
          <h1 className="text-base font-semibold text-slate-900">Agendá tu cita</h1>
          <ol className="mt-3 flex">
            {steps.map((s, i) => {
              const state = i < stepIndex ? "done" : i === stepIndex ? "current" : "todo";
              return (
                <li
                  key={s}
                  aria-current={state === "current" ? "step" : undefined}
                  className={`flex min-w-0 flex-1 items-center justify-center gap-1.5 border-b-2 sm:gap-2 pb-2.5 text-xs sm:text-sm ${
                    state === "current" ? "border-cyan-700 font-semibold text-slate-900" : "border-transparent text-slate-500"
                  }`}
                >
                  <span
                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] ${
                      state === "done"
                        ? "bg-cyan-700 text-white"
                        : state === "current"
                          ? "border border-cyan-700 text-cyan-800"
                          : "border border-slate-300"
                    }`}
                  >
                    {state === "done" ? <CheckIcon width={12} height={12} strokeWidth={3} /> : i + 1}
                  </span>
                  <span className="truncate">{STEP_LABEL[s]}</span>
                </li>
              );
            })}
          </ol>
        </div>

        <div className="p-4 sm:p-5">
          {step === "fecha" && (
            <DateTimeStep
              loading={!now}
              days={days}
              dateISO={dateISO}
              slots={day?.slots ?? []}
              time={time}
              longService={service.durationMin >= 300}
              onPickDate={(iso) => {
                setPickedDate(iso);
                setTime(null);
              }}
              onPickTime={setTime}
            />
          )}

          {step === "profesional" && (
            <fieldset className="space-y-2">
              <legend className="mb-3 text-sm text-slate-600">¿Con quién preferís tu cita?</legend>
              {[{ id: "any", name: "Cualquiera disponible", role: "Te asignamos a quien esté libre" }, ...business.staff].map((p) => (
                <label
                  key={p.id}
                  className={`flex cursor-pointer items-center gap-3 rounded-xl border p-3 transition ${
                    staffId === p.id ? "border-cyan-700 bg-cyan-50 ring-1 ring-cyan-700" : "border-slate-200 hover:border-slate-300"
                  }`}
                >
                  <input
                    type="radio"
                    name="staff"
                    id={`staff-${p.id}`}
                    value={p.id}
                    checked={staffId === p.id}
                    onChange={() => setStaffId(p.id)}
                    className="sr-only"
                  />
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-cyan-100 text-sm font-semibold text-cyan-900">
                    {p.id === "any" ? <UserIcon /> : initials(p.name)}
                  </span>
                  <span>
                    <span className="block font-medium text-slate-900">{p.name}</span>
                    <span className="block text-sm text-slate-500">{p.role}</span>
                  </span>
                  {staffId === p.id && <CheckIcon className="ml-auto text-cyan-700" />}
                </label>
              ))}
            </fieldset>
          )}

          {step === "datos" && (
            <form id="datos-form" onSubmit={submit} noValidate className="grid gap-4 sm:grid-cols-2">
              <Field id="name" label="Nombre completo" error={errors.name} className="sm:col-span-2">
                <input id="name" name="name" autoComplete="name" placeholder="Ej. María Rodríguez…" {...a11y("name", errors)} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className={inputCls(errors.name)} />
              </Field>
              <Field id="phone" label="Teléfono (WhatsApp)" error={errors.phone}>
                <div className="flex">
                  <span className="flex items-center rounded-l-lg border border-r-0 border-slate-300 bg-slate-50 px-3 text-sm text-slate-600">+506</span>
                  <input id="phone" name="phone" type="tel" inputMode="numeric" autoComplete="tel-national" placeholder="8888 8888…" {...a11y("phone", errors)} value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className={`${inputCls(errors.phone)} min-w-0 rounded-l-none`} />
                </div>
              </Field>
              <Field id="email" label="Correo (opcional)" hint="Para enviarte la confirmación" error={errors.email}>
                <input id="email" name="email" type="email" inputMode="email" autoComplete="email" spellCheck={false} autoCapitalize="none" placeholder="Ej. maria@correo.com…" {...a11y("email", errors, true)} value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className={inputCls(errors.email)} />
              </Field>
              {service.vehicleTypes.length > 1 && (
                <Field id="vehicleType" label="Tipo de vehículo">
                  <select id="vehicleType" name="vehicleType" value={form.vehicleType} onChange={(e) => setForm({ ...form, vehicleType: e.target.value as VehicleType })} className={inputCls()}>
                    <option value="carro">Carro</option>
                    <option value="moto">Moto</option>
                  </select>
                </Field>
              )}
              <Field id="vehicle" label={form.vehicleType === "moto" ? "Marca y modelo de la moto" : "Marca y modelo del carro"} error={errors.vehicle}>
                <input id="vehicle" name="vehicle" autoComplete="off" placeholder={form.vehicleType === "moto" ? "Ej. Yamaha MT-03…" : "Ej. Toyota RAV4 2019…"} {...a11y("vehicle", errors)} value={form.vehicle} onChange={(e) => setForm({ ...form, vehicle: e.target.value })} className={inputCls(errors.vehicle)} />
              </Field>
              <Field id="plate" label="Placa (opcional)">
                <input id="plate" name="plate" autoComplete="off" spellCheck={false} autoCapitalize="characters" placeholder="Ej. BTR-123…" value={form.plate} onChange={(e) => setForm({ ...form, plate: e.target.value.toUpperCase() })} className={inputCls()} />
              </Field>
              <Field id="notes" label="Comentarios (opcional)" className="sm:col-span-2">
                <textarea id="notes" name="notes" autoComplete="off" rows={3} placeholder="Ej. Tiene manchas en el asiento del chofer…" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} className={inputCls()} />
              </Field>
            </form>
          )}
        </div>

        <div className="sticky bottom-0 z-10 flex items-center justify-between gap-3 border-t border-slate-200 bg-slate-50/95 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur sm:px-5 md:static md:pb-3">
          {stepIndex === 0 ? (
            <Link href={`/${business.slug}`} className="text-sm font-medium text-slate-600 hover:text-slate-900">
              ← Ver otros servicios
            </Link>
          ) : (
            <button type="button" onClick={() => goTo(stepIndex - 1)} className="text-sm font-medium text-slate-600 hover:text-slate-900">
              ← Atrás
            </button>
          )}

          {step === "datos" ? (
            <button type="submit" form="datos-form" className={primaryBtn}>
              Confirmar cita
            </button>
          ) : (
            <button
              type="button"
              disabled={step === "fecha" && !time}
              onClick={() => goTo(stepIndex + 1)}
              className={primaryBtn}
            >
              Continuar
            </button>
          )}
        </div>
      </div>
    </main>
  );
}

const primaryBtn =
  "rounded-full bg-cyan-700 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-cyan-800 disabled:cursor-not-allowed disabled:bg-slate-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-700";

// text-base on phones: iOS Safari zooms the page when a focused input is under 16px.
function inputCls(error?: string) {
  return `w-full rounded-lg border bg-white px-3 py-2.5 text-base text-slate-900 outline-none placeholder:text-slate-400 focus-visible:ring-2 sm:text-sm ${
    error ? "border-red-500 focus-visible:ring-red-500/20" : "border-slate-300 focus-visible:border-cyan-600 focus-visible:ring-cyan-600/20"
  }`;
}

/** Wires a field to its error/hint text for screen readers. */
function a11y(id: keyof Form, errors: FormErrors, hasHint = false) {
  const describedBy = errors[id] || hasHint ? `${id}-msg` : undefined;
  return { "aria-invalid": errors[id] ? true : undefined, "aria-describedby": describedBy };
}

function Field({
  id,
  label,
  hint,
  error,
  className = "",
  children,
}: {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={`space-y-1.5 ${className}`}>
      <label htmlFor={id} className="block text-sm font-medium text-slate-800">
        {label}
      </label>
      {children}
      <div aria-live="polite">
        {error ? (
          <p id={`${id}-msg`} className="text-xs text-red-600">{error}</p>
        ) : hint ? (
          <p id={`${id}-msg`} className="text-xs text-slate-500">{hint}</p>
        ) : null}
      </div>
    </div>
  );
}

type Day = { iso: string; date: Date; open: boolean; hasFree: boolean; slots: Slot[] };

function DateTimeStep({
  loading,
  days,
  dateISO,
  slots,
  time,
  longService,
  onPickDate,
  onPickTime,
}: {
  loading: boolean;
  days: Day[];
  dateISO: string | null;
  slots: Slot[];
  time: string | null;
  longService: boolean;
  onPickDate: (iso: string) => void;
  onPickTime: (t: string) => void;
}) {
  const stripRef = useRef<HTMLDivElement>(null);
  const scroll = (dir: number) => stripRef.current?.scrollBy({ left: dir * 280, behavior: "smooth" });

  if (loading) {
    return (
      <div role="status" className="h-48 animate-pulse rounded-xl bg-slate-100">
        <span className="sr-only">Cargando fechas…</span>
      </div>
    );
  }

  const selected = dateISO ? fromISODate(dateISO) : null;
  const morning = slots.filter((s) => Number(s.time.slice(0, 2)) < 12);
  const afternoon = slots.filter((s) => Number(s.time.slice(0, 2)) >= 12);

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold capitalize text-slate-900">
          {selected ? `${MONTHS[selected.getMonth()]} ${selected.getFullYear()}` : "Elegí un día"}
        </h2>
        <div className="hidden gap-1 sm:flex">
          <button type="button" onClick={() => scroll(-1)} aria-label="Días anteriores" className="rounded-full p-1.5 text-slate-600 hover:bg-slate-100">
            <ChevronLeftIcon />
          </button>
          <button type="button" onClick={() => scroll(1)} aria-label="Más días" className="rounded-full p-1.5 text-slate-600 hover:bg-slate-100">
            <ChevronRightIcon />
          </button>
        </div>
      </div>

      <div ref={stripRef} className="-mx-4 flex snap-x scroll-px-4 gap-2 overflow-x-auto overscroll-x-contain px-4 pb-2 sm:-mx-5 sm:scroll-px-5 sm:px-5">
        {days.map((d) => {
          const active = d.iso === dateISO;
          const disabled = !d.open || !d.hasFree;
          return (
            <button
              key={d.iso}
              type="button"
              disabled={disabled}
              onClick={() => onPickDate(d.iso)}
              aria-pressed={active}
              aria-label={`${formatLongDate(d.date)}${disabled ? " (sin espacio)" : ""}`}
              className={`flex w-12 shrink-0 snap-start flex-col items-center rounded-full py-2 text-sm transition ${
                active
                  ? "bg-slate-900 text-white"
                  : disabled
                    ? "cursor-not-allowed text-slate-300"
                    : "text-slate-800 hover:bg-slate-100"
              }`}
            >
              <span className="text-xs">{DAY_SHORT[d.date.getDay()]}</span>
              <span className="text-base font-semibold tabular-nums">{d.date.getDate().toString().padStart(2, "0")}</span>
            </button>
          );
        })}
      </div>

      {longService && (
        <p className="rounded-lg bg-cyan-50 px-3 py-2 text-sm text-cyan-900">
          Este servicio toma buena parte del día. Te recomendamos dejar el vehículo temprano; te avisamos por WhatsApp cuando esté listo.
        </p>
      )}

      {slots.length === 0 ? (
        <p className="rounded-lg border border-dashed border-slate-300 p-6 text-center text-sm text-slate-500">
          No quedan horas libres este día. Elegí otro día en la lista de arriba.
        </p>
      ) : (
        <div className="space-y-4">
          <SlotGroup label="Mañana" slots={morning} time={time} onPick={onPickTime} />
          <SlotGroup label="Tarde" slots={afternoon} time={time} onPick={onPickTime} />
        </div>
      )}

      <p className="flex items-center gap-2 rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-900">
        <WarningIcon width={16} height={16} className="shrink-0" />
        Las horas disponibles podrían agotarse, ¡agendá lo antes posible!
      </p>
    </div>
  );
}

function SlotGroup({
  label,
  slots,
  time,
  onPick,
}: {
  label: string;
  slots: Slot[];
  time: string | null;
  onPick: (t: string) => void;
}) {
  if (slots.length === 0) return null;
  return (
    <div>
      <div className="mb-2 flex items-center gap-3">
        <span className="text-sm font-medium text-slate-600">{label}</span>
        <span className="h-px flex-1 bg-slate-200" />
      </div>
      <div className="flex flex-wrap gap-2">
        {slots.map((s) => {
          const active = s.time === time;
          return (
            <button
              key={s.time}
              type="button"
              disabled={s.taken}
              onClick={() => onPick(s.time)}
              aria-pressed={active}
              className={`rounded-lg border px-3.5 py-2.5 text-sm whitespace-nowrap tabular-nums transition ${
                active
                  ? "border-cyan-700 bg-cyan-700 text-white"
                  : s.taken
                    ? "cursor-not-allowed border-slate-200 text-slate-300 line-through"
                    : "border-slate-400 text-slate-800 hover:border-cyan-700 hover:text-cyan-800"
              }`}
            >
              {formatTime(s.time)}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function Summary({
  service,
  dateISO,
  time,
  staffName,
}: {
  service: Service;
  dateISO: string | null;
  time: string | null;
  staffName: string | null;
}) {
  return (
    <aside className="rounded-2xl bg-white shadow-sm ring-1 ring-slate-200 md:sticky md:top-20">
      <p className="border-b border-slate-200 px-4 py-3 text-sm font-semibold text-slate-900">Tu cita</p>
      <div className="space-y-2 p-4 text-sm text-slate-700">
        <p className="break-words font-semibold text-slate-900">{service.name}</p>
        <Row icon={<MoneyIcon width={16} height={16} />}>{formatColones(service.price)}</Row>
        <Row icon={<ClockIcon width={16} height={16} />}>{formatDuration(service.durationMin)}</Row>
        <Row icon={<CalendarIcon width={16} height={16} />}>
          {dateISO ? (
            <span className="first-letter:uppercase">
              {formatLongDate(fromISODate(dateISO))}
              {time ? `, ${formatTime(time)}` : ""}
            </span>
          ) : (
            <span className="text-slate-400">Elegí fecha y hora</span>
          )}
        </Row>
        {staffName && <Row icon={<UserIcon width={16} height={16} />}>{staffName}</Row>}
        <p className="pt-2 text-xs text-slate-500">Pagás en el local al recibir tu vehículo.</p>
      </div>
    </aside>
  );
}

function Row({ icon, children }: { icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-2">
      <span className="shrink-0 text-slate-400">{icon}</span>
      <span className="min-w-0 break-words tabular-nums">{children}</span>
    </div>
  );
}

function Confirmation({
  business,
  service,
  dateISO,
  time,
  staffName,
  form,
}: {
  business: Business;
  service: Service;
  dateISO: string;
  time: string;
  staffName: string | null;
  form: Form;
}) {
  const when = `${formatLongDate(fromISODate(dateISO))} a las ${formatTime(time)}`;
  const message =
    `¡Hola ${business.name}! Acabo de agendar *${service.name}* para el ${when}.\n` +
    `Nombre: ${form.name}\nVehículo: ${form.vehicle}${form.plate ? ` (${form.plate})` : ""}`;

  return (
    <main id="contenido" className="mx-auto w-full max-w-lg px-4 py-8">
      <div role="status" className="space-y-5 rounded-2xl bg-white p-5 text-center sm:p-6 shadow-sm ring-1 ring-slate-200">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
          <CheckIcon width={28} height={28} strokeWidth={2.5} />
        </div>
        <div className="space-y-1">
          <h1 className="text-xl font-bold text-balance text-slate-900">¡Listo, {form.name.split(" ")[0]}! Tu cita quedó agendada</h1>
          <p className="text-sm text-slate-600">
            Te vamos a confirmar por WhatsApp{form.email ? " y por correo" : ""}. Un día antes te mandamos un recordatorio.
          </p>
        </div>

        <dl className="divide-y divide-slate-100 rounded-xl bg-slate-50 text-left text-sm">
          {[
            ["Servicio", service.name],
            ["Cuándo", when.charAt(0).toUpperCase() + when.slice(1)],
            ["Duración", formatDuration(service.durationMin)],
            ["Precio", formatColones(service.price)],
            ...(staffName ? [["Profesional", staffName]] : []),
            ["Vehículo", `${form.vehicle}${form.plate ? ` · ${form.plate}` : ""}`],
            ["Dirección", `${business.address}, ${business.city}`],
          ].map(([k, v]) => (
            <div key={k} className="flex justify-between gap-4 px-4 py-2.5">
              <dt className="shrink-0 text-slate-500">{k}</dt>
              <dd className="min-w-0 break-words text-right font-medium tabular-nums text-slate-900">{v}</dd>
            </div>
          ))}
        </dl>

        <a
          href={whatsappLink(business.whatsapp, message)}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-center gap-2 rounded-full bg-[#25D366] py-3 font-semibold text-white hover:brightness-95"
        >
          <WhatsAppIcon /> Avisar por WhatsApp
        </a>
        <Link href={`/${business.slug}`} className="block text-sm font-medium text-cyan-800 hover:underline">
          Volver a {business.name}
        </Link>
      </div>
      <p className="mt-4 text-center text-xs text-slate-500">Modo demostración: esta cita no se guardó.</p>
    </main>
  );
}
