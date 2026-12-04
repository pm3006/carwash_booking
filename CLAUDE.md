# Plan del proyecto: App de citas para detallado automotriz (Costa Rica)

> Documento de contexto para continuar el desarrollo en otra conversación.
> Fecha: noviembre 2026.

---

## 1. Resumen de la idea

Una aplicación web para que **detalladores de carros y motos** en Costa Rica administren sus citas, servicios y clientes, con integración a **WhatsApp** como canal principal de contacto.

- **Problema:** hoy la mayoría maneja todo por WhatsApp a mano; se cruzan horarios, se olvidan citas y no hay un catálogo claro de precios.
- **Solución:** cada detallador tiene su propia página de reservas (catálogo, precios, fotos, horarios libres) y un bot de WhatsApp que dirige al cliente a esa página y confirma/recuerda las citas automáticamente.
- **Objetivo del negocio:** generar **ingresos en colones** de forma recurrente, priorizando **muchos clientes a precio bajo** sobre pocos clientes a precio alto.

### Contexto del nicho
- Lavado simple: ₡5.000 – ₡8.000.
- Lavado con detallado: ₡30.000 – ₡40.000.
- Cerámico / full detallado: ₡150.000 – ₡300.000.
- Un detallador típico hace **mínimo 2 servicios por día** (~40–60 citas al mes).
- Ya existe acceso a un grupo grande de detalladores, y hay un par de primeros clientes interesados.
- **Cliente piloto clave:** Chaggy Clean (enfocado en motos, con mucha visibilidad). Su retroalimentación y recomendación pueden arrastrar al resto del grupo.

---

## 2. Modelo de precios (se cobra en COLONES)

### Plan Gratis
- **Primer mes:** completamente gratis y **sin límite de citas**, para que el detallador se acostumbre a la app.
- **Desde el segundo mes:** gratis hasta **12 citas al mes**.
- Al pasar de 12 citas en el mes, se le pide pasar al Plan Pro.
- Nota: con ~2 servicios diarios, prácticamente todos llegan al límite en la primera semana del segundo mes. En la práctica, el plan gratis funciona como **prueba**, y eso es intencional.

### Plan Pro: ₡6.000 – ₡9.000 al mes (precio objetivo ~₡8.000)
- Citas ilimitadas.
- Bot de WhatsApp con link de reservas.
- Recordatorios automáticos por WhatsApp.
- Catálogo de servicios con precios y fotos.
- Página propia de reservas.
- Flujo de respaldo para agendar completamente por WhatsApp (ver sección 4).

### Plan Taller (futuro): ₡15.000 – ₡20.000 al mes
- Varios trabajadores con agenda individual.
- Reportes de ingresos y servicios.

### Reglas comerciales
- **Sin comisión por cita.** En este nicho no gusta que les quiten un porcentaje; una mensualidad fija se siente más justa.
- **Primeros 5–10 clientes del grupo:** 2–3 meses gratis a cambio de retroalimentación y permiso para usarlos como referencia.
- **Precio de fundador:** quienes entren primero mantienen el precio bajo para siempre (genera urgencia).
- **Argumento de venta:** con un solo lavado de ₡30.000 pagan casi cuatro meses de la app; evitar perder una cita de cerámico paga la app por años.
- El precio del Pro debe ser tan bajo que no valga la pena "hacer trampa" agendando por fuera.

### Proyección simple
- 50 detalladores × ₡8.000 = **₡400.000 al mes**.

---

## 3. Costos operativos (se pagan en DÓLARES)

Los servicios de infraestructura cobran en dólares; se cubren con el salario en dólares, sin necesidad de cambiar moneda.

| Servicio | Uso | Plan inicial | Plan pago aprox. |
|---|---|---|---|
| Supabase | Base de datos PostgreSQL, autenticación, API | Gratis | ~$25/mes |
| Vercel | Hosting del frontend (Next.js) | Gratis | ~$20/mes |
| WhatsApp Business API (Meta) | Mensajes automáticos | Pago por mensaje | Ver abajo |
| Correo transaccional | Confirmaciones gratis | Plan gratis (ej. Resend) | — |

### WhatsApp Business API (Meta)
> ⚠️ **Verificar precios actuales en la página oficial de Meta antes de lanzar.** Los valores siguientes son aproximados.

- Costa Rica cae en la región **"Resto de Latinoamérica"**.
- Mensaje de **utilidad** (confirmaciones, recordatorios, "tu carro está listo"): ~**$0.0113**.
- Mensaje de **marketing** (promociones, descuentos, invitaciones a volver): ~**$0.0740** (casi 7 veces más caro).
- Posible cambio reciente: cobro también de mensajes de servicio dentro de conversaciones abiertas. **Confirmar.**
- Cada mensaje automático debe ser una **plantilla aprobada por Meta**, que le asigna la categoría.
- **Regla de oro:** nunca meter frases promocionales en recordatorios o confirmaciones ("aprovechá 10% en tu próximo cerámico"), porque Meta puede reclasificarlos como marketing.

### Costo estimado por cita (flujo con link)
- ~2–3 mensajes de utilidad por cita → ~$0.03 por cita.
- Detallador con 60 citas/mes → ~$2 al mes en WhatsApp.
- Con un Pro de ₡8.000 (~$18) queda buen margen.

---

## 4. Flujo de reservas (prioridad: lo más económico)

### Flujo principal: link (barato)
1. El cliente escribe al WhatsApp del detallador.
2. El bot responde con saludo personalizado:
   *"¡Hola! Bienvenido a [Nombre del negocio]. Para ver nuestros servicios, precios y agendar tu cita, entrá aquí: [link]"*
3. El cliente abre la página de reservas: ve catálogo, fotos, precios y horarios libres, y agenda.
4. Se envía **confirmación por correo (gratis)** y **por WhatsApp** (utilidad).
5. **Recordatorio** por WhatsApp el día anterior (utilidad).

→ Total: ~2–3 mensajes de pago por cita.

### Flujo de respaldo: todo por WhatsApp (más caro)
- En el mensaje de bienvenida: *"Si preferís agendar por aquí, respondé 2"*.
- Pensado para clientes que no quieren abrir links (gente mayor o que desconfía de enlaces).
- Opción A: menú automático corto por WhatsApp (cuesta más mensajes).
- Opción B (más barata): avisar al detallador para que atienda ese caso en persona.
- Se puede limitar este flujo al Plan Pro para cubrir el costo extra.

### Diferenciador clave
La app **administra el WhatsApp del detallador**: cualquier cita que entre por WhatsApp queda registrada en el sistema. Eso evita que se agenden citas por fuera y es lo que más valoran.

---

## 5. Stack técnico

- **Frontend:** Next.js (web app responsive / PWA, funciona en cualquier celular sin tiendas de apps), alojado en **Vercel**.
- **Backend / Base de datos:** **Supabase** (PostgreSQL + Auth + API + Row Level Security para separar datos de cada detallador).
- **WhatsApp:** WhatsApp Business Cloud API de Meta (webhooks para mensajes entrantes, plantillas para salientes).
- **Correo:** servicio transaccional con plan gratis (ej. Resend).
- **Pagos de suscripción en colones:** SINPE Móvil (manual al inicio) y luego una pasarela local que acepte colones.

### Modelo de datos inicial (borrador)
- `negocios` — detallador: nombre, slug del link, descripción, teléfono de WhatsApp, logo, foto de portada, saludo personalizado, dirección, ubicación (lat/lng para Waze y Google Maps), redes sociales (Instagram, Facebook), plan, fecha de inicio.
- `categorias` — agrupan servicios en la página pública (ej. Lavado, Detallado, Pulido, Cerámico, Extras), con orden.
- `servicios` — categoría, nombre, descripción, precio (₡), duración, fotos, tipo de vehículo (carro/moto), activo.
- `profesionales` — trabajadores del negocio (nombre, foto, especialidad). Opcional: con uno solo se oculta el paso "Profesional".
- `horarios` — disponibilidad semanal y bloqueos por negocio (y luego por profesional).
- `clientes` — nombre, teléfono, correo, vehículo(s).
- `citas` — negocio, cliente, servicio, profesional (opcional), fecha/hora, vehículo (tipo, marca/modelo, placa), notas, estado (pendiente, confirmada, completada, cancelada), canal (link / WhatsApp).
- `mensajes_whatsapp` — registro de mensajes enviados y su categoría, para controlar costos.
- `suscripciones` — plan, estado, conteo de citas del mes, fecha de pago.

### Lógica de planes
- Contar citas por negocio por mes calendario.
- Mes 1 desde el registro: sin límite.
- Desde el mes 2: al llegar a 12 citas en Plan Gratis, avisar al detallador y bloquear nuevas reservas (o permitir una gracia corta) hasta que pase a Pro.
- Marcar clientes "fundadores" con precio congelado.

---

## 6. Alcance del MVP

### Incluido
- [ ] Registro e inicio de sesión del detallador.
- [ ] Configuración del negocio: nombre, logo, saludo, servicios con precios y fotos.
- [ ] Configuración de horarios disponibles.
- [ ] Página pública de reservas por negocio (`/[slug]`).
- [ ] Panel del detallador con agenda del día/semana.
- [ ] Confirmación por correo.
- [ ] Bot de WhatsApp: saludo con link + confirmación + recordatorio.
- [ ] Conteo de citas y límite del plan gratis.

### Para después
- Flujo completo de agendado por WhatsApp.
- Plan Taller con varios trabajadores.
- Reportes de ingresos.
- Cobro automático de suscripciones.
- Historial por vehículo (ej. fecha del último cerámico).

---

## 7. Plan de arranque

1. **Maqueta primero:** mostrar diseño de la página de reservas y del panel a Chaggy Clean y a los primeros clientes antes de programar todo.
2. Construir el MVP con el flujo de link (sin WhatsApp completo).
3. Piloto con Chaggy Clean y los primeros clientes, gratis 2–3 meses a cambio de retroalimentación.
4. Ajustar según lo que pidan.
5. Abrir al grupo con precio de fundador.
6. Medir: citas por negocio, mensajes de WhatsApp enviados y costo real por cita.

---

## 8. Preguntas abiertas

- Precio final del Pro: ¿₡6.000, ₡8.000 o ₡9.000?
- ¿Qué pasa exactamente al llegar a 12 citas: bloqueo total o periodo de gracia?
- ¿Cómo se cobra la suscripción al inicio (SINPE manual vs. pasarela)?
- ¿Un número de WhatsApp por detallador (el suyo propio) o uno central?
- Nombre de la app.

---

## 9. Referencia de diseño (página pública)

Inspiración: páginas de reserva tipo AgendaPro (ej. una barbería en Cartago). Tomamos la **estructura**, no su marca ni su diseño exacto.

**Perfil del negocio (`/[slug]`):**
- Portada + logo + nombre + descripción ("Leer más") + íconos de Instagram/Facebook.
- Tarjeta lateral: mapa, dirección, botones **Waze** y **Google Maps** (en CR se usa mucho Waze), teléfono, botón de **WhatsApp**, "Ver horario" y profesionales.
- Catálogo: buscador "¿Qué servicio buscás?", filtro **Carro / Moto**, categorías (lista lateral en compu, chips en celular) y acordeones con los servicios (precio ₡, duración, botón "Agendar").

**Flujo de reserva (`/[slug]/reservar/[servicio]`):**
1. **Fecha y hora:** tira de días (días cerrados deshabilitados), horas agrupadas por Mañana / Tarde, aviso "Las horas disponibles podrían agotarse".
2. **Profesional:** "Cualquiera disponible" o uno específico (se omite si el negocio tiene uno solo).
3. **Tus datos:** nombre, teléfono (+506), correo (opcional), vehículo (marca/modelo y placa), notas.
4. **Confirmación:** resumen de la cita y botón para escribir por WhatsApp.
- Resumen lateral fijo: servicio, precio ₡, fecha, hora, duración.
- Todo **mobile-first**: la mayoría de clientes llega desde el celular vía WhatsApp.

**Mensaje automático de WhatsApp (referencia):**
El negocio de referencia responde en WhatsApp con un solo mensaje que trae: el link de reservas, el horario por día y la lista de precios, con emojis para que se lea fácil. Ejemplo adaptado:
```
¡Hola! Bienvenido a [Nombre del negocio] 🚗🏍️
Ahora podés reservar tu cita en este enlace:
[link]

⏰ Nuestro horario:
• Lunes a viernes: 8 a. m. a 5 p. m.
• Sábados: 8 a. m. a 2 p. m.

💰 Precios:
• Lavado completo: ₡9.000
• Detallado completo: ₡40.000
• Cerámico 1 año: ₡150.000
```
- **Idea clave (ahorro):** ese mensaje se puede configurar **gratis** como "Mensaje de bienvenida" en la app **WhatsApp Business** del detallador, sin usar la API de Meta. La app solo tiene que **generarlo** (desde el panel, con horario y precios actuales) y ofrecer un botón **"Copiar mensaje"**.
- La API de Meta (pagada) queda para lo que sí necesita automatización: confirmaciones, recordatorios y registrar las citas que entran por WhatsApp.

---

## 10. Fases de construcción

> **Plan vivo:** las fases, el diseño y el modelo de datos se van ajustando conforme avanzamos y según la retroalimentación de los primeros clientes. Actualizar esta sección al terminar o cambiar cada fase.

Cada fase termina funcionando, probada en `localhost`, con commit y deploy en Vercel.

| Fase | Qué incluye | Estado |
|---|---|---|
| **1A. Maqueta: página pública** | Perfil del negocio + catálogo + flujo de reserva con datos falsos (`/demo`). | Lista para revisión: `/demo` y `/demo/reservar/[servicio]` (falta retroalimentación de Chaggy Clean) |
| **1B. Maqueta: panel del detallador** | Agenda del día/semana, estados de citas, servicios y horarios, y generador del mensaje de bienvenida de WhatsApp con botón "Copiar" (datos falsos). | Pendiente |
| **2. Base de datos** | Tablas de la sección 5, relaciones, RLS por negocio, datos de prueba. | SQL listo y probado: `supabase/migrations/` + `supabase/seed.sql` (tablas en inglés). Reservas públicas solo vía `create_booking()` / `get_busy_ranges()`. Falta aplicarlo en Supabase |
| **3. Login del detallador** | Registro/inicio de sesión con Supabase Auth, `/panel` protegido. | Pendiente |
| **4. Configuración del negocio** | Perfil, logo/portada (Supabase Storage), categorías, servicios, profesionales, horarios. | Pendiente |
| **5. Reservas reales** | Página pública conectada a Supabase, cálculo de horas libres, evitar doble reserva. | Pendiente |
| **6. Agenda del panel** | Ver, confirmar, completar y cancelar citas. | Pendiente |
| **7. Correo de confirmación** | Resend (plan gratis). | Pendiente |
| **8. Límites del plan** | Conteo de citas por mes, mes 1 ilimitado, límite de 12 en Plan Gratis. | Pendiente |
| **9. WhatsApp** | API de Meta: confirmación + recordatorio (plantillas de utilidad) y registro de citas que entran por WhatsApp. El saludo con link ya queda cubierto gratis desde la Fase 1B/4. | Pendiente |

---

@AGENTS.md

## Reglas de trabajo
- Idioma del código: inglés. Textos visibles al usuario: español de Costa Rica.
- Moneda en la interfaz: colones (₡).
- Stack: Next.js (App Router) + TypeScript + Tailwind + Supabase.
- Antes de cambios grandes, proponer un plan y esperar aprobación.
- Trabajar en pasos pequeños; cada paso debe quedar funcionando.
- Nunca subir llaves ni contraseñas al repositorio (usar .env.local).