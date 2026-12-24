/* INTERMED core — pure helpers shared by the browser app and Node tests.
   No DOM, no storage, no network here. Machine-readable dates stay ISO
   (YYYY-MM-DD); Jalali/Solar Hijri is a display concern only. */
(function (global) {
  'use strict';

  var FA_DIGITS = '۰۱۲۳۴۵۶۷۸۹';
  var AR_DIGITS = '٠١٢٣٤٥٦٧٨٩';

  function normalizeDigits(value) {
    return String(value == null ? '' : value).replace(/[۰-۹]/g, function (d) {
      return String(FA_DIGITS.indexOf(d));
    }).replace(/[٠-٩]/g, function (d) {
      return String(AR_DIGITS.indexOf(d));
    });
  }

  function toISODateParts(date) {
    var y = date.getFullYear();
    var m = String(date.getMonth() + 1).padStart(2, '0');
    var d = String(date.getDate()).padStart(2, '0');
    return y + '-' + m + '-' + d;
  }

  function todayISO(now) {
    return toISODateParts(now || new Date());
  }

  function isISODate(value) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(String(value || ''))) return false;
    var parts = String(value).split('-').map(Number);
    var dt = new Date(parts[0], parts[1] - 1, parts[2]);
    return dt.getFullYear() === parts[0] && dt.getMonth() === parts[1] - 1 && dt.getDate() === parts[2];
  }

  function parseISODate(iso) {
    var p = String(iso).split('-').map(Number);
    return new Date(p[0], p[1] - 1, p[2]);
  }

  function addDaysISO(iso, days) {
    var dt = parseISODate(iso);
    dt.setDate(dt.getDate() + Number(days || 0));
    return toISODateParts(dt);
  }

  /* Display formatter. fa-IR uses the Solar Hijri (Jalali) calendar in
     browsers/Node with full ICU. The stored value is never changed. */
  function formatDisplayDate(iso, locale) {
    if (!isISODate(iso)) return String(iso || '—');
    var loc = locale === 'en' ? 'en-GB' : 'fa-IR';
    try {
      return new Intl.DateTimeFormat(loc, {
        weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
      }).format(parseISODate(iso));
    } catch (e) {
      return String(iso);
    }
  }

  function formatShortDate(iso, locale) {
    if (!isISODate(iso)) return String(iso || '—');
    var loc = locale === 'en' ? 'en-GB' : 'fa-IR';
    try {
      return new Intl.DateTimeFormat(loc, { year: 'numeric', month: '2-digit', day: '2-digit' }).format(parseISODate(iso));
    } catch (e) { return String(iso); }
  }

  function makeId(prefix) {
    return (prefix || 'id') + '-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 8);
  }

  function normalizePhone(raw) {
    return normalizeDigits(raw).replace(/[\s\-()]/g, '');
  }

  function isValidPhone(raw) {
    var p = normalizePhone(raw);
    // Iranian mobile (09xxxxxxxxx / +989xxxxxxxxx / 989xxxxxxxxx) or a generic intl number.
    return /^(\+98|98|0)?9\d{9}$/.test(p) || /^\+\d{10,15}$/.test(p);
  }

  function validatePatientInput(input) {
    var errors = {};
    if (!String((input && input.name) || '').trim()) errors.name = 'nameRequired';
    if (!String((input && input.phone) || '').trim()) errors.phone = 'phoneRequired';
    else if (!isValidPhone(input.phone)) errors.phone = 'phoneInvalid';
    if (input && input.birthDate && !isISODate(input.birthDate)) errors.birthDate = 'dateInvalid';
    return errors;
  }

  function validateAppointmentInput(input) {
    var errors = {};
    if (!input || !input.patientId) errors.patientId = 'patientRequired';
    if (!String((input && input.dateISO) || '').trim()) errors.dateISO = 'dateRequired';
    else if (!isISODate(input.dateISO)) errors.dateISO = 'dateInvalid';
    if (!String((input && input.time) || '').trim()) errors.time = 'timeRequired';
    else if (!/^\d{2}:\d{2}$/.test(input.time)) errors.time = 'timeInvalid';
    return errors;
  }

  function compareAppointments(a, b) {
    var ka = String(a.dateISO || '') + 'T' + String(a.time || '99:99');
    var kb = String(b.dateISO || '') + 'T' + String(b.time || '99:99');
    if (ka < kb) return -1;
    if (ka > kb) return 1;
    return 0;
  }

  function sortedAppointments(list) {
    return (list || []).slice().sort(compareAppointments);
  }

  function appointmentsOnDate(list, isoDate) {
    return sortedAppointments((list || []).filter(function (a) { return a.dateISO === isoDate; }));
  }

  function appointmentsForPatient(list, patientId) {
    return sortedAppointments((list || []).filter(function (a) { return a.patientId === patientId; }));
  }

  function searchPatients(patients, query) {
    var q = normalizeDigits(String(query || '').trim()).toLowerCase();
    if (!q) return (patients || []).slice();
    return (patients || []).filter(function (p) {
      var hay = normalizeDigits([p.name, p.phone, p.code].filter(Boolean).join(' ')).toLowerCase();
      return hay.indexOf(q) !== -1;
    });
  }

  function nextPatientCode(patients) {
    var max = 0;
    (patients || []).forEach(function (p) {
      var m = /(\d+)\s*$/.exec(normalizeDigits(p.code || ''));
      if (m) max = Math.max(max, parseInt(m[1], 10));
    });
    return 'IM-' + String(max + 1).padStart(4, '0');
  }

  var api = {
    normalizeDigits: normalizeDigits,
    normalizePhone: normalizePhone,
    isValidPhone: isValidPhone,
    isISODate: isISODate,
    todayISO: todayISO,
    addDaysISO: addDaysISO,
    formatDisplayDate: formatDisplayDate,
    formatShortDate: formatShortDate,
    makeId: makeId,
    validatePatientInput: validatePatientInput,
    validateAppointmentInput: validateAppointmentInput,
    compareAppointments: compareAppointments,
    sortedAppointments: sortedAppointments,
    appointmentsOnDate: appointmentsOnDate,
    appointmentsForPatient: appointmentsForPatient,
    searchPatients: searchPatients,
    nextPatientCode: nextPatientCode
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  global.IntermedCore = api;
})(typeof window !== 'undefined' ? window : globalThis);
