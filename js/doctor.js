/**
 * doctor.js — بوابة الطبيب بالتحقق المزدوج (Doctor Fixed OTP + Patient Dynamic OTP)
 */

let sessionPatient = null;
let draftMeds = [];

function renderDoctorHeader() {
  const doc = APP_STATE.active_doctor;
  document.getElementById('doc-name-specialty').textContent = `${doc.name} — ${doc.specialty}`;
  document.getElementById('doc-location-label').textContent = `${doc.governorate} | ${doc.facility_type}: ${doc.facility_name}`;
  const docOtpBadge = document.getElementById('doc-fixed-otp-badge');
  if (docOtpBadge) docOtpBadge.textContent = `كود الطبيب الثابت: ${doc.doctor_otp}`;

  const docOtpInput = document.getElementById('doctor-otp-input');
  if (docOtpInput && !docOtpInput.value) docOtpInput.value = doc.doctor_otp || '';

  document.getElementById('doc-gov-select').value = doc.governorate;
  document.getElementById('doc-facility-type').value = doc.facility_type;
  document.getElementById('doc-facility-name').value = doc.facility_name;
}

function renderConsultationWorkspace() {
  const workspace = document.getElementById('consultation-workspace');
  if (!sessionPatient) {
    workspace.style.display = 'none';
    return;
  }
  workspace.style.display = 'block';

  const doc = APP_STATE.active_doctor;
  document.getElementById('doc-critical-banner').innerHTML = `
    ${icon('alert')}
    <span>
      جلسة معاينة موثقة: (${escapeHtml(doc.name)} — كود ${escapeHtml(doc.doctor_otp)}) يعاين ملف (${escapeHtml(sessionPatient.full_name)}) |
      الحساسية: [${sessionPatient.allergies.length ? escapeHtml(sessionPatient.allergies.join('، ')) : 'لا توجد'}] |
      الأمراض المزمنة: [${sessionPatient.chronic_diseases.length ? escapeHtml(sessionPatient.chronic_diseases.join('، ')) : 'لا توجد'}]
    </span>
  `;

  const historyEl = document.getElementById('doc-patient-history');
  historyEl.innerHTML = sessionPatient.records.length ? sessionPatient.records.map(r => `
    <div class="card" style="margin-bottom:0.75rem;background:var(--bg-mist);padding:0.9rem;">
      <div style="display:flex;justify-content:space-between;gap:0.5rem;align-items:center;">
        <strong>${escapeHtml(r.title)}</strong>
        <span class="badge">${escapeHtml(r.type)}</span>
      </div>
      <div style="font-size:0.86rem;color:var(--text-secondary);margin:0.35rem 0;">${escapeHtml(r.details)}</div>
      <div style="font-size:0.8rem;color:var(--text-muted);">${escapeHtml(r.date)} — ${escapeHtml(r.facility)} (${escapeHtml(r.governorate)}) — ${escapeHtml(r.doctor)}</div>
    </div>
  `).join('') : '<p style="color:var(--text-muted);">لا توجد سجلات طبية سابقة لهذا المريض.</p>';

  renderDraftMedsList();
}

function renderSafetyWarningsForInput(medName) {
  const warnEl = document.getElementById('allergy-conflict-warning');
  if (!warnEl || !sessionPatient || typeof evaluateDrugSafety !== 'function') return [];
  const warnings = evaluateDrugSafety(medName, sessionPatient, draftMeds);
  if (!warnings.length) { warnEl.style.display = 'none'; warnEl.innerHTML = ''; return []; }
  warnEl.style.display = 'flex';
  warnEl.style.flexDirection = 'column';
  warnEl.style.alignItems = 'flex-start';
  warnEl.innerHTML = warnings.map(w => `
    <div style="display:flex;align-items:flex-start;gap:0.45rem;">
      ${icon('alert')}
      <div>
        <strong>${w.severity === 'high' ? '[خطير] ' : '[تحذير] '}${escapeHtml(w.title)}:</strong>
        <span>${escapeHtml(w.reason)}</span>
        ${w.alternative ? `<div style="font-size:0.84rem;margin-top:0.2rem;"><em>البديل الآمن: ${escapeHtml(w.alternative)}</em></div>` : ''}
      </div>
    </div>
  `).join('');
  return warnings;
}

function renderDraftMedsList() {
  const list = document.getElementById('rx-draft-meds');
  list.innerHTML = draftMeds.length ? draftMeds.map((m, i) => `
    <div class="switch-row">
      <div style="font-size:0.9rem;"><strong>${escapeHtml(m.name)}</strong> — ${escapeHtml(m.dosage)} (المنبه: ${escapeHtml(m.time)} | المدة: ${escapeHtml(m.duration)})</div>
      <button type="button" class="btn btn-danger btn-sm" onclick="removeDraftMed(${i})">إزالة</button>
    </div>
  `).join('') : '<p style="font-size:0.88rem;color:var(--text-muted);">لم يتم إدراج أدوية في الروشتة بعد.</p>';
}

function removeDraftMed(index) {
  draftMeds.splice(index, 1);
  renderDraftMedsList();
  renderSafetyWarningsForInput(document.getElementById('rx-med-name')?.value || '');
}

function closeActiveSession() {
  sessionPatient = null;
  draftMeds = [];
  const warnEl = document.getElementById('allergy-conflict-warning');
  if (warnEl) { warnEl.style.display = 'none'; warnEl.innerHTML = ''; }
  renderConsultationWorkspace();
  showToast('تم إغلاق جلسة المعاينة الحالية بأمان.');
}

function renderIssuedArchive() {
  const tbody = document.getElementById('issued-rx-tbody');
  tbody.innerHTML = APP_STATE.issued_prescriptions.map(rx => `
    <tr>
      <td><strong>${escapeHtml(rx.rx_number)}</strong></td>
      <td>${escapeHtml(rx.date)}</td>
      <td>${escapeHtml(rx.patient_name)}</td>
      <td>${escapeHtml(rx.governorate)} — ${escapeHtml(rx.facility)}</td>
      <td><strong>${escapeHtml(rx.diagnosis)}</strong><div style="font-size:0.84rem;color:var(--text-secondary);margin-top:0.2rem;">${escapeHtml(rx.medications)}</div></td>
      <td><span class="badge badge-success"><span class="status-dot"></span>${escapeHtml(rx.sync_status)}</span></td>
    </tr>
  `).join('');
}

function renderDoctorCredentials() {
  const doc = APP_STATE.active_doctor;
  document.getElementById('doc-credentials-box').innerHTML = `
    <div class="grid-3">
      <div class="card"><div class="card-title">1. كود OTP الثابت للطبيب</div><span class="badge badge-success bidi-ltr">${escapeHtml(doc.doctor_otp)}</span></div>
      <div class="card"><div class="card-title">2. شهادة التخرج</div><span class="badge badge-success"><span class="status-dot"></span>${escapeHtml(doc.documents.graduation_cert)}</span></div>
      <div class="card"><div class="card-title">3. كارنيه نقابة الأطباء</div><span class="badge badge-success"><span class="status-dot"></span>${escapeHtml(doc.documents.syndicate_card)}</span></div>
    </div>
  `;
}

window.renderPage = function () {
  renderDoctorHeader();
  renderConsultationWorkspace();
  renderIssuedArchive();
  renderDoctorCredentials();
};

document.addEventListener('DOMContentLoaded', () => {
  populateGovernorates(document.getElementById('doc-gov-select'));

  bootApp(() => {
    renderPage();

    // فتح الجلسة بـ Dual-OTP (كود الطبيب + كود المريض)
    document.getElementById('session-gate-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const doctorOtp = document.getElementById('doctor-otp-input').value.trim();
      const patientOtp = document.getElementById('otp-input').value.trim();
      const res = await apiRequest('open_session', { doctor_otp: doctorOtp, patient_otp: patientOtp });
      if (!res.ok) return showToast(res.message || 'تأكد من صحة الكودين');
      APP_STATE = res.data;
      sessionPatient = res.patient;
      draftMeds = [];
      renderPage();
      showToast(`تم توثيق المعاينة: ${res.doctor.name} دخل لملف ${sessionPatient.full_name} وسُجّلت في لوحة الإدارة.`);
    });

    document.getElementById('rx-med-name')?.addEventListener('input', (e) => renderSafetyWarningsForInput(e.target.value));

    document.getElementById('add-rx-med-btn')?.addEventListener('click', () => {
      const name = document.getElementById('rx-med-name').value.trim();
      const dosage = document.getElementById('rx-med-dosage').value.trim() || 'قرص كل 12 ساعة';
      const duration = document.getElementById('rx-med-duration').value.trim() || '7 أيام';
      const time = document.getElementById('rx-med-time').value || '09:00';
      if (!name) return showToast('اكتب اسم الدواء والتركيز أولاً.');

      const warnings = renderSafetyWarningsForInput(name);
      const highRisk = warnings.find(w => w.severity === 'high');
      if (highRisk && !confirm(`تحذير طبي خطير:\n${highRisk.title}\n${highRisk.reason}\n\nالبديل الآمن: ${highRisk.alternative || 'مراجعة الطبيب'}\n\nهل تريد تجاوز التحذير وإدراج الدواء؟`)) return;

      draftMeds.push({ name, dosage, duration, time });
      document.getElementById('rx-med-name').value = '';
      document.getElementById('rx-med-dosage').value = '';
      renderSafetyWarningsForInput('');
      renderDraftMedsList();
    });

    document.getElementById('issue-rx-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!sessionPatient) return showToast('افتح جلسة مريض أولاً.');
      const diagnosis = document.getElementById('rx-diagnosis').value.trim();
      if (!diagnosis || !draftMeds.length) return showToast('أدخل التشخيص وأدرج دواءً واحداً على الأقل.');
      const res = await apiRequest('issue_rx', { patient_id: sessionPatient.id, diagnosis, medications: draftMeds });
      if (res.ok) {
        APP_STATE = res.data;
        sessionPatient = APP_STATE.patients.find(p => p.id === sessionPatient.id);
        draftMeds = [];
        document.getElementById('rx-diagnosis').value = '';
        renderPage();
        showToast(`تم توقيع الروشتة (${res.rx_number}) وترحيلها لمحفظة المريض والترصد الوبائي لحظياً.`);
      }
    });

    document.getElementById('doctor-location-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const payload = {
        governorate: document.getElementById('doc-gov-select').value,
        facility_type: document.getElementById('doc-facility-type').value,
        facility_name: document.getElementById('doc-facility-name').value.trim()
      };
      const res = await apiRequest('update_doctor_location', payload);
      if (res.ok) { APP_STATE = res.data; renderPage(); showToast('تم تحديث المحافظة وجهة العمل بنجاح.'); }
    });
  });
});
