# Source inspection notes (2026-12-24)

This file records what was actually inspected before INTERMED was built, so
nothing is claimed that did not happen.

- **Aurora ZIP / handoff brief:** no ZIP, handoff brief, or Aurora workspace
  snapshot was present in the Arena workspace
  (`/home/user/singingcloudproject.github.io` contained only the Singing Cloud
  marketing site). A filesystem search for `*.zip`, `*aurora*`, `*rhino*`,
  `*handoff*` found nothing.
- **Original GitHub repository `rhinoplasty`:** checked read-only via the
  authenticated GitHub API as `singingcloudproject`.
  `GET repos/singingcloudproject/rhinoplasty` → **404 Not Found**, and no
  repository named `rhinoplasty` exists under that account. If Aurora lives
  under a different owner that this token cannot access, it was **not** copied.
- **Destination `singingcloudproject/intermed`:** checked before creation →
  404 (did not exist), so it was created new, private, with fresh git history.
  Aurora's `.git` was not carried over (none was available), and Aurora was
  not forked, pushed to, modified, renamed, or deleted.
- **Secrets / data:** no `.env` files, credentials, WhatsApp sessions, or
  patient records were copied (none were available). `.gitignore` blocks them.

## Consequence

INTERMED was built to the brief's description of Aurora — vanilla HTML/CSS/JS
frontend, Node backend, mobile layout, patients/appointments centred, manual
registration, profiles, daily reception schedule, editable appointments,
consent, notes, photo records, care templates, no facial simulation in the
main interface — **not** copied file-by-file from Aurora. If the real Aurora
snapshot becomes available, diff it against this tree and port any useful
workflows that are missing here; do not overwrite this repo blindly.
