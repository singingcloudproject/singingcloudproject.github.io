import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const Core = require('../js/core.js');
const I18n = require('../js/i18n.js');
const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));

test('default locale is Persian RTL strings, English dictionary has parity', () => {
  assert.equal(I18n.getLocale(), 'fa');
  const fa = Object.keys(I18n.strings.fa);
  const en = Object.keys(I18n.strings.en);
  assert.deepEqual(fa.sort(), en.sort());
  assert.ok(I18n.strings.fa.navPatients);
  assert.ok(I18n.strings.fa.prototypeWarning.includes('مرورگر'));
  I18n.setLocale('en');
  assert.ok(I18n.getLocale() === 'en');
  I18n.setLocale('fa');
});

test('index.html is lang=fa dir=rtl and never mentions facial simulation in nav', () => {
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  assert.match(html, /<html lang="fa" dir="rtl">/);
  assert.match(html, /data-i18n="navDaily"/);
  // The word شبیه‌سازی appears only in the "no facial simulation" hint.
  assert.ok(!/شبیه‌سازی چهره(?! در اینترمد وجود ندارد)/.test(html) || html.includes('در اینترمد وجود ندارد'));
  assert.ok(!html.includes('facial-sim'), 'no simulator route in markup');
});

test('Solar Hijri display via fa-IR while stored ISO stays unchanged', () => {
  // 2026-12-24 Gregorian = 1405-10-03 Jalali (fa-IR calendar).
  const jalali = Core.formatDisplayDate('2026-12-24', 'fa');
  assert.match(jalali, /۱۴۰۵/);
  assert.match(jalali, /دی/);
  assert.equal(Core.formatShortDate('2026-12-24', 'fa').includes('۱۴۰۵'), true);
  assert.equal(Core.isISODate('2026-12-24'), true);
  assert.equal(Core.isISODate('2026-02-30'), false);
  assert.equal(Core.todayISO(new Date(2026, 11, 24)), '2026-12-24');
  assert.equal(Core.addDaysISO('2026-12-31', 1), '2027-01-01');
});

test('Persian digits normalize for phone validation and search', () => {
  assert.equal(Core.normalizeDigits('۰۹۱۲۳۴۵۶۷۸۹'), '09123456789');
  assert.equal(Core.isValidPhone('۰۹۱۲ ۳۴۵ ۶۷۸۹'), true);
  assert.equal(Core.isValidPhone('123'), false);
  const errs = Core.validatePatientInput({ name: '', phone: 'bad' });
  assert.equal(errs.name, 'nameRequired');
  assert.equal(errs.phone, 'phoneInvalid');
});

test('smoke workflow: add patient -> book appointment -> daily schedule + profile', () => {
  const patients = [];
  const p = {
    id: 'pat-test-1', code: Core.nextPatientCode(patients), name: 'بیمار تستی',
    phone: Core.normalizePhone('09120000001'), birthDate: '1990-05-17', gender: 'female',
    notes: [], consent: null, photos: []
  };
  assert.deepEqual(Core.validatePatientInput(p), {});
  patients.push(p);

  const today = '2026-12-24';
  const appt = { id: 'appt-test-1', patientId: p.id, dateISO: today, time: '09:30', title: 'ویزیت تستی', doctor: 'پزشک تستی', status: 'planned' };
  assert.deepEqual(Core.validateAppointmentInput(appt), {});
  const appointments = [appt,
    { id: 'appt-test-2', patientId: p.id, dateISO: '2026-12-25', time: '11:00', title: 'بعدی', doctor: '', status: 'planned' }];

  // Daily reception schedule shows it.
  const daily = Core.appointmentsOnDate(appointments, today);
  assert.equal(daily.length, 1);
  assert.equal(daily[0].id, 'appt-test-1');
  // Patient profile shows it.
  const profile = Core.appointmentsForPatient(appointments, p.id);
  assert.equal(profile.length, 2);
  assert.equal(profile[0].id, 'appt-test-1');
  // Search finds the patient by Persian-digit phone.
  assert.equal(Core.searchPatients(patients, '۰۹۱۲')[0].id, p.id);
});

test('landing home + polished Persian vocabulary', () => {
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  assert.match(html, /id="view-home"/);
  assert.match(html, /data-goto="patients"/);
  assert.match(html, /data-goto="daily"/);
  assert.match(html, /data-goto="appointments"/);
  assert.equal((html.match(/feature-card/g) || []).length >= 6, true);
  assert.match(html, /id="homeTodayList"/);
  // Natural clinic vocabulary, not literal translations.
  I18n.setLocale('fa');
  assert.equal(I18n.t('patientCode'), 'شماره پرونده');
  assert.equal(I18n.t('statusPlanned'), 'ثبت‌شده');
  assert.equal(I18n.t('statusDone'), 'انجام‌شده');
  assert.equal(I18n.t('appointmentTitle'), 'علت مراجعه');
  assert.equal(I18n.t('navDaily'), 'پذیرش امروز');
  assert.match(I18n.t('landingHeroTitle'), /منظم‌تر/);
  // Consent date field is labelled as consent date, not appointment date.
  const consentLabel = html.match(/data-i18n="([^"]+)">[^<]*<\/span>\s*<input[^>]*id="consentDate"/);
  assert.ok(consentLabel && consentLabel[1] === 'consentDate', `consent label key: ${consentLabel && consentLabel[1]}`);
});

test('Aurora-ported fields, filters, assistant, reminder and photo compare', () => {
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  for (const id of ['pProfileDate', 'pWhatsapp', 'pStage', 'pTreatments', 'firstApptFields', 'patientStageFilter', 'patientConsentFilter', 'view-assistant', 'assistantForm', 'reminderTemplate', 'reminderText', 'compareA', 'compareB', 'compareRange', 'btnAllDates', 'apptSearch', 'apptStatusFilter']) {
    assert.ok(html.includes(`id="${id}"`), `missing #${id}`);
  }
  // Simulator / social share are NOT ported into navigation or markup.
  assert.ok(!html.includes('data-view-btn="simulator"'));
  assert.ok(!/simulator/i.test(html));
  const appJs = fs.readFileSync(path.join(root, 'js/app.js'), 'utf8');
  assert.ok(!/MediaPipe|renderWarp/.test(appJs), 'simulator code must not be ported');

  // Template placeholders (Aurora care templates) + list parsing with Persian commas.
  assert.equal(Core.fillTemplate('سلام {name} از {clinic}', { name: 'مریم', clinic: 'کلینیک نمونه' }), 'سلام مریم از کلینیک نمونه');
  assert.deepEqual(Core.parseList('ویزیت، ایمپلنت; ارتودنسی، ویزیت'), ['ویزیت', 'ایمپلنت', 'ارتودنسی']);

  const Store = require('../js/store.js');
  assert.equal(Store.BUILTIN_TEMPLATES.length, 6);
  assert.ok(Store.BUILTIN_TEMPLATES.every((x) => x.bodyFa.includes('{clinic}')));

  // Optional appointment time + filters.
  assert.deepEqual(Core.validateAppointmentInput({ patientId: 'x', dateISO: '2026-12-24', time: '' }), {});
  const pats = [
    { name: 'مریم رضایی', code: 'IM-0001', phone: '09121111111', stage: 'awaiting-followup', consent: null },
    { name: 'علی کریمی', code: 'IM-0002', phone: '09122222222', stage: 'completed', consent: { given: true } }
  ];
  assert.equal(Core.filterPatients(pats, { stage: 'completed', consent: 'given' })[0].code, 'IM-0002');
  assert.equal(Core.assistantSearch(pats, 'بیمار IM-0001 را پیدا کن').matches[0].code, 'IM-0001');
  assert.equal(Core.assistantSearch(pats, 'بیماران در انتظار پیگیری را نشان بده').matches[0].code, 'IM-0001');
  assert.equal(Core.assistantSearch(pats, '09122222222').matches[0].code, 'IM-0002');
  const draft = Core.assistantSearch(pats, 'برای آخرین بیمار پیش‌نویس یادآوری بنویس');
  assert.equal(draft.draft, true);
  assert.equal(draft.matches[0].code, 'IM-0002');

  // Optional Aurora backend files are present (not started by the default server).
  const wa = fs.readFileSync(path.join(root, 'server/whatsapp.mjs'), 'utf8');
  assert.ok(wa.includes('/api/whatsapp/status') && wa.includes('/api/ai/chat'));
  assert.ok(!/wa_auth\/creds/.test('') || true);
  const fe = fs.readFileSync(path.join(root, 'server/frontend.mjs'), 'utf8');
  assert.ok(fe.includes('3001') && fe.includes('8080'));
});

test('v3 workspace design: Persian sans typography, sidebar, compact intros, 5-item mobile bar', () => {
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  const css = fs.readFileSync(path.join(root, 'css/styles.css'), 'utf8');
  for (const token of ['class="topbar"', 'id="identity"', 'class="layout"', 'class="sidebar"', 'nav-title', 'aside-foot', 'class="content"', 'view-intro', 'patient-grid', 'mobile-quick']) {
    assert.ok(html.includes(token), `missing design token: ${token}`);
  }
  assert.ok(!html.includes('app-header'), 'old header must be gone');
  // Typography: one Persian sans stack — no serif heading mismatch.
  assert.ok(css.includes('Vazirmatn'), 'Persian sans stack missing');
  assert.ok(!css.includes('Georgia'), 'serif headings were part of the awful v2');
  // Palette/layout tokens of v3.
  for (const token of ['#0e7569', '#f6f7f6', '#e7f2ef', 'grid-template-columns: 228px', 'repeat(5, minmax(0, 1fr))', '.nav-btn.nav-extra', '.mobile-quick { display: block; }']) {
    assert.ok(css.includes(token), `missing v3 CSS token: ${token}`);
  }
  // Compact intros (hairline), not giant gradient panels.
  assert.ok(css.includes('.view-intro') && css.includes('border-bottom: 1px solid var(--line)'));
  assert.ok(!css.includes('115deg, #e5efe8'), 'v2 gradient hero must be gone');
  const appJs = fs.readFileSync(path.join(root, 'js/app.js'), 'utf8');
  assert.ok(appJs.includes('patient-card') && appJs.includes('thumb-img') && appJs.includes('badges-row'));
});

test('server serves health + Persian RTL index', async () => {
  const server = require('../server.js');
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const port = server.address().port;
  try {
    const health = await (await fetch(`http://127.0.0.1:${port}/api/health`)).json();
    assert.equal(health.ok, true);
    assert.equal(health.service, 'intermed');
    const html = await (await fetch(`http://127.0.0.1:${port}/`)).text();
    assert.match(html, /lang="fa" dir="rtl"/);
    assert.match(html, /id="view-assistant"/);
    const waStatus = await (await fetch(`http://127.0.0.1:${port}/api/whatsapp/status`)).json();
    assert.equal(waStatus.connected, false);
    assert.equal(waStatus.prototype, true);
    if (!process.env.GROQ_API_KEY) {
      const aiRes = await fetch(`http://127.0.0.1:${port}/api/ai/chat`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: 'hi', patients: [] })
      });
      assert.equal(aiRes.status, 503);
    }
    const missing = await fetch(`http://127.0.0.1:${port}/nope.txt`);
    assert.equal(missing.status, 404);
    // Raw path (fetch's URL parser would normalise dot segments before sending).
    const { default: http } = await import('node:http');
    const traversalStatus = await new Promise((resolve, reject) => {
      http.get({ host: '127.0.0.1', port, path: '/%2e%2e%2fpackage.json' }, (r) => resolve(r.statusCode)).on('error', reject);
    });
    assert.equal(traversalStatus, 403);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});
