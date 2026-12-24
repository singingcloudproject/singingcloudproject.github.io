# INTERMED — architecture & next-phase extension points

> Status: **prototype**. Browser-local storage (`localStorage`, key `intermed:v1`),
> no server accounts, no shared database, no real billing, no real patient data.
> Everything below this line that is not already in the running app is a
> *documented extension point*, not implemented behaviour.

## What exists today

| Layer | Implementation |
|---|---|
| Frontend | Vanilla HTML/CSS/JS, no framework, no build step (`index.html`, `css/styles.css`, `js/*.js`) |
| Backend | `server.js` — Node built-ins only (`http`/`fs`/`path`): static hosting + `GET /api/health`, `GET /api/info`, `GET /api/whatsapp/status` (honest not-connected), `POST /api/ai/chat` (Groq via server env key only). Optional ported Aurora backend: `server/frontend.mjs` (:8080 static + `/api` proxy) and `server/whatsapp.mjs` (:3001 Baileys WhatsApp + Groq) — not started by default |
| Default locale | Persian (`fa`, `dir="rtl"`) via `js/i18n.js`; English dictionary ships alongside and flips to LTR. All visible strings go through `t(key)` / `data-i18n`; stored patient text is never translated |
| Dates | Stored/sorted as ISO `YYYY-MM-DD`. Display uses `Intl.DateTimeFormat('fa-IR')` (Solar Hijri). `<input type="date">` is a Gregorian picker and is labelled as such in the UI (`gregorianInputHint`) |
| Core product | Patients (manual registration, search, profiles), daily reception schedule, editable appointments, consent record, notes, photo records (clinical documentation), care templates |
| Storage | `js/store.js` → `localStorage`. Test-data seeder only; labelled prototype in UI |

Facial simulation is **not** in the main interface, navigation, or product
messaging. Photo records are for clinical documentation. If simulator code is
ever reintroduced from Aurora, keep it out of normal navigation entirely.

## Next phase — documented, not built

### 1. Shared database
Replace `js/store.js` with a repository layer talking to an API
(`GET/POST /api/patients`, …). Recommended first step: SQLite/Postgres via a
single `Repository` interface so the UI contract (`patients`, `appointments`,
`notes`, `photos`, `consent`, `templates`) stays unchanged. Keep ISO dates in
the DB; format Jalali only at display time. Add migrations, backups, and an
audit trail (`created_by`, `updated_by`, timestamps) before any real patient data.

### 2. Accounts, clinic membership, invitations, roles
- Individual username/password accounts (hashed with Argon2/bcrypt server-side;
  never in the browser), sessions or httpOnly cookies, password reset by email.
- Clinics have members: a user can belong to several clinics; a patient record
  belongs to exactly one clinic (tenant isolation on every query).
- Invitations: admin creates an invite (email + role + expiry token); accepting
  creates the membership — no open self-registration into a clinic.
- Server-enforced permissions (the browser hiding a button is *not* security):

  | Role | Patients | Daily schedule | Clinical notes/photos | Settings & members | Billing |
  |---|---|---|---|---|---|
  | doctor | view/edit own clinic patients | view/edit | full (own patients) | no | no |
  | administrator | full | full | full | full | full |
  | receptionist | create/edit demographics | full | no clinical notes | no | no |
  | assistant | limited, doctor-assigned | view assigned | limited | no | no |

  Enforce in API middleware per route, and re-check patient→clinic ownership.

### 3. Billing (prepared, not implemented)
`settings.plan` already distinguishes `monthly` / `annual` / `none` as a local
prototype preference. Real billing later: subscription record per clinic
(`plan`, `status`, `current_period_end`), payment-provider checkout/webhooks,
grace period + read-only downgrade on lapse. **No payment code in this prototype.**

### 4. Calendars
Daily reception schedule exists. Weekly/monthly calendars: reuse
`Core.appointmentsOnDate` generalised to a range query
(`appointmentsBetween(fromISO, toISO)`), group by ISO date, render Jalali
month labels via `Intl.DateTimeFormat('fa-IR', {month:'long', year:'numeric'})`.
Multiple doctors = colour/label per doctor, filter by doctor.

### 5. Treatment history & follow-ups
Add a `visits`/`treatments` collection per patient (dateISO, doctor, title,
notes, follow-up date, status) distinct from appointments; a follow-up creates
a task + optionally a reminder. Appointment → visit conversion on "done".

### 6. Photo/video galleries & medical documents
Photos today are downscaled data-URLs in localStorage (prototype only).
Production: upload to object storage with signed URLs, metadata table
(type: photo/video/document, caption, visit link, consent link), virus/type
validation, and retention/deletion policy. Consent documents attach here too.

### 7. Consent
Current consent is a local checkbox record — explicitly not a legal signature.
Production: versioned consent templates (per treatment type), signed capture
(signature image + timestamp + IP/device log), PDF rendering, revocable with
a revocation record. Link consent to specific treatments/photos.

### 8. Reminders: SMS / WhatsApp — draft now, direct sending optional
Already in the prototype UI: per-patient reminder drafting from care
templates (placeholders filled), with copy, `wa.me` and `sms:` links so the
clinic sends from its own app. Direct sending from the clinic number needs
the **optional Aurora-ported backend** (`server/whatsapp.mjs`, Baileys QR
pairing on :3001, proxied by `server/frontend.mjs` on :8080; run
`npm install && npm run backend` + `npm run frontend`, configure
`.env` server-side). It is **off by default**, untested against a real
pairing in this repo, and `server/wa_auth/` (session) is git-ignored —
never commit it or any credentials. Production still to do: reminder jobs
(appointment −24h, −2h), per-patient contact preference/opt-out, delivery
logs. The local **assistant** (`view-assistant`) searches records in-browser
only; its optional cloud mode calls `POST /api/ai/chat` on the server, which
uses `GROQ_API_KEY` from the server environment — the key is never stored in
the browser (photos are never sent).

### 9. Future social integrations
Outbound share/deep-links first (e.g. "send care instructions via WhatsApp"
using the patient's own number), then, only if the clinic asks, official APIs
with per-clinic tokens stored server-side encrypted. No scraping, no copied sessions.

## Security & privacy rules for every phase

- No credentials, `.env` files, WhatsApp sessions, or real patient data in git
  (see `.gitignore`).
- Test data only until auth + database + backups exist.
- Locale layer: add languages by adding a dictionary in `js/i18n.js`;
  keep keys in parity (enforced by `tests/smoke.test.mjs`).
