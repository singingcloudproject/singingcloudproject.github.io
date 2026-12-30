# Omran Pardaz Maad static site

This repository is the finished static website for the road construction company **شرکت عمران پرداز ماد** (Omran Pardaz Maad). It is served by GitHub Pages at [https://omranpardazmaad.ir](https://omranpardazmaad.ir).

The site is plain HTML, CSS, and JavaScript. `index.html` is the entry page. Fonts, styles, scripts, photos, and videos all load from this repository.

## Update contact details

Edit `site-config.js`. The page reads that file for the company name, phone number, WhatsApp number, city, province, street address, founding year, and founder details.

- `phone` and `whatsapp` are digits only, with a leading `0`. Keep them as separate fields.
- Visitor-facing numbers are converted to Persian digits automatically.
- `address` stays hidden on the page while it still contains the placeholder `[نشانی]`.

`index.html` also contains fallback phone, WhatsApp, and structured-data values. After changing contact details in `site-config.js`, update those matching values in `index.html` so the page stays consistent before JavaScript runs.

## Update photos and videos

Replace a file in `images/` or `videos/` with a new file of the same name, or change the path in `site-config.js` and in `index.html`.

Current media:

- `images/hero.jpg` — hero photo, about 1600 px wide, landscape
- `images/project-1.jpg` through `images/project-16.jpg` — gallery photos, about 1000 px wide
- `images/service-milling.jpg`, `images/service-texture.jpg`, `images/service-rental.jpg` — service photos
- `images/video-1-poster.jpg` and `images/video-2-poster.jpg` — video poster frames
- `videos/video-1.mp4` and `videos/video-2.mp4` — compressed H.264 MP4

Commit the updated files to `main`. GitHub Pages republishes the site from the repository root.

## Hosting

GitHub Pages publishes this repository from the `main` branch, folder `/`. The `CNAME` file sets the custom domain to `omranpardazmaad.ir`. The empty `.nojekyll` file tells Pages to serve the files as-is.
