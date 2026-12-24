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
server.js           # Node built-ins static server + /api/health, /api/info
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

Built independently from the Aurora handoff brief's specification (vanilla
stack, mobile layout, patient/appointment workflows) — see
[docs/SOURCE_NOTES.md](docs/SOURCE_NOTES.md) for the exact inspection result.
No Aurora code, credentials, `.env` files, WhatsApp sessions, or patient
data were copied, and the original Aurora repository was not modified.
