/* INTERMED UI — vanilla JS. Patients + daily reception schedule are the
   centre of the product. No facial-simulation view exists in this build;
   photos are clinical documentation records only. */
(function () {
  'use strict';
  var Core = window.IntermedCore;
  var I18n = window.IntermedI18n;
  var Store = window.IntermedStore;
  var t = function (k, v) { return I18n.t(k, v); };

  var data = Store.load();
  I18n.setLocale(data.settings.locale || 'fa');
  var currentPatientId = null;
  var editingPatientId = null;
  var dailyDateISO = Core.todayISO();
  var dailyShowAll = false;

  function $(id) { return document.getElementById(id); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function locale() { return I18n.getLocale(); }
  function fmtNum(n) {
    try { return Number(n).toLocaleString(locale() === 'fa' ? 'fa-IR' : 'en-GB'); } catch (e) { return String(n); }
  }
  function fmtDate(iso) { return Core.formatDisplayDate(iso, locale()); }
  function persist() { Store.save(data); }
  function patientById(id) { return data.patients.filter(function (p) { return p.id === id; })[0] || null; }
  function genderText(g) {
    if (g === 'female') return t('genderFemale');
    if (g === 'male') return t('genderMale');
    if (g === 'other') return t('genderOther');
    return t('genderUnset');
  }
  function statusText(s) {
    if (s === 'done') return t('statusDone');
    if (s === 'cancelled') return t('statusCancelled');
    return t('statusPlanned');
  }
  function statusPill(s) {
    var cls = s === 'done' ? 'pill pill-done' : (s === 'cancelled' ? 'pill pill-cancelled' : 'pill');
    return '<span class="' + cls + '">' + esc(statusText(s)) + '</span>';
  }

  var toastTimer = null;
  function toast(msg) {
    var el = $('toast');
    el.textContent = msg;
    el.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.hidden = true; }, 3200);
  }

  function showView(name) {
    var map = { home: 'view-home', assistant: 'view-assistant', patients: 'view-patients', profile: 'view-profile', daily: 'view-daily', appointments: 'view-appointments', templates: 'view-templates', settings: 'view-settings' };
    Object.keys(map).forEach(function (k) { $(map[k]).classList.toggle('is-active', k === name); });
    var navName = name === 'profile' ? 'patients' : name;
    document.querySelectorAll('[data-view-btn]').forEach(function (b) {
      b.classList.toggle('is-active', b.getAttribute('data-view-btn') === navName);
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function stageText(key) {
    var map = { 'first-visit': 'stageFirstVisit', 'in-treatment': 'stageInTreatment', 'awaiting-followup': 'stageAwaitingFollowup', 'needs-followup': 'stageNeedsFollowup', 'completed': 'stageCompleted' };
    return key && map[key] ? t(map[key]) : (key || '');
  }

  function setFieldError(scope, field, key, isApt) {
    var sel = isApt ? '[data-error-for-apt="' + field + '"]' : '[data-error-for="' + field + '"]';
    var el = (scope || document).querySelector(sel);
    if (el) el.textContent = key ? t(key) : '';
  }
  function clearErrors(isApt) {
    var sel = isApt ? '[data-error-for-apt]' : '[data-error-for]';
    document.querySelectorAll(sel).forEach(function (el) { el.textContent = ''; });
  }

  /* ---------- Patients ---------- */
  function openPatientForm(patient) {
    var form = $('patientForm');
    form.hidden = false;
    editingPatientId = patient ? patient.id : null;
    $('patientFormTitle').textContent = patient ? t('editPatient') : t('addPatient');
    $('pName').value = patient ? patient.name || '' : '';
    $('pPhone').value = patient ? patient.phone || '' : '';
    $('pCode').value = patient ? patient.code || '' : Core.nextPatientCode(data.patients);
    $('pGender').value = patient ? patient.gender || '' : '';
    $('pBirthDate').value = patient ? patient.birthDate || '' : '';
    $('pDoctor').value = patient ? patient.doctorOrClinic || '' : (data.settings.clinicName || '');
    $('pWhatsapp').value = patient ? patient.whatsapp || '' : '';
    $('pStage').value = patient ? patient.stage || '' : '';
    $('pTreatments').value = patient ? (patient.procedures || []).join('، ') : '';
    $('pProfileDate').value = patient ? patient.profileDate || '' : Core.todayISO();
    $('firstApptFields').hidden = !!patient;
    $('pFirstApptDate').value = '';
    $('pFirstApptTime').value = '';
    $('pInitialNote').value = '';
    clearErrors(false);
    updateBirthDisplay();
    updateProfileDateDisplay();
    $('pName').focus();
  }
  function closePatientForm() { $('patientForm').hidden = true; editingPatientId = null; }

  function updateBirthDisplay() {
    var v = $('pBirthDate').value;
    $('pBirthDateDisplay').textContent = v && Core.isISODate(v)
      ? t('jalaliDisplay') + ': ' + fmtDate(v) + ' · ' + t('storedIso') + ': ' + v
      : '';
  }

  function updateProfileDateDisplay() {
    var v = $('pProfileDate').value;
    $('pProfileDateDisplay').textContent = v && Core.isISODate(v)
      ? t('jalaliDisplay') + ': ' + fmtDate(v) + ' · ' + t('storedIso') + ': ' + v
      : '';
  }

  function renderPatients() {
    var q = $('patientSearch').value || '';
    var list = Core.filterPatients(data.patients, {
      query: q,
      stage: $('patientStageFilter') ? $('patientStageFilter').value : '',
      consent: $('patientConsentFilter') ? $('patientConsentFilter').value : 'all'
    });
    if ($('patientCount')) $('patientCount').textContent = t('patientCount', { count: fmtNum(list.length) });
    var box = $('patientList');
    box.innerHTML = list.map(function (p) {
      var next = Core.appointmentsForPatient(data.appointments, p.id).filter(function (a) { return a.dateISO >= Core.todayISO() && a.status !== 'cancelled'; })[0];
      var latestPhoto = (p.photos && p.photos.length) ? p.photos[p.photos.length - 1].dataUrl : '';
      return '<article class="item patient-card">' +
        '<div class="patient-top"><div class="thumb">' + (latestPhoto ? '<img class="thumb-img" alt="" src="' + esc(latestPhoto) + '">' : '<span aria-hidden="true">♙</span>') + '</div>' +
        '<div><h3>' + esc(p.name) + '</h3><small class="bidi" dir="ltr">' + esc(p.code || '') + '</small></div></div>' +
        '<div class="badges-row">' +
        (p.procedures || []).slice(0, 2).map(function (x) { return '<span class="pill">' + esc(x) + '</span>'; }).join('') +
        ((p.procedures || []).length > 2 ? '<span class="pill">+' + esc(fmtNum(p.procedures.length - 2)) + '</span>' : '') +
        (p.stage ? '<span class="pill">' + esc(stageText(p.stage)) + '</span>' : '') +
        '<span class="pill ' + ((p.consent && p.consent.given) ? 'pill-done' : 'pill-rose') + '">' + esc((p.consent && p.consent.given) ? t('consentGiven') : t('consentNotGiven')) + '</span></div>' +
        '<p class="meta"><span class="bidi" dir="ltr">' + esc(p.phone || '') + '</span>' +
        (p.birthDate ? ' · ' + esc(fmtDate(p.birthDate)) : '') +
        (p.whatsapp ? ' · ' + esc(t('whatsappNumber')) + ': <span class="bidi" dir="ltr">' + esc(p.whatsapp) + '</span>' : '') + '</p>' +
        (next ? '<p class="meta">📅 ' + esc(fmtDate(next.dateISO)) + ' · <span class="bidi" dir="ltr">' + esc(next.time || '—') + '</span> · ' + esc(next.title || statusText(next.status)) + '</p>' : '') +
        '<div class="row-actions">' +
        '<button type="button" class="btn btn-primary" data-action="view-patient" data-id="' + esc(p.id) + '">' + esc(t('viewProfile')) + '</button>' +
        '<button type="button" class="btn" data-action="edit-patient" data-id="' + esc(p.id) + '">' + esc(t('edit')) + '</button>' +
        '</div></article>';
    }).join('');
    $('noPatients').hidden = list.length !== 0;
  }

  /* ---------- Appointments ---------- */
  function appointmentHTML(a, showPatient) {
    var p = patientById(a.patientId);
    var pname = p ? p.name : '—';
    return '<article class="item"><div>' +
      '<h3><span class="bidi" dir="ltr">' + esc(a.time || '—') + '</span> · ' + esc(a.title || statusText(a.status)) + '</h3>' +
      '<p>' + (showPatient ? '<strong>' + esc(pname) + '</strong> · ' : '') + esc(fmtDate(a.dateISO)) +
      ' <span class="bidi" dir="ltr">(' + esc(a.dateISO) + ')</span>' +
      (a.doctor ? ' · ' + esc(a.doctor) : '') + '</p></div>' +
      '<div class="row-actions">' + statusPill(a.status) +
      '<button type="button" class="btn" data-action="edit-appt" data-id="' + esc(a.id) + '">' + esc(t('edit')) + '</button>' +
      (a.status !== 'done' ? '<button type="button" class="btn" data-action="done-appt" data-id="' + esc(a.id) + '">' + esc(t('markDone')) + '</button>' : '') +
      (a.status !== 'cancelled' ? '<button type="button" class="btn" data-action="cancel-appt" data-id="' + esc(a.id) + '">' + esc(t('cancelAppointment')) + '</button>' : '') +
      '<button type="button" class="btn btn-danger" data-action="delete-appt" data-id="' + esc(a.id) + '">' + esc(t('delete')) + '</button>' +
      (p ? '<button type="button" class="btn btn-ghost" data-action="view-patient" data-id="' + esc(p.id) + '">' + esc(t('viewProfile')) + '</button>' : '') +
      '</div></article>';
  }

  function renderPatientSelect() {
    var sel = $('aPatient');
    var prev = sel.value;
    sel.innerHTML = '<option value="">' + esc(t('selectPatient')) + '</option>' +
      data.patients.map(function (p) {
        return '<option value="' + esc(p.id) + '">' + esc(p.name) + ' (' + esc(p.code || '') + ')</option>';
      }).join('');
    if (prev && patientById(prev)) sel.value = prev;
  }

  function renderAppointments() {
    renderPatientSelect();
    var today = Core.todayISO();
    var aq = $('apptSearch') ? $('apptSearch').value.trim() : '';
    var ast = $('apptStatusFilter') ? $('apptStatusFilter').value : 'all';
    var upcoming = Core.sortedAppointments(data.appointments.filter(function (a) {
      if (a.dateISO < today) return false;
      if (ast !== 'all' && a.status !== ast) return false;
      if (aq) {
        var pp = patientById(a.patientId);
        var hay = Core.normalizeDigits(pp ? (pp.name + ' ' + pp.code) : '').toLowerCase();
        if (hay.indexOf(Core.normalizeDigits(aq).toLowerCase()) === -1) return false;
      }
      return true;
    }));
    $('appointmentList').innerHTML = upcoming.map(function (a) { return appointmentHTML(a, true); }).join('');
    $('noAppointments').hidden = upcoming.length !== 0;
  }

  function renderDaily() {
    $('dailyDate').value = dailyDateISO;
    var list = dailyShowAll ? Core.sortedAppointments(data.appointments) : Core.appointmentsOnDate(data.appointments, dailyDateISO);
    $('dailyHeading').textContent = dailyShowAll
      ? t('allAppointments') + ' (' + fmtNum(list.length) + ')'
      : fmtDate(dailyDateISO) + '  ·  ' + dailyDateISO;
    $('dailyList').innerHTML = list.map(function (a) { return appointmentHTML(a, true); }).join('');
    $('noDaily').hidden = list.length !== 0;
  }

  function resetAppointmentForm() {
    $('aId').value = '';
    $('appointmentFormTitle').textContent = t('newAppointment');
    $('btnSaveAppointment').textContent = t('saveAppointment');
    $('aDate').value = Core.todayISO();
    $('aTime').value = '';
    $('aTitle').value = '';
    $('aDoctor').value = data.settings.clinicName || '';
    $('aStatus').value = 'planned';
    clearErrors(true);
    updateAptDateDisplay();
  }
  function updateAptDateDisplay() {
    var v = $('aDate').value;
    $('aDateDisplay').textContent = v && Core.isISODate(v)
      ? t('jalaliDisplay') + ': ' + fmtDate(v) : '';
  }

  /* ---------- Profile ---------- */
  function allTemplates() {
    return Store.BUILTIN_TEMPLATES.map(function (b) { return Store.templateText(b, locale()); })
      .concat(data.templates.map(function (c) { return { title: c.title, body: c.body, id: c.id, custom: true }; }));
  }
  function renderTemplates() {
    var list = allTemplates();
    $('templateList').innerHTML = list.map(function (tpl, i) {
      var builtin = i < Store.BUILTIN_TEMPLATES.length;
      return '<article class="item"><div><h3>' + esc(tpl.title) + (builtin ? ' <span class="pill">' + esc(t('builtin')) + '</span>' : '') + '</h3>' +
        '<p>' + esc(tpl.body) + '</p></div></article>';
    }).join('');
    $('noTemplates').hidden = list.length !== 0;
    var rsel = $('reminderTemplate');
    if (rsel) {
      var prevR = rsel.value;
      rsel.innerHTML = list.map(function (tpl, i) { return '<option value="' + i + '">' + esc(tpl.title) + '</option>'; }).join('');
      if (prevR !== '' && list[Number(prevR)]) rsel.value = prevR;
    }
    var pick = $('templateQuickPick');
    pick.innerHTML = '<option value="">' + esc(t('selectTemplate')) + '</option>' +
      list.map(function (tpl, i) { return '<option value="' + i + '">' + esc(tpl.title) + '</option>'; }).join('');
  }

  function kindText(k) {
    if (k === 'before') return t('kindBefore');
    if (k === 'after') return t('kindAfter');
    return t('kindDuring');
  }

  function renderCompare() {
    var p = patientById(currentPatientId);
    if (!p) return;
    var photos = p.photos || [];
    var aSel = $('compareA'), bSel = $('compareB');
    if (!aSel || !bSel) return;
    var prevA = aSel.value, prevB = bSel.value;
    function label(ph, i) { return (ph.caption || ph.name || ('#' + (i + 1))) + ' · ' + fmtDate(ph.createdAt); }
    aSel.innerHTML = photos.map(function (ph, i) { return '<option value="' + i + '">' + esc(label(ph, i)) + '</option>'; }).join('');
    bSel.innerHTML = photos.map(function (ph, i) { return '<option value="' + i + '">' + esc(label(ph, i)) + '</option>'; }).join('');
    if (photos.length >= 2) {
      aSel.value = prevA !== '' && photos[Number(prevA)] ? prevA : '0';
      bSel.value = (prevB !== '' && photos[Number(prevB)] && prevB !== aSel.value) ? prevB : String(photos.length - 1);
    }
    var show = photos.length >= 2;
    $('compareEmpty').hidden = show;
    $('photoCompare').style.display = show ? '' : 'none';
    $('compareRange').style.display = show ? '' : 'none';
    if (!show) { $('photoCompare').innerHTML = ''; return; }
    var a = photos[Number(aSel.value) || 0], b = photos[Number(bSel.value) || 0];
    var v = Number($('compareRange').value || 50);
    $('photoCompare').innerHTML =
      '<img alt="" src="' + esc(a.dataUrl || '') + '">' +
      '<img class="top" alt="" src="' + esc(b.dataUrl || '') + '" style="clip-path:inset(0 ' + (100 - v) + '% 0 0)">';
  }

  function renderProfile() {
    var p = patientById(currentPatientId);
    if (!p) return;
    $('profileName').textContent = p.name;
    $('profileMeta').innerHTML =
      '<div><dt>' + esc(t('patientCode')) + '</dt><dd class="bidi" dir="ltr">' + esc(p.code || '—') + '</dd></div>' +
      '<div><dt>' + esc(t('patientPhone')) + '</dt><dd class="bidi" dir="ltr">' + esc(p.phone || '—') + '</dd></div>' +
      '<div><dt>' + esc(t('whatsappNumber')) + '</dt><dd class="bidi" dir="ltr">' + esc(p.whatsapp || '—') + '</dd></div>' +
      '<div><dt>' + esc(t('profileDate')) + '</dt><dd>' + (p.profileDate ? esc(fmtDate(p.profileDate)) + ' <span class="bidi" dir="ltr">(' + esc(p.profileDate) + ')</span>' : esc(t('patientDateMissing'))) + '</dd></div>' +
      '<div><dt>' + esc(t('birthDate')) + '</dt><dd>' + (p.birthDate ? esc(fmtDate(p.birthDate)) + ' <span class="bidi" dir="ltr">(' + esc(p.birthDate) + ')</span>' : '—') + '</dd></div>' +
      '<div><dt>' + esc(t('gender')) + '</dt><dd>' + esc(genderText(p.gender)) + '</dd></div>' +
      '<div><dt>' + esc(t('doctorOrClinic')) + '</dt><dd>' + esc(p.doctorOrClinic || '—') + '</dd></div>' +
      '<div><dt>' + esc(t('followupStage')) + '</dt><dd>' + esc(p.stage ? stageText(p.stage) : '—') + '</dd></div>' +
      '<div><dt>' + esc(t('treatments')) + '</dt><dd>' + esc((p.procedures && p.procedures.length) ? p.procedures.join(' · ') : '—') + '</dd></div>';
    var appts = Core.appointmentsForPatient(data.appointments, p.id);
    $('profileAppointments').innerHTML = appts.map(function (a) { return appointmentHTML(a, false); }).join('');
    $('noProfileAppointments').hidden = appts.length !== 0;

    var notes = (p.notes || []).slice().reverse();
    $('notesList').innerHTML = notes.map(function (n) {
      return '<article class="item"><div><p>' + esc(n.text) + '</p><p class="meta">' + esc(fmtDate(n.createdAt)) + '</p></div></article>';
    }).join('');
    $('noNotes').hidden = notes.length !== 0;

    $('consentStatus').innerHTML = p.consent && p.consent.given
      ? '✅ <strong>' + esc(t('consentGiven')) + '</strong> · ' + esc(fmtDate(p.consent.dateISO)) +
        (p.consent.note ? ' — ' + esc(p.consent.note) : '')
      : '⚠️ ' + esc(t('consentNotGiven'));
    $('consentGiven').checked = !!(p.consent && p.consent.given);
    $('consentDate').value = (p.consent && p.consent.dateISO) || Core.todayISO();
    $('consentNote').value = (p.consent && p.consent.note) || '';

    var photos = p.photos || [];
    $('photoList').innerHTML = photos.map(function (ph) {
      return '<figure class="photo-card"><img alt="' + esc(ph.caption || '') + '" src="' + esc(ph.dataUrl || '') + '">' +
        '<figcaption class="photo-cap">' + esc(ph.caption || ph.name || '') + '<br><span class="kind">' + esc(kindText(ph.kind)) + '</span> · ' + esc(fmtDate(ph.createdAt)) + '<br>' +
        '<button type="button" class="btn btn-danger" data-action="remove-photo" data-id="' + esc(ph.id) + '">' + esc(t('removePhoto')) + '</button></figcaption></figure>';
    }).join('');
    $('noPhotos').hidden = photos.length !== 0;
    if (!$('photoDate').value) $('photoDate').value = Core.todayISO();
    renderCompare();
  }

  function renderStats() {
    var today = Core.todayISO();
    $('statToday').textContent = fmtNum(Core.appointmentsOnDate(data.appointments, today).length);
    $('statPatients').textContent = fmtNum(data.patients.length);
    $('statUpcoming').textContent = fmtNum(data.appointments.filter(function (a) { return a.dateISO >= today && a.status === 'planned'; }).length);
    if (data.settings.clinicName) document.title = data.settings.clinicName + ' · ' + t('appName');
    var identityEl = $('identity');
    if (identityEl) identityEl.textContent = [data.settings.clinicName || t('localWorkspace'), t('prototypeBadge')].filter(Boolean).join(' · ');
  }

  function renderHome() {
    var today = Core.todayISO();
    var dateEl = $('homeTodayDate');
    if (dateEl) dateEl.textContent = fmtDate(today);
    var list = Core.appointmentsOnDate(data.appointments, today);
    var box = $('homeTodayList');
    if (box) {
      box.innerHTML = list.map(function (a) {
        var p = patientById(a.patientId);
        return '<div class="home-appt"><div><span class="t bidi" dir="ltr">' + esc(a.time || '—') + '</span></div>' +
          '<div><span class="n">' + esc(p ? p.name : '—') + '</span>' +
          '<span class="r">' + esc(a.title || statusText(a.status)) + (a.doctor ? ' · ' + esc(a.doctor) : '') + '</span></div>' +
          statusPill(a.status) + '</div>';
      }).join('');
    }
    var empty = $('homeTodayEmpty');
    if (empty) empty.hidden = list.length !== 0;
  }

  function renderAll() {
    renderStats();
    renderHome();
    renderPatients();
    renderAppointments();
    renderDaily();
    renderTemplates();
    if (currentPatientId && patientById(currentPatientId)) renderProfile();
  }

  function openProfile(id) {
    currentPatientId = id;
    renderProfile();
    showView('profile');
  }

  /* ---------- Events ---------- */
  document.querySelectorAll('[data-view-btn]').forEach(function (b) {
    b.addEventListener('click', function () { showView(b.getAttribute('data-view-btn')); });
  });
  document.querySelectorAll('[data-goto]').forEach(function (b) {
    b.addEventListener('click', function () {
      var dest = b.getAttribute('data-goto');
      if (dest === 'appointments') resetAppointmentForm();
      showView(dest);
    });
  });

  $('btnNewPatient').addEventListener('click', function () { openPatientForm(null); });
  $('btnCancelPatient').addEventListener('click', closePatientForm);
  $('pBirthDate').addEventListener('change', updateBirthDisplay);
  $('pBirthDate').addEventListener('input', updateBirthDisplay);
  $('pProfileDate').addEventListener('change', updateProfileDateDisplay);
  $('pProfileDate').addEventListener('input', updateProfileDateDisplay);
  $('patientSearch').addEventListener('input', renderPatients);
  $('patientStageFilter').addEventListener('change', renderPatients);
  $('patientConsentFilter').addEventListener('change', renderPatients);

  $('patientForm').addEventListener('submit', function (ev) {
    ev.preventDefault();
    clearErrors(false);
    var input = {
      name: $('pName').value.trim(),
      phone: $('pPhone').value,
      birthDate: $('pBirthDate').value || ''
    };
    var errors = Core.validatePatientInput(input);
    Object.keys(errors).forEach(function (k) { setFieldError(document, k, errors[k], false); });
    if (Object.keys(errors).length) return;
    if ($('pProfileDate').value && !Core.isISODate($('pProfileDate').value)) { toast(t('dateInvalid')); $('pProfileDate').focus(); return; }
    var phone = Core.normalizePhone(input.phone);
    var code = $('pCode').value.trim() || Core.nextPatientCode(data.patients);
    if (editingPatientId) {
      var p = patientById(editingPatientId);
      p.name = input.name; p.phone = phone; p.code = code;
      p.gender = $('pGender').value; p.birthDate = input.birthDate; p.doctorOrClinic = $('pDoctor').value.trim();
      p.whatsapp = Core.normalizePhone($('pWhatsapp').value);
      p.stage = $('pStage').value;
      p.procedures = Core.parseList($('pTreatments').value);
      p.profileDate = $('pProfileDate').value || Core.todayISO();
      currentPatientId = p.id;
    } else {
      var np = {
        id: Core.makeId('pat'), name: input.name, phone: phone, code: code,
        gender: $('pGender').value, birthDate: input.birthDate, doctorOrClinic: $('pDoctor').value.trim(),
        whatsapp: Core.normalizePhone($('pWhatsapp').value), stage: $('pStage').value,
        procedures: Core.parseList($('pTreatments').value), profileDate: $('pProfileDate').value || Core.todayISO(),
        notes: [], consent: null, photos: []
      };
      var noteText = $('pInitialNote').value.trim();
      if (noteText) np.notes.push({ id: Core.makeId('note'), createdAt: Core.todayISO(), text: noteText });
      data.patients.push(np);
      currentPatientId = np.id;
    }
    if (!editingPatientId) {
      clearErrors(false);
      var faDate = $('pFirstApptDate').value, faTime = $('pFirstApptTime').value;
      if (faTime && !faDate) { setFieldError(document, 'firstAppt', 'apptDateBeforeTime', false); $('pFirstApptDate').focus(); return; }
      if (faDate && !Core.isISODate(faDate)) { setFieldError(document, 'firstAppt', 'dateInvalid', false); return; }
      if (faDate) data.appointments.push({ id: Core.makeId('appt'), patientId: currentPatientId, dateISO: faDate, time: faTime || '', title: '', doctor: $('pDoctor').value.trim(), status: 'planned' });
    }
    persist();
    closePatientForm();
    renderAll();
    toast(t('patientSaved'));
    if (currentPatientId) openProfile(currentPatientId);
  });

  $('btnBackToPatients').addEventListener('click', function () { renderPatients(); showView('patients'); });
  $('btnEditPatient').addEventListener('click', function () {
    var p = patientById(currentPatientId); if (!p) return;
    showView('patients'); openPatientForm(p);
  });
  $('btnDeletePatient').addEventListener('click', function () {
    var p = patientById(currentPatientId); if (!p) return;
    if (!window.confirm(t('confirmDeletePatient'))) return;
    data.patients = data.patients.filter(function (x) { return x.id !== p.id; });
    data.appointments = data.appointments.filter(function (a) { return a.patientId !== p.id; });
    currentPatientId = null;
    persist(); renderAll(); showView('patients'); toast(t('patientDeletedMsg'));
  });
  $('btnBookForPatient').addEventListener('click', function () {
    showView('appointments');
    resetAppointmentForm();
    $('aPatient').value = currentPatientId || '';
    var p = patientById(currentPatientId);
    if (p && p.doctorOrClinic) $('aDoctor').value = p.doctorOrClinic;
    $('aPatient').focus();
  });

  $('templateQuickPick').addEventListener('change', function () {
    var v = this.value;
    if (v === '') return;
    var tpl = allTemplates()[Number(v)];
    if (!tpl) return;
    var ta = $('noteText');
    ta.value = (ta.value.trim() ? ta.value.trim() + '\n\n' : '') + tpl.title + '\n' + tpl.body;
    ta.focus();
  });

  function reminderFields(p) {
    return {
      name: p.name, code: p.code || '',
      procedure: (p.procedures && p.procedures.length) ? p.procedures.join('، ') : '',
      stage: stageText(p.stage), clinic: data.settings.clinicName || t('appName')
    };
  }
  function updateReminderLinks() {
    var p = patientById(currentPatientId);
    var digits = p ? Core.normalizeDigits(p.whatsapp || p.phone || '').replace(/[^0-9]/g, '') : '';
    if (digits.indexOf('0') === 0) digits = '98' + digits.slice(1);
    var text = encodeURIComponent($('reminderText').value || '');
    $('reminderWaLink').href = (digits && text) ? 'https://wa.me/' + digits + '?text=' + text : '#';
    $('reminderSmsLink').href = digits ? 'sms:+' + digits + (text ? '?body=' + text : '') : '#';
  }
  function generateReminder() {
    var p = patientById(currentPatientId);
    if (!p) return;
    var all = allTemplates();
    var tpl = all[Number($('reminderTemplate').value || 0)] || all[0];
    if (!tpl) return;
    $('reminderText').value = Core.fillTemplate(tpl.body, reminderFields(p));
    updateReminderLinks();
  }
  $('btnGenReminder').addEventListener('click', generateReminder);
  $('reminderText').addEventListener('input', updateReminderLinks);
  $('btnCopyReminder').addEventListener('click', function () {
    var txt = $('reminderText').value;
    if (!txt.trim()) { toast(t('reminderText')); $('reminderText').focus(); return; }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(txt).then(function () { toast(t('reminderCopy')); }).catch(function () { toast(t('notePlaceholder')); });
    } else { $('reminderText').select(); document.execCommand('copy'); toast(t('reminderCopy')); }
  });

  $('btnAddNote').addEventListener('click', function () {
    var p = patientById(currentPatientId); if (!p) return;
    var text = $('noteText').value.trim();
    if (!text) { $('noteText').focus(); return; }
    p.notes = p.notes || [];
    p.notes.push({ id: Core.makeId('note'), createdAt: Core.todayISO(), text: text });
    $('noteText').value = '';
    persist(); renderProfile(); toast(t('noteSaved'));
  });

  $('btnRecordConsent').addEventListener('click', function () {
    var p = patientById(currentPatientId); if (!p) return;
    if (!$('consentGiven').checked) { toast(t('consentConfirm')); $('consentGiven').focus(); return; }
    var d = $('consentDate').value || Core.todayISO();
    if (!Core.isISODate(d)) { toast(t('dateInvalid')); return; }
    p.consent = { given: true, dateISO: d, note: $('consentNote').value.trim() };
    persist(); renderProfile(); toast(t('consentSaved'));
  });

  $('btnAddPhoto').addEventListener('click', function () {
    var p = patientById(currentPatientId); if (!p) return;
    var file = $('photoFile').files && $('photoFile').files[0];
    if (!file) { $('photoFile').focus(); return; }
    var reader = new FileReader();
    reader.onload = function () {
      var img = new Image();
      img.onload = function () {
        // Downscale before local storage so a single photo cannot blow the quota.
        var max = 900;
        var scale = Math.min(1, max / Math.max(img.width, img.height));
        var canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));
        canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
        p.photos = p.photos || [];
        p.photos.push({
          id: Core.makeId('photo'), name: file.name, caption: $('photoCaption').value.trim(),
          dataUrl: canvas.toDataURL('image/jpeg', 0.82),
          createdAt: ($('photoDate').value && Core.isISODate($('photoDate').value)) ? $('photoDate').value : Core.todayISO(),
          kind: $('photoKind').value || 'during'
        });
        $('photoCaption').value = ''; $('photoFile').value = ''; $('photoDate').value = Core.todayISO();
        persist(); renderProfile(); toast(t('photoSaved'));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });

  $('compareA').addEventListener('change', renderCompare);
  $('compareB').addEventListener('change', renderCompare);
  $('compareRange').addEventListener('input', renderCompare);

  /* Appointment form */
  $('aDate').addEventListener('change', updateAptDateDisplay);
  $('aDate').addEventListener('input', updateAptDateDisplay);
  $('btnCancelAppointmentEdit').addEventListener('click', function () { resetAppointmentForm(); renderPatientSelect(); });
  $('appointmentForm').addEventListener('submit', function (ev) {
    ev.preventDefault();
    clearErrors(true);
    var input = { patientId: $('aPatient').value, dateISO: $('aDate').value, time: $('aTime').value };
    var errors = Core.validateAppointmentInput(input);
    if (!input.dateISO) errors.dateISO = 'dateRequired';
    Object.keys(errors).forEach(function (k) { setFieldError(document, k, errors[k], true); });
    if (Object.keys(errors).length) return;
    var id = $('aId').value;
    var payload = {
      patientId: input.patientId, dateISO: input.dateISO, time: input.time,
      title: $('aTitle').value.trim(), doctor: $('aDoctor').value.trim(), status: $('aStatus').value
    };
    if (id) {
      var existing = data.appointments.filter(function (a) { return a.id === id; })[0];
      if (existing) Object.assign(existing, payload);
    } else {
      payload.id = Core.makeId('appt');
      data.appointments.push(payload);
    }
    dailyDateISO = payload.dateISO;
    persist();
    resetAppointmentForm();
    renderAll();
    toast(t('appointmentSaved'));
  });

  function startEditAppointment(id) {
    var a = data.appointments.filter(function (x) { return x.id === id; })[0];
    if (!a) return;
    showView('appointments');
    renderPatientSelect();
    $('aId').value = a.id;
    $('aPatient').value = a.patientId;
    $('aDate').value = a.dateISO;
    $('aTime').value = a.time;
    $('aTitle').value = a.title || '';
    $('aDoctor').value = a.doctor || '';
    $('aStatus').value = a.status || 'planned';
    $('appointmentFormTitle').textContent = t('editAppointment');
    updateAptDateDisplay();
    $('aTitle').focus();
  }

  if ($('apptSearch')) $('apptSearch').addEventListener('input', renderAppointments);
  if ($('apptStatusFilter')) $('apptStatusFilter').addEventListener('change', renderAppointments);
  if ($('btnClearApptFilters')) $('btnClearApptFilters').addEventListener('click', function () {
    $('apptSearch').value = ''; $('apptStatusFilter').value = 'all'; renderAppointments();
  });

  /* Daily controls */
  $('dailyDate').addEventListener('change', function () {
    if (Core.isISODate(this.value)) { dailyDateISO = this.value; dailyShowAll = false; renderDaily(); }
  });
  $('btnToday').addEventListener('click', function () { dailyDateISO = Core.todayISO(); dailyShowAll = false; renderDaily(); });
  if ($('btnAllDates')) $('btnAllDates').addEventListener('click', function () { dailyShowAll = true; renderDaily(); });
  $('btnPrevDay').addEventListener('click', function () { dailyDateISO = Core.addDaysISO(dailyDateISO, -1); dailyShowAll = false; renderDaily(); });
  $('btnNextDay').addEventListener('click', function () { dailyDateISO = Core.addDaysISO(dailyDateISO, 1); dailyShowAll = false; renderDaily(); });

  /* Delegated actions for patient/appointment/photo buttons in rendered lists */
  document.addEventListener('click', function (ev) {
    var btn = ev.target.closest ? ev.target.closest('[data-action]') : null;
    if (!btn) return;
    var action = btn.getAttribute('data-action');
    var id = btn.getAttribute('data-id');
    if (action === 'view-patient') { openProfile(id); return; }
    if (action === 'draft-patient') { openProfile(id); generateReminder(); var rt = $('reminderText'); if (rt) rt.scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }
    if (action === 'edit-patient') { var p = patientById(id); if (p) { openPatientForm(p); $('patientForm').scrollIntoView({ behavior: 'smooth' }); } return; }
    if (action === 'edit-appt') { startEditAppointment(id); return; }
    if (action === 'remove-photo') {
      var pat = patientById(currentPatientId); if (!pat) return;
      pat.photos = (pat.photos || []).filter(function (ph) { return ph.id !== id; });
      persist(); renderProfile(); return;
    }
    var a = data.appointments.filter(function (x) { return x.id === id; })[0];
    if (!a) return;
    if (action === 'done-appt') a.status = 'done';
    else if (action === 'cancel-appt') { a.status = 'cancelled'; toast(t('appointmentCancelledMsg')); }
    else if (action === 'delete-appt') {
      if (!window.confirm(t('deleteAppointment') + '?')) return;
      data.appointments = data.appointments.filter(function (x) { return x.id !== id; });
      persist(); renderAll(); toast(t('appointmentDeletedMsg')); return;
    } else return;
    persist(); renderAll();
  });

  /* Templates */
  $('templateForm').addEventListener('submit', function (ev) {
    ev.preventDefault();
    var title = $('tplTitle').value.trim();
    var body = $('tplBody').value.trim();
    if (!title || !body) return;
    data.templates.push({ id: Core.makeId('tpl'), title: title, body: body });
    $('tplTitle').value = ''; $('tplBody').value = '';
    persist(); renderTemplates(); toast(t('templateSaved'));
  });

  /* Assistant — local engine in-browser; cloud only via optional backend */
  var assistantHistory = [];
  function renderAssistantLog() {
    var log = $('assistantLog');
    if (!log) return;
    if (!assistantHistory.length) {
      log.innerHTML = '<div class="bubble">' + esc(t('assistantEmptyTry')) + '</div>';
      return;
    }
    log.innerHTML = assistantHistory.map(function (m) {
      var html = '<div class="bubble' + (m.mine ? ' mine' : '') + '">' + esc(m.text) + '</div>';
      if (m.codes && m.codes.length) {
        html += '<div class="assistant-results">' + m.codes.map(function (id) {
          var p = patientById(id);
          if (!p) return '';
          return '<article class="item"><div><h3>' + esc(p.name) + ' <span class="pill bidi" dir="ltr">' + esc(p.code || '') + '</span></h3>' +
            '<p class="meta">' + esc(p.stage ? stageText(p.stage) : '') + ((p.procedures && p.procedures.length) ? ' · ' + esc(p.procedures.join(' · ')) : '') +
            ' · <span class="bidi" dir="ltr">' + esc(p.phone || '') + '</span></p></div>' +
            '<div class="row-actions"><button type="button" class="btn btn-primary" data-action="view-patient" data-id="' + esc(p.id) + '">' + esc(t('viewProfile')) + '</button>' +
            '<button type="button" class="btn" data-action="draft-patient" data-id="' + esc(p.id) + '">' + esc(t('reminderGenerate')) + '</button></div></article>';
        }).join('') + '</div>';
      }
      return html;
    }).join('');
    log.scrollTop = log.scrollHeight;
  }
  function cloudChat(prompt, matches) {
    var summaries = (matches || []).slice(0, 30).map(function (p) {
      return { code: p.code, name: p.name, phone: p.phone, whatsapp: p.whatsapp, stage: p.stage, procedures: p.procedures || [], consent: !!(p.consent && p.consent.given) };
    });
    return fetch('/api/ai/chat', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ prompt: prompt, patients: summaries })
    }).then(function (r) { return r.ok ? r.json() : null; }).then(function (j) { return j && j.reply ? j.reply : null; });
  }
  async function askAssistant(q) {
    q = (q || '').trim();
    if (!q) return;
    assistantHistory.push({ mine: true, text: q });
    var entry = { mine: false, text: '', codes: [] };
    assistantHistory.push(entry);
    renderAssistantLog();
    var scope = $('assistantScope') ? $('assistantScope').value : 'records';
    if (scope === 'general') {
      entry.text = t('assistantGeneralLocal');
      if (data.settings.cloudAi) {
        try { var gc = await cloudChat(q, []); if (gc) entry.text = gc; } catch (e) {}
      }
    } else {
      var r = Core.assistantSearch(data.patients, q);
      entry.codes = r.matches.slice(0, 50).map(function (p) { return p.id; });
      if (!r.matches.length) entry.text = t('assistantNoMatch');
      else if (r.draft && r.matches.length === 1) {
        var tpl = allTemplates()[0];
        entry.text = t('assistantDraftLabel') + '\n' + (tpl ? Core.fillTemplate(tpl.body, reminderFields(r.matches[0])) : '');
      } else entry.text = t('assistantFound', { count: fmtNum(r.matches.length) });
      if (data.settings.cloudAi && r.matches.length) {
        try { var cc = await cloudChat(q, r.matches); if (cc) entry.text += '\n\n' + t('cloudSuggestionLabel') + ' ' + cc; } catch (e) {}
      }
    }
    renderAssistantLog();
  }
  $('assistantForm').addEventListener('submit', function (ev) {
    ev.preventDefault();
    var inp = $('assistantText');
    askAssistant(inp.value);
    inp.value = '';
  });

  /* Settings */
  $('sLocale').value = locale();
  $('sClinic').value = data.settings.clinicName || '';
  $('sPlan').value = data.settings.plan || 'none';
  if ($('sCloudAi')) $('sCloudAi').checked = !!data.settings.cloudAi;
  $('settingsForm').addEventListener('submit', function (ev) {
    ev.preventDefault();
    data.settings.locale = $('sLocale').value;
    data.settings.clinicName = $('sClinic').value.trim();
    data.settings.plan = $('sPlan').value;
    data.settings.cloudAi = $('sCloudAi') ? $('sCloudAi').checked : false;
    persist();
    I18n.setLocale(data.settings.locale);
    I18n.applyTranslations(document);
    resetAppointmentForm();
    renderAll();
    toast(t('settingsSaved'));
  });

  $('btnSeed').addEventListener('click', function () {
    data = Store.seedTestData(data);
    persist();
    dailyDateISO = Core.todayISO();
    renderAll();
    toast(t('testDataLoaded'));
  });
  $('btnClear').addEventListener('click', function () {
    if (!window.confirm(t('clearConfirm'))) return;
    data = Store.clear();
    currentPatientId = null;
    I18n.setLocale('fa');
    I18n.applyTranslations(document);
    closePatientForm(); resetAppointmentForm();
    $('sLocale').value = 'fa'; $('sClinic').value = ''; $('sPlan').value = 'none';
    if ($('sCloudAi')) $('sCloudAi').checked = false;
    assistantHistory = []; renderAssistantLog();
    renderAll();
    toast(t('dataCleared'));
  });

  /* Init */
  (function initQuickPrompts() {
    var box = $('assistantQuick');
    if (!box) return;
    ['quick1', 'quick2', 'quick3', 'quick4'].forEach(function (k) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'btn';
      b.setAttribute('data-i18n', k);
      b.textContent = t(k);
      b.addEventListener('click', function () { askAssistant(t(k)); });
      box.appendChild(b);
    });
  })();
  I18n.applyTranslations(document);
  resetAppointmentForm();
  renderAll();
  showView('home');
})();
