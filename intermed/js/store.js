/* INTERMED local store — PROTOTYPE ONLY.
   Everything lives in window.localStorage under one versioned key.
   This is NOT a shared database, NOT secure authentication and NOT
   suitable for real patient data. See docs/ARCHITECTURE.md. */
(function (global) {
  'use strict';
  var Core = global.IntermedCore;
  var KEY = 'intermed:v1';

  var BUILTIN_TEMPLATES = [
    { id: 'tpl-previsit', builtin: true, key: 'previsit',
      titleFa: 'دستورالعمل‌های پیش از درمان', bodyFa: 'سلام {name} عزیز، لطفاً برای تأیید دستورالعمل‌های پیش از درمان و جزئیات نوبت خود با {clinic} تماس بگیرید. کد پرونده شما: {code}.',
      titleEn: 'Before your treatment', bodyEn: 'Hello {name}, please contact {clinic} to confirm your pre-treatment instructions and appointment details. Your patient code is {code}.' },
    { id: 'tpl-consult-followup', builtin: true, key: 'consult-followup',
      titleFa: 'پیگیری پس از ویزیت', bodyFa: 'سلام {name} عزیز، از مراجعه شما به {clinic} سپاسگزاریم. اگر درباره نتیجه ویزیت خود پرسش یا نگرانی‌ای دارید، با ما در تماس باشید.',
      titleEn: 'After your consultation', bodyEn: 'Thank you for visiting {clinic}, {name}. Please contact us if you have any questions or concerns about your consultation.' },
    { id: 'tpl-aftercare-early', builtin: true, key: 'aftercare-early',
      titleFa: 'مراقبت روزهای اول پس از درمان', bodyFa: 'سلام {name} عزیز، لطفاً دستورالعمل‌های ارائه‌شده توسط پزشک خود را رعایت کنید. در صورت بروز هرگونه نگرانی، با {clinic} در تماس باشید.',
      titleEn: 'First days after treatment', bodyEn: 'Hello {name}, please follow the instructions provided by your clinician. Contact {clinic} if you have any concerns.' },
    { id: 'tpl-aftercare-mid', builtin: true, key: 'aftercare-mid',
      titleFa: 'مراقبت یک تا دو هفته پس از درمان', bodyFa: 'سلام {name} عزیز، این پیام پیگیری از طرف {clinic} است. لطفاً از وضعیت خود به ما اطلاع دهید و برای نوبت بعدی خود با ما هماهنگ کنید.',
      titleEn: 'One to two weeks after treatment', bodyEn: 'Hello {name}, this is a follow-up from {clinic}. Please let us know how you are doing and confirm your next appointment.' },
    { id: 'tpl-followup-later', builtin: true, key: 'followup-later',
      titleFa: 'پیگیری در ماه‌های بعد از درمان', bodyFa: 'سلام {name} عزیز، لطفاً برای تأیید نوبت پیگیری خود با {clinic} تماس بگیرید تا روند درمان شما بررسی شود.',
      titleEn: 'Later follow-up', bodyEn: 'Hello {name}, please contact {clinic} to confirm your follow-up appointment so we can review your progress.' },
    { id: 'tpl-redflags', builtin: true, key: 'redflags',
      titleFa: 'علائم هشدار — چه زمانی با کلینیک تماس بگیریم؟', bodyFa: 'سلام {name} عزیز، اگر درباره روند بهبودی خود نگران هستید با {clinic} تماس بگیرید. در شرایط اورژانسی، با اورژانس محل خود تماس بگیرید.',
      titleEn: 'Warning signs — when to call the clinic', bodyEn: 'Hello {name}, contact {clinic} if you are worried about your recovery. For a medical emergency, contact your local emergency services.' }
  ];

  function templateText(tpl, locale) {
    if (!tpl) return '';
    if (tpl.titleFa || tpl.bodyFa) {
      return locale === 'en'
        ? { title: tpl.titleEn || tpl.titleFa, body: tpl.bodyEn || tpl.bodyFa }
        : { title: tpl.titleFa, body: tpl.bodyFa };
    }
    return { title: tpl.title || '', body: tpl.body || '' };
  }

  function emptyData() {
    return {
      version: 1,
      patients: [],
      appointments: [],
      templates: [],
      settings: { clinicName: '', locale: 'fa', plan: 'none' }
    };
  }

  function load() {
    try {
      var raw = global.localStorage && global.localStorage.getItem(KEY);
      if (!raw) return emptyData();
      var parsed = JSON.parse(raw);
      var base = emptyData();
      base.patients = Array.isArray(parsed.patients) ? parsed.patients : [];
      base.appointments = Array.isArray(parsed.appointments) ? parsed.appointments : [];
      base.templates = Array.isArray(parsed.templates) ? parsed.templates : [];
      base.settings = Object.assign(base.settings, parsed.settings || {});
      base.patients.forEach(function (pt) {
        if (!pt.whatsapp) pt.whatsapp = pt.phone || '';
        if (!pt.profileDate) pt.profileDate = '';
        if (!pt.stage) pt.stage = '';
        if (!Array.isArray(pt.procedures)) pt.procedures = [];
        if (!Array.isArray(pt.photos)) pt.photos = [];
        if (!Array.isArray(pt.notes)) pt.notes = [];
        pt.photos.forEach(function (ph) { if (!ph.kind) ph.kind = 'during'; });
      });
      base.appointments.forEach(function (a) { if (a.time == null) a.time = ''; });
      return base;
    } catch (e) { return emptyData(); }
  }

  function save(data) {
    try {
      if (global.localStorage) global.localStorage.setItem(KEY, JSON.stringify(data));
    } catch (e) {
      // Quota / unavailable storage: keep the in-memory copy usable and let the UI surface errors if needed.
      if (global.console) console.warn('INTERMED local storage unavailable', e);
    }
  }

  function clear() {
    try { if (global.localStorage) global.localStorage.removeItem(KEY); } catch (e) {}
    return emptyData();
  }

  function seedTestData(data) {
    var today = Core.todayISO();
    var tomorrow = Core.addDaysISO(today, 1);
    var p1 = {
      id: Core.makeId('pat'), code: 'IM-0001', name: 'بیمار نمونه یک', phone: '09120000001', whatsapp: '09120000001',
      birthDate: '1990-05-17', gender: 'female', doctorOrClinic: 'کلینیک نمونه', profileDate: today, stage: 'awaiting-followup', procedures: ['ویزیت نمونه'],
      notes: [{ id: Core.makeId('note'), createdAt: today, text: 'این پرونده نمونه است و بیمار واقعی نیست.' }],
      consent: null, photos: []
    };
    var p2 = {
      id: Core.makeId('pat'), code: 'IM-0002', name: 'بیمار نمونه دو', phone: '09120000002', whatsapp: '09120000002',
      birthDate: '1985-11-02', gender: 'male', doctorOrClinic: 'کلینیک نمونه', profileDate: today, stage: 'first-visit', procedures: ['پیگیری نمونه'],
      notes: [], consent: { given: true, dateISO: today, note: 'رضایت نمونه (نسخه آزمایشی)' }, photos: []
    };
    data.patients = [p1, p2];
    data.appointments = [
      { id: Core.makeId('appt'), patientId: p1.id, dateISO: today, time: '09:30', title: 'ویزیت نمونه', doctor: 'پزشک نمونه', status: 'planned' },
      { id: Core.makeId('appt'), patientId: p2.id, dateISO: tomorrow, time: '11:00', title: 'پیگیری نمونه', doctor: 'پزشک نمونه', status: 'planned' }
    ];
    return data;
  }

  var api = {
    KEY: KEY, load: load, save: save, clear: clear, emptyData: emptyData,
    seedTestData: seedTestData, templateText: templateText, BUILTIN_TEMPLATES: BUILTIN_TEMPLATES
  };
  global.IntermedStore = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
