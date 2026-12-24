# INTERMED · اینترمد

**سامانه فارسی مدیریت بیماران و نوبت‌های کلینیک** — برای پزشکان مستقل، دندان‌پزشکان و کلینیک‌های چندپزشک.

Persian-first healthcare CRM: patient registration and profiles, the daily
reception schedule, and editable appointments at the centre — plus consent
records, notes, clinical photo records, and care templates. No facial
simulation anywhere in the main interface or messaging.

## ⚠️ Prototype — read this first

- Data is stored **only in your browser's `localStorage`**. It is not a shared
  database, not secure authentication, and subscription status is a local
  preference only — **no real billing**.
- **Use test data only.** Do not enter real patient data into this build.
- Accounts/roles (doctor, administrator, receptionist, assistant), clinic
  membership & invitations, a shared database, weekly/monthly calendars,
  SMS/WhatsApp reminders and social integrations are **documented extension
  points** in [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) — not built yet.

![Prototype](https://img.shields.io/badge/status-prototype-orange)

## Run

```bash
npm start          # zero dependencies: Node built-ins only
# → http://localhost:4173  (PORT/HOST env vars supported)
```

Optional Aurora-ported backend (WhatsApp pairing + Groq cloud chat) — **off
by default**, needs Node ≥20, a real WhatsApp pairing and a server-side
`.env` (see `.env.example`); never commit `server/wa_auth/`:

```bash
npm install        # installs optionalDependencies (Baileys, qrcode)
npm run backend    # → :3001 WhatsApp/AI backend
npm run frontend   # → :8080 static app proxying /api/* to :3001
```

Or open `index.html` directly in a browser (the in-browser prototype works
from `file://`; the Node server is provided for serving/health checks).

## Test / syntax checks

```bash
npm test           # node:test smoke suite (locale parity, Jalali dates, workflow, server)
npm run check      # node --check on every JS file
```

Smoke workflow covered by tests: add a patient → book an appointment → it
appears on both the patient profile and the daily reception schedule.

## Structure

```
index.html          # fa / RTL single-page app (lang="fa" dir="rtl")
css/styles.css      # mobile-first RTL styles (logical properties)
js/i18n.js          # locale layer — fa (default) + en dictionaries, t() keys
js/core.js          # pure helpers: ISO↔Jalali display, phone/digit normalising, scheduling queries
js/store.js         # PROTOTYPE browser-local storage + test-data seeder
js/app.js           # UI: patients, profile, daily schedule, appointments, templates, settings
server.js           # Node built-ins static server + /api/health, /api/info, /api/whatsapp/status, /api/ai/chat
server/frontend.mjs # optional: static app on :8080 + /api proxy to :3001 (Aurora port)
server/whatsapp.mjs # optional: Baileys WhatsApp + Groq backend on :3001 (Aurora port, off by default)
manifest.webmanifest / sw.js / assets/  # PWA shell (adapted from Aurora)
tests/smoke.test.mjs
docs/ARCHITECTURE.md   # extension points: DB, accounts/RBAC, billing, calendars, reminders…
docs/SOURCE_NOTES.md   # what was inspected (Aurora ZIP / rhinoplasty repo) and what was not
```

## Language & dates

- Default UI is Persian, right-to-left; switch to English in تنظیمات/Settings
  (the locale layer flips `dir` to LTR). Stored patient text is never translated.
- Dates are stored as ISO (`YYYY-MM-DD`) for sorting, and displayed in Solar
  Hijri via `Intl.DateTimeFormat('fa-IR')`. The browser date picker is
  Gregorian — the UI labels it clearly (ورودی تاریخ میلادی است) instead of
  pretending it accepts Jalali input.
- Phone numbers and patient codes render LTR (`unicode-bidi: isolate`) so
  mixed-direction values stay legible. Persian/Arabic digits are normalised
  for validation and search.

## Origin

Adapted from the real Aurora snapshot (`aurora-source.zip` via Google Drive,
inspected 2026-12-24): its patient/appointment/template/photo/assistant
workflows and optional WhatsApp backend were ported into this Persian-first
RTL build, while the facial simulator and social share cards were
deliberately excluded. The interface mirrors Aurora's shell design
(Persian/RTL-adapted). See [docs/SOURCE_NOTES.md](docs/SOURCE_NOTES.md) for
the full ported/excluded list. No credentials, `.env` files, WhatsApp
sessions, or patient data were copied, and the original Aurora/`rhinoplasty`
repository was not modified.
