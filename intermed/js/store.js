/* INTERMED local store — PROTOTYPE ONLY.
   Everything lives in window.localStorage under one versioned key.
   This is NOT a shared database, NOT secure authentication and NOT
   suitable for real patient data. See docs/ARCHITECTURE.md. */
(function (global) {
  'use strict';
  var Core = global.IntermedCore;
  var KEY = 'intermed:v1';

  var BUILTIN_TEMPLATES = [
    { id: 'tpl-aftercare', builtin: true, key: 'aftercare',
      titleFa: 'مراقبت پس از درمان', bodyFa: 'استراحت کافی داشته باشید، داروی تجویزشده را طبق دستور مصرف کنید و در صورت تب، درد شدید یا خونریزی غیرعادی سریع با کلینیک تماس بگیرید.',
      titleEn: 'After-care', bodyEn: 'Rest well, take prescribed medication as directed, and contact the clinic promptly for fever, severe pain or unusual bleeding.' },
    { id: 'tpl-previsit', builtin: true, key: 'previsit',
      titleFa: 'آمادگی پیش از ویزیت', bodyFa: 'لطفاً مدارک پزشکی، لیست داروها و کارت شناسایی را همراه داشته باشید و ۱۰ دقیقه زودتر در پذیرش حاضر شوید.',
      titleEn: 'Before your visit', bodyEn: 'Please bring your medical documents, medication list and ID, and arrive 10 minutes early.' },
    { id: 'tpl-followup', builtin: true, key: 'followup',
      titleFa: 'پیگیری درمان', bodyFa: 'وضعیتتان را در روزهای آینده بررسی می‌کنیم؛ در صورت تغییر علائم یا پرسش، با کلینیک در تماس باشید.',
      titleEn: 'Follow-up', bodyEn: 'We will review your progress in the coming days; contact the clinic if symptoms change or you have questions.' }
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
      id: Core.makeId('pat'), code: 'IM-0001', name: 'بیمار تستی یک', phone: '09120000001',
      birthDate: '1990-05-17', gender: 'female', doctorOrClinic: 'کلینیک تستی',
      notes: [{ id: Core.makeId('note'), createdAt: today, text: 'یادداشت تستی — این رکورد واقعی نیست.' }],
      consent: null, photos: []
    };
    var p2 = {
      id: Core.makeId('pat'), code: 'IM-0002', name: 'بیمار تستی دو', phone: '09120000002',
      birthDate: '1985-11-02', gender: 'male', doctorOrClinic: 'کلینیک تستی',
      notes: [], consent: { given: true, dateISO: today, note: 'رضایت تستی (نمونه اولیه)' }, photos: []
    };
    data.patients = [p1, p2];
    data.appointments = [
      { id: Core.makeId('appt'), patientId: p1.id, dateISO: today, time: '09:30', title: 'ویزیت تستی', doctor: 'پزشک تستی', status: 'planned' },
      { id: Core.makeId('appt'), patientId: p2.id, dateISO: tomorrow, time: '11:00', title: 'پیگیری تستی', doctor: 'پزشک تستی', status: 'planned' }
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
