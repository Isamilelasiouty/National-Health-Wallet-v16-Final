/**
 * shared.js — النوافذ المترجمة بالكامل (عربي / إنجليزي) + نافذة بطاقة الطبيب التفاعلية
 */

const EGYPT_GOVERNORATES = [
  'القاهرة', 'الجيزة', 'الإسكندرية', 'الدقهلية', 'البحر الأحمر', 'البحيرة',
  'الفيوم', 'الغربية', 'الإسماعيلية', 'المنوفية', 'المنيا', 'القليوبية',
  'الوادي الجديد', 'السويس', 'أسوان', 'أسيوط', 'بني سويف', 'بورسعيد',
  'دمياط', 'الشرقية', 'جنوب سيناء', 'كفر الشيخ', 'مطروح', 'الأقصر',
  'قنا', 'شمال سيناء', 'سوهاج'
];

let APP_STATE = null;

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

function showToast(message) {
  let toast = document.getElementById('app-toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'app-toast';
    toast.className = 'toast';
    document.body.appendChild(toast);
  }
  toast.textContent = message;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 3400);
}

function populateGovernorates(selectEl, includeAll = false) {
  if (!selectEl) return;
  selectEl.innerHTML = includeAll ? '<option value="الكل">كل محافظات الجمهورية (27 محافظة)</option>' : '';
  EGYPT_GOVERNORATES.forEach(gov => {
    const opt = document.createElement('option');
    opt.value = gov;
    opt.textContent = gov;
    selectEl.appendChild(opt);
  });
}

function getActivePatient() {
  if (!APP_STATE?.patients?.length) return null;
  const savedId = sessionStorage.getItem('nhw_active_patient') || APP_STATE.active_patient_id;
  return APP_STATE.patients.find(p => p.id === savedId) || APP_STATE.patients[0];
}

function setActivePatientId(id) {
  sessionStorage.setItem('nhw_active_patient', id);
  if (typeof window.onPatientChanged === 'function') window.onPatientChanged();
}

function switchAuthTab(tabName) {
  document.querySelectorAll('.auth-seg-btn').forEach(b => b.classList.toggle('active', b.dataset.auth === tabName));
  document.querySelectorAll('.auth-pane').forEach(p => p.classList.toggle('active', p.id === tabName));
}

function injectSharedModals() {
  if (document.getElementById('register-modal')) return;
  const html = `
    <!-- نافذة دخول / تسجيل مريض (مترجمة بالكامل عربي / إنجليزي) -->
    <div id="register-modal" class="modal-backdrop">
      <div class="modal-card">
        <div class="modal-header">
          <div>
            <h3 data-i18n="m_pat_title" style="color:var(--navy-slate);font-size:1.1rem;">بوابة دخول وتسجيل المريض</h3>
            <p data-i18n="m_pat_sub" style="font-size:0.82rem;color:var(--text-muted);margin-top:0.15rem;">تسجيل سريع ومبسط بخطوات خفيفة</p>
          </div>
          <button class="close-btn" onclick="closeModal('register-modal')" aria-label="Close">×</button>
        </div>

        <div class="auth-segmented">
          <button type="button" class="auth-seg-btn active" data-auth="pane-patient-login" data-i18n="m_pat_tab_login" onclick="switchAuthTab('pane-patient-login')">دخول بـ OTP</button>
          <button type="button" class="auth-seg-btn" data-auth="pane-patient-register" data-i18n="m_pat_tab_reg" onclick="switchAuthTab('pane-patient-register')">حساب مريض جديد</button>
        </div>

        <div id="pane-patient-login" class="auth-pane active">
          <form id="patient-otp-login-form" style="display:flex;flex-direction:column;gap:0.9rem;">
            <div class="form-group">
              <label data-i18n="m_pat_cred_label">كود OTP أو الرقم القومي</label>
              <input name="credential" class="form-control" style="direction:ltr;text-align:center;font-weight:700;letter-spacing:2px;" required data-i18n-placeholder="m_pat_cred_ph" placeholder="مثال: 731645 أو 482910">
            </div>
            <button type="submit" class="btn btn-primary" style="width:100%;" data-i18n="m_pat_login_btn">دخول إلى لوحة المريض</button>
          </form>
        </div>

        <div id="pane-patient-register" class="auth-pane">
          <form id="register-patient-form" class="form-grid">
            <div class="form-group full">
              <label data-i18n="m_pat_name_label">الاسم</label>
              <input name="full_name" class="form-control" required data-i18n-placeholder="m_pat_name_ph" placeholder="اكتب اسمك الكامل">
            </div>
            <div class="form-group">
              <label>
                <span data-i18n="m_pat_nid_label">الرقم القومي (اختياري)</span>
                <span class="info-tip" onclick="showToast(getAppLanguage()==='en' ? 'National ID is optional, but helps link hospital records automatically.' : 'الرقم القومي اختياري، لكنه يسهل قراءة وربط ملفك الطبي تلقائياً.')">i</span>
              </label>
              <input name="national_id" class="form-control" maxlength="14" data-i18n-placeholder="m_pat_nid_ph" placeholder="14 رقماً (اختياري)">
            </div>
            <div class="form-group">
              <label data-i18n="m_pat_phone_label">رقم الهاتف (لرسائل SMS)</label>
              <input name="phone" type="tel" class="form-control" required placeholder="010xxxxxxxx">
            </div>
            <div class="form-group">
              <label data-i18n="m_pat_blood_label">فصيلة الدم</label>
              <select name="blood_type" class="form-control">
                <option>O+</option><option>O-</option><option>A+</option><option>A-</option>
                <option>B+</option><option>B-</option><option>AB+</option><option>AB-</option>
              </select>
            </div>
            <div class="form-group">
              <label data-i18n="m_pat_gov_label">المحافظة</label>
              <select name="governorate" id="reg-gov-select" class="form-control"></select>
            </div>
            <div class="form-group">
              <label data-i18n="m_pat_rel_label">هل معك مرافق؟</label>
              <select name="relation" class="form-control">
                <option>مريض مستقل</option>
                <option>مرافق عائلي (أب/أم/ابن)</option>
              </select>
            </div>
            <div class="form-group">
              <label data-i18n="m_pat_chronic_label">حساسية أو مرض مزمن (اختياري)</label>
              <input name="chronic_diseases" class="form-control" placeholder="Diabetes / Hypertension">
            </div>
            <div class="form-group full">
              <button type="submit" class="btn btn-primary" style="width:100%;" data-i18n="m_pat_reg_btn">إنشاء المحفظة وتوليد QR / OTP</button>
            </div>
          </form>
        </div>
      </div>
    </div>

    <!-- نافذة تسجيل طبيب جديد (مترجمة بالكامل عربي / إنجليزي + التحقق من القيد النقابي) -->
    <div id="doctor-register-modal" class="modal-backdrop">
      <div class="modal-card">
        <div class="modal-header">
          <div>
            <h3 data-i18n="m_doc_title" style="color:var(--navy-slate);font-size:1.1rem;">تسجيل طبيب جديد</h3>
            <p data-i18n="m_doc_sub" style="font-size:0.82rem;color:var(--text-muted);margin-top:0.15rem;">يُصدر للطبيب كود OTP ثابت خاص به بعد التحقق من القيد النقابي</p>
          </div>
          <button class="close-btn" onclick="closeModal('doctor-register-modal')" aria-label="Close">×</button>
        </div>
        <form id="register-doctor-form" class="form-grid">
          <div class="form-group full"><label data-i18n="m_doc_name_label">اسم الطبيب</label><input name="name" class="form-control" required data-i18n-placeholder="m_doc_name_ph" placeholder="د. ..."></div>
          <div class="form-group"><label data-i18n="m_doc_spec_label">التخصص الطبي</label><input name="specialty" class="form-control" required data-i18n-placeholder="m_doc_spec_ph" placeholder="باطنة / سكري / قلب"></div>
          <div class="form-group"><label data-i18n="m_doc_syn_label">رقم القيد النقابي (إلزامي)</label><input name="syndicate_id" class="form-control" required pattern="[A-Za-z0-9-]{4,20}" placeholder="EG-MED-90123"></div>
          <div class="form-group"><label data-i18n="m_pat_gov_label">المحافظة</label><select name="governorate" id="doc-reg-gov-select" class="form-control"></select></div>
          <div class="form-group"><label data-i18n="m_doc_fac_label">المستشفى / العيادة</label><input name="facility_name" class="form-control" required data-i18n-placeholder="m_doc_fac_ph" placeholder="اسم المنشأة"></div>
          <div class="form-group full"><button type="submit" class="btn btn-emerald" style="width:100%;" data-i18n="m_doc_reg_btn">تسجيل وإصدار كود الطبيب</button></div>
        </form>
      </div>
    </div>

    <!-- نافذة عرض تفاصيل الطبيب المعتمد التفاعلية عند الضغط على بطاقته -->
    <div id="doctor-profile-modal" class="modal-backdrop">
      <div class="modal-card" style="max-width:460px;">
        <div class="modal-header">
          <h3 id="doc-modal-name" style="color:var(--navy-slate);font-size:1.1rem;"></h3>
          <button class="close-btn" onclick="closeModal('doctor-profile-modal')" aria-label="Close">×</button>
        </div>
        <div id="doc-modal-body"></div>
      </div>
    </div>

    <!-- نافذة QR المريض المخصصة -->
    <div id="qr-session-modal" class="modal-backdrop">
      <div class="modal-card" style="max-width:460px;text-align:center;">
        <div class="modal-header" style="text-align:start;">
          <div>
            <h3 style="color:var(--navy-slate);font-size:1.08rem;">بطاقة QR / OTP الخاصة بالمريض</h3>
            <p style="font-size:0.8rem;color:var(--text-muted);">يتغير الكود مع كل شيفت طبي حسب الطبيب المعالج</p>
          </div>
          <button class="close-btn" onclick="closeModal('qr-session-modal')" aria-label="Close">×</button>
        </div>
        <div id="qr-modal-status" class="badge badge-warning" style="margin-bottom:0.85rem;">في انتظار دخول الطبيب للشيفت الحالي</div>
        <div id="qr-modal-svg" style="display:flex;justify-content:center;margin-bottom:0.75rem;"></div>
        <div id="qr-modal-code" class="otp-code" style="text-align:center;margin-bottom:0.75rem;">------</div>
        <div style="text-align:start;background:var(--bg-mist);border:1px solid var(--green-border);border-radius:12px;padding:0.85rem;margin-bottom:1rem;">
          <label style="font-size:0.84rem;font-weight:700;color:var(--navy-slate);display:block;margin-bottom:0.5rem;">هل أنت قادم بمفردك أم معك مرافق أو طبيب؟</label>
          <div class="drawer-pill-group">
            <button type="button" class="drawer-pill active" onclick="setVisitPresence('alone', this)">بمفردي</button>
            <button type="button" class="drawer-pill" onclick="setVisitPresence('companion', this)">معي مرافق</button>
            <button type="button" class="drawer-pill" onclick="setVisitPresence('doctor', this)">معي الطبيب الآن</button>
          </div>
        </div>
        <div style="display:flex;gap:0.55rem;">
          <button type="button" class="btn btn-primary btn-sm" style="flex:1;" onclick="refreshOtp(true)">تحديث الكود للشيفت</button>
          <button type="button" class="btn btn-danger btn-sm" style="flex:1;" onclick="revokeOtp(); closeModal('qr-session-modal');">إنهاء الجلسة</button>
        </div>
      </div>
    </div>

    <!-- بطاقة الطوارئ الذكية -->
    <div id="emergency-modal" class="modal-backdrop">
      <div class="modal-card">
        <div class="modal-header">
          <h3 class="title-with-icon" style="color:var(--danger-text);">${icon('alert')} <span data-i18n="drawer_emergency">بطاقة الطوارئ الذكية</span></h3>
          <button class="close-btn" onclick="closeModal('emergency-modal')" aria-label="Close">×</button>
        </div>
        <div id="emergency-card-body"></div>
      </div>
    </div>
  `;
  document.body.insertAdjacentHTML('beforeend', html);
  populateGovernorates(document.getElementById('reg-gov-select'));
  populateGovernorates(document.getElementById('doc-reg-gov-select'));

  document.querySelectorAll('.modal-backdrop').forEach(backdrop => {
    backdrop.addEventListener('click', (e) => { if (e.target === backdrop) backdrop.classList.remove('open'); });
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') document.querySelectorAll('.modal-backdrop.open').forEach(m => m.classList.remove('open'));
  });

  document.getElementById('patient-otp-login-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const cred = new FormData(e.target).get('credential');
    const res = await apiRequest('patient_login_otp', { credential: cred });
    if (!res.ok) return showToast(res.message || 'Invalid OTP');
    APP_STATE = res.data;
    setActivePatientId(res.patient.id);
    closeModal('register-modal');
    if (!location.pathname.endsWith('patient.html')) location.href = 'patient.html';
    else if (typeof window.renderPage === 'function') window.renderPage();
  });

  document.getElementById('register-patient-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const formData = Object.fromEntries(new FormData(e.target).entries());
    const res = await apiRequest('register_patient', formData);
    if (!res.ok) return showToast(res.message || 'Check fields');
    APP_STATE = res.data;
    setActivePatientId(res.patient.id);
    closeModal('register-modal');
    e.target.reset();
    showToast(`OTP: ${res.patient.otp.code}`);
    if (!location.pathname.endsWith('patient.html')) location.href = 'patient.html';
    else if (typeof window.renderPage === 'function') window.renderPage();
  });

  document.getElementById('register-doctor-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const formData = Object.fromEntries(new FormData(e.target).entries());
    const res = await apiRequest('register_doctor', formData);
    if (!res.ok) return showToast(res.message || 'Check doctor details');
    APP_STATE = res.data;
    closeModal('doctor-register-modal');
    e.target.reset();
    showToast(`Doctor Fixed OTP: ${res.doctor.doctor_otp}`);
    if (!location.pathname.endsWith('doctor.html')) location.href = 'doctor.html';
    else if (typeof window.renderPage === 'function') window.renderPage();
  });
}

// ### [بطاقة تفاصيل الطبيب التفاعلية عند الضغط على أي طبيب معتمد]
function openDoctorProfileModal(doctorId) {
  injectSharedModals();
  const doc = (APP_STATE?.doctors || []).find(d => d.id === doctorId);
  if (!doc) return;
  const isEn = typeof getAppLanguage === 'function' && getAppLanguage() === 'en';
  const name = isEn ? (doc.name_en || doc.name) : doc.name;
  const spec = isEn ? (doc.specialty_en || doc.specialty) : doc.specialty;
  const gov  = isEn ? (doc.governorate_en || doc.governorate) : doc.governorate;
  const fac  = isEn ? (doc.facility_en || doc.facility_name) : doc.facility_name;
  const stat = isEn ? (doc.status === 'معتمد' ? 'Verified by MoH' : 'Pending Review') : doc.status;

  document.getElementById('doc-modal-name').textContent = name;
  document.getElementById('doc-modal-body').innerHTML = `
    <div style="display:flex;align-items:center;gap:1rem;margin-bottom:1rem;">
      <img src="${escapeHtml(doc.avatar || 'assets/doc-1.jpg')}" alt="${escapeHtml(name)}" style="width:82px;height:82px;border-radius:14px;object-fit:cover;border:2px solid var(--green-border);">
      <div>
        <div style="font-weight:700;color:var(--green-dark);margin-bottom:0.25rem;">${escapeHtml(spec)}</div>
        <span class="badge badge-success"><span class="status-dot"></span>${escapeHtml(stat)}</span>
      </div>
    </div>
    <div class="info-list" style="margin-bottom:1rem;">
      <p><strong>${isEn ? 'Syndicate ID:' : 'رقم القيد النقابي:'}</strong> <span class="bidi-ltr">${escapeHtml(doc.syndicate_id)}</span></p>
      <p><strong>${isEn ? 'Governorate:' : 'المحافظة:'}</strong> ${escapeHtml(gov)}</p>
      <p><strong>${isEn ? 'Facility:' : 'جهة العمل:'}</strong> ${escapeHtml(fac)}</p>
    </div>
    <div style="display:flex;gap:0.5rem;">
      <a href="doctor.html" class="btn btn-emerald btn-sm" style="flex:1;">${isEn ? 'Open Doctor Portal' : 'الدخول لبوابة الطبيب'}</a>
      <button class="btn btn-soft btn-sm" onclick="closeModal('doctor-profile-modal')">${isEn ? 'Close' : 'إغلاق'}</button>
    </div>
  `;
  document.getElementById('doctor-profile-modal')?.classList.add('open');
}

function setVisitPresence(mode, btn) {
  btn.parentElement.querySelectorAll('.drawer-pill').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  const statusEl = document.getElementById('qr-modal-status');
  if (!statusEl) return;
  if (mode === 'alone') { statusEl.className = 'badge badge-warning'; statusEl.textContent = 'المريض بمفرده — في انتظار دخول الطبيب للشيفت'; }
  else if (mode === 'companion') { statusEl.className = 'badge badge-success'; statusEl.textContent = 'مع المريض مرافق عائلي — في انتظار الطبيب'; }
  else { statusEl.className = 'badge badge-success'; statusEl.textContent = 'الطبيب متواجد الآن — الكود جاهز للمسح الفوري'; }
}

function openQrSessionModal() {
  injectSharedModals();
  const p = getActivePatient();
  if (!p) return;
  document.getElementById('qr-modal-code').textContent = p.otp.active ? p.otp.code : '------';
  const box = document.getElementById('qr-modal-svg');
  if (box && typeof renderInternalQrSvg === 'function') {
    box.innerHTML = p.otp.active
      ? renderInternalQrSvg(`NHW:${p.id}:${p.otp.code}`, 176)
      : '<p style="color:var(--text-muted);">تم إنهاء الجلسة — اضغط تحديث الكود لتوليد كود جديد.</p>';
  }
  document.getElementById('qr-session-modal')?.classList.add('open');
}

function openModal(id, defaultAuthTab = null) {
  injectSharedModals();
  if (typeof setAppLanguage === 'function') setAppLanguage(getAppLanguage(), false);
  if (defaultAuthTab) switchAuthTab(defaultAuthTab);
  if (id === 'emergency-modal') renderEmergencyCard();
  document.getElementById(id)?.classList.add('open');
}

function closeModal(id) { document.getElementById(id)?.classList.remove('open'); }

function renderEmergencyCard() {
  const p = getActivePatient();
  const body = document.getElementById('emergency-card-body');
  if (!p || !body) return;
  const isEn = typeof getAppLanguage === 'function' && getAppLanguage() === 'en';
  body.innerHTML = `
    <div class="critical-alert">
      ${icon('alert')}
      <span>${isEn ? 'Blood Type:' : 'فصيلة الدم:'} ${escapeHtml(p.blood_type)} | ${isEn ? 'Allergies:' : 'الحساسية:'} ${p.allergies.length ? escapeHtml(p.allergies.join('، ')) : (isEn ? 'None' : 'لا توجد')}</span>
    </div>
    <div class="info-list">
      <p><strong>${isEn ? 'Name:' : 'الاسم:'}</strong> ${escapeHtml(p.full_name)}</p>
      <p><strong>${isEn ? 'National ID:' : 'الرقم القومي:'}</strong> ${escapeHtml(p.national_id || '—')}</p>
      <p><strong>${isEn ? 'Phone:' : 'الهاتف:'}</strong> ${escapeHtml(p.phone || '—')}</p>
      <p><strong>${isEn ? 'Chronic Diseases:' : 'الأمراض المزمنة:'}</strong> ${p.chronic_diseases.length ? escapeHtml(p.chronic_diseases.join('، ')) : (isEn ? 'None' : 'لا توجد')}</p>
    </div>
  `;
}

function initSubNavTabs() {
  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.tab;
      document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
      document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
      btn.classList.add('active');
      document.getElementById(target)?.classList.add('active');
    });
  });

  const shell = document.getElementById('subnav-shell');
  if (!shell) return;
  let revealFab = document.getElementById('subnav-reveal-fab');
  if (!revealFab) {
    revealFab = document.createElement('button');
    revealFab.id = 'subnav-reveal-fab';
    revealFab.className = 'subnav-reveal-fab';
    revealFab.textContent = '▾ إظهار قائمة الأقسام';
    revealFab.onclick = () => { shell.classList.remove('scroll-hidden'); revealFab.classList.remove('show'); };
    document.body.appendChild(revealFab);
  }
  let lastY = window.scrollY;
  window.addEventListener('scroll', () => {
    const y = window.scrollY;
    if (y > 120 && y > lastY + 8) { shell.classList.add('scroll-hidden'); revealFab.classList.add('show'); }
    else if (y < lastY - 8 || y <= 80) { shell.classList.remove('scroll-hidden'); revealFab.classList.remove('show'); }
    lastY = y;
  }, { passive: true });
}

function toggleSubNavCollapse() {
  const nav = document.getElementById('portal-subnav');
  const arrow = document.getElementById('subnav-arrow-icon');
  if (!nav) return;
  const collapsed = nav.classList.toggle('collapsed');
  if (arrow) arrow.textContent = collapsed ? '▾' : '▴';
}

async function handleVerifyDoctor(e) {
  e.preventDefault();
  const q = document.getElementById('verify-doctor-input')?.value.trim();
  const out = document.getElementById('verify-doctor-result');
  if (!q || !out) return;
  const isEn = typeof getAppLanguage === 'function' && getAppLanguage() === 'en';
  const res = await apiRequest('verify_doctor', null, 'q=' + encodeURIComponent(q));
  if (!res.results?.length) {
    out.innerHTML = `<div class="critical-alert" style="margin-top:0.85rem;margin-bottom:0;">${icon('alert')} ${isEn ? 'No verified physician found with this ID or name.' : 'لم يتم العثور على طبيب بهذا الاسم أو رقم القيد.'}</div>`;
    return;
  }
  out.innerHTML = res.results.map(d => `
    <div class="card" style="margin-top:0.85rem;background:var(--bg-mist);padding:1rem;cursor:pointer;" onclick="openDoctorProfileModal('${escapeHtml(d.id)}')">
      <div style="display:flex;align-items:center;justify-content:space-between;gap:0.5rem;flex-wrap:wrap;">
        <strong>${escapeHtml(isEn ? (d.name_en || d.name) : d.name)} — ${escapeHtml(isEn ? (d.specialty_en || d.specialty) : d.specialty)}</strong>
        <span class="badge ${d.status === 'معتمد' ? 'badge-success' : 'badge-warning'}"><span class="status-dot"></span>${escapeHtml(isEn ? (d.status === 'معتمد' ? 'Verified' : 'Pending') : d.status)}</span>
      </div>
      <div style="font-size:0.88rem;color:var(--text-secondary);margin-top:0.4rem;">
        ${isEn ? 'Syndicate ID:' : 'القيد النقابي:'} <strong>${escapeHtml(d.syndicate_id)}</strong> | ${isEn ? (d.governorate_en || d.governorate) : d.governorate}
      </div>
    </div>
  `).join('');
}

async function bootApp(onReady) {
  injectSharedModals();
  if (typeof initSideDrawer === 'function') initSideDrawer();
  initSubNavTabs();
  const res = await apiRequest('state');
  if (res.ok) APP_STATE = res.data;
  if (typeof onReady === 'function') onReady();
}
