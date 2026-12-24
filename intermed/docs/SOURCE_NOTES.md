# Source inspection notes

Updated 2026-12-24 after the Aurora ZIP was made available via Google Drive.

## Aurora ZIP (authoritative snapshot used)

- Found on the user's Google Drive as `aurora-source.zip` (29,937 bytes,
  modified 2026-12-24), downloaded read-only through the Drive connector and
  extracted only under `/tmp` for inspection. It was not committed to git.
- Contents (16 files): `app/index.html`, `app/main.js` (50 KB single-file
  vanilla app), `app/styles/shell.css`, `app/manifest.webmanifest`,
  `app/sw.js`, `app/icon-*.png`, `server/frontend.mjs`, `server/static.mjs`,
  `server/whatsapp.mjs`, `package.json`, `.env.example`, `.gitignore`.
- The ZIP contains **no** `.git` history, no `.env` (placeholder example only),
  no WhatsApp auth/session files, and no patient/browser data — matching the
  handoff brief (`INTERMED-HANDOFF.md`).

## Original GitHub repository `rhinoplasty`

- Re-checked read-only via the authenticated GitHub API as
  `singingcloudproject`: `GET repos/singingcloudproject/rhinoplasty` → **404**.
  The owner/URL from the handoff were not verified, and no accessible
  `rhinoplasty` repo exists under this account, so there is no second
  version to conflict with the ZIP. The ZIP + handoff were therefore used as
  the foundation, per the user's instruction.
- Aurora / `rhinoplasty` was never pushed to, modified, renamed, or deleted.

## What was ported from Aurora into INTERMED

Kept and reworked into the Persian-first RTL build (locale layer, landing
page, Jalali display, tests):

- Patient registry with search, **profile date**, phone + separate WhatsApp
  number, procedures/services, follow-up **stage**, consent, notes, deletion.
- Patient-linked **appointments** (date, optional time, reason, status),
  daily reception agenda with previous/today/next/**all dates**, status and
  patient search filters; optional first appointment captured at registration.
- Patient **filters** on the board (stage, consent) and result count.
- **Care templates** based on Aurora's six message sections with
  `{name} {code} {procedure} {stage} {clinic}` placeholders, filled per patient.
- Clinical **photo records** with type (before/during/after), date and caption,
  plus side-by-side **drag comparison** of two record photos.
- **Reminder drafting**: template-filled message per patient with copy,
  `wa.me` and `sms:` links (no session/credentials involved).
- **Local assistant**: in-browser patient search (name/code/phone/stage/consent,
  Persian or English) and reminder drafting, with optional cloud answers via
  the server (`/api/ai/chat`, key from server env only).
- **PWA shell**: adapted manifest (INTERMED, fa/RTL), service worker, icons.
- **Visual design**: mirrors Aurora's shell (`app/styles/shell.css`) as
  faithfully as a Persian RTL UI allows — `#FAF8F6` paper, white topbar,
  216px sidebar with status foot, Aurora teal `#185f53`, Georgia/Tahoma
  serif headings, pale-gradient hero bands, pill badges, six-column mobile
  bottom bar, and Aurora-style `<dialog>` modals for patient/appointment
  entry. Like Aurora there is no landing/home view: the app opens on the
  Patients board. Only direction (RTL mirroring), logical CSS properties,
  Jalali dates and the Persian strings differ from Aurora. (Earlier
  Persian-adapted themes and a landing page were removed after user
  feedback that they did not look like Aurora.)
- **Optional backend** (`server/whatsapp.mjs`, Baileys + Groq, from Aurora,
  plus a cleaned-up `server/frontend.mjs` static+proxy server on :8080):
  not started by the default `npm start`; requires `npm install`, a real
  WhatsApp pairing, and a server-side `.env`. `server/wa_auth/` is git-ignored.

## What was deliberately NOT ported

- **Facial simulator** (MediaPipe/Canvas warping, `simulator`/`controls`/
  `renderWarp` code and its landmark/filter tables): excluded entirely —
  not in navigation, markup, or product messaging. Photo comparison here is
  plain before/during/after documentation only.
- **Social share cards** and consent-gated public sharing: excluded from the
  main interface (documented as a future, separately-consented feature).
- Aurora's cosmetic-procedure catalogues (rhinoplasty/blepharoplasty/… filter
  sets) were generalised to free-text services and follow-up stages suitable
  for doctors, dentists, and multi-doctor clinics.

## Earlier build

INTERMED was first built from the handoff brief alone (before the ZIP was
available). This adaptation replaces that placeholder foundation with the real
Aurora workflows above, while preserving the Persian RTL interface, landing
page, locale layer, and test suite developed in the earlier turns.
