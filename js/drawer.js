/**
 * ============================================================================
 * ملف: js/drawer.js
 * الوظيفة: القائمة الجانبية (☰) — الرئيسية + الأطباء المعتمدون + عداد حجم الخط (- 18px +)
 * + الترجمة الكاملة (عربي / English) + وضع كبار السن + دخول الإدارة بكود
 * ============================================================================
 */

const UI_STRINGS = {
  ar: {
    dir: 'rtl',
    nav_home: 'الرئيسية',
    nav_doctors: 'الأطباء المعتمدون',
    btn_login_otp: 'دخول بـ OTP',
    btn_reg_doc: 'تسجيل طبيب',
    hero_h1: 'رعايتكم الصحية المشفرة هي أولويتنا',
    hero_desc: 'ملفك الطبي الموحد والآمن في مكان واحد؛ وصول سريع لطبيبك، متابعة سهلة لأدويتك، وحماية كاملة لخصوصيتك.',
    hero_cta_patient: 'إنشاء محفظة صحية كمريض',
    hero_cta_doctor: 'متابعة الحالة كدكتور',
    sec_services_title: 'خدماتنا الأساسية',
    sec_services_sub: 'تجربة بسيطة وواضحة للمريض والطبيب مع خصوصية مشفرة بالكامل',
    srv1_title: 'ملف مستقل ومشفر لكل مريض',
    srv1_desc: 'تظهر لوحة المريض فور تسجيل الدخول بكود OTP، مع حفظ ملف مستقل خاص بكل مريض.',
    srv1_btn: 'دخول المريض بـ OTP',
    srv2_title: 'توثيق المعاينة بـ Dual-OTP',
    srv2_desc: 'يدخل الطبيب بكوده الثابت + كود المريض المتغير، مع فحص فوري لتداخلات الأدوية.',
    srv2_btn: 'متابعة الحالة كدكتور',
    srv3_title: 'متابعة السكر وتنبيهات SMS',
    srv3_desc: 'حاسبة سكر ومساعد محلي يرسلان رسائل SMS للهواتف القديمة والذكية عند الحاجة.',
    srv3_btn: 'افتح المساعد المحلي',
    sec_docs_title: 'أطباؤنا المعتمدون وخدمة «تحقق من طبيبك»',
    sec_docs_sub: 'اضغط على أي طبيب لعرض بيانات اعتماده الكاملة، أو ابحث برقم القيد النقابي',
    verify_title: 'استعلام فوري برقم القيد النقابي أو اسم الطبيب',
    verify_badge: 'قاعدة بيانات معتمدة',
    verify_btn: 'تحقق الآن',
    verify_placeholder: 'مثال: كريم أو سارة أو EG-MED-45821...',
    footer_text: 'منظومة المحفظة الصحية القومية المشفرة للمريض — National Secure Patient Health Wallet System',
    drawer_title: 'قائمة التحكم والوصول السريع',
    drawer_nav_label: 'التنقل الأساسي',
    drawer_emergency: 'بطاقة الطوارئ الذكية',
    drawer_chatbot: 'المساعد الصحي المحلي',
    drawer_font_label: 'حجم الخط واللوجو (وعداد التكبير)',
    font_sm: 'صغير',
    font_md: 'عادي',
    font_lg: 'كبير',
    drawer_lang_label: 'اللغة والترجمة (Language)',
    drawer_seniors_label: 'وضع كبار السن (Seniors Mode)',
    seniors_title: 'تفعيل وضع كبار السن',
    seniors_desc: 'تكبير الخط واللوجو والأزرار وتوضيح الحدود',
    drawer_admin_label: 'الإدارة والرقابة (محمي بكود)',
    drawer_admin_btn: 'دخول بانل الإدارة والوزارة',
    m_pat_title: 'بوابة دخول وتسجيل المريض',
    m_pat_sub: 'تسجيل سريع ومبسط بخطوات خفيفة',
    m_pat_tab_login: 'دخول بـ OTP',
    m_pat_tab_reg: 'حساب مريض جديد',
    m_pat_cred_label: 'كود OTP أو الرقم القومي',
    m_pat_cred_ph: 'مثال: 731645 أو 482910',
    m_pat_login_btn: 'دخول إلى لوحة المريض',
    m_pat_name_label: 'الاسم',
    m_pat_name_ph: 'اكتب اسمك الكامل',
    m_pat_nid_label: 'الرقم القومي (اختياري)',
    m_pat_nid_ph: '14 رقماً (اختياري)',
    m_pat_phone_label: 'رقم الهاتف (لرسائل SMS)',
    m_pat_blood_label: 'فصيلة الدم',
    m_pat_gov_label: 'المحافظة',
    m_pat_rel_label: 'هل معك مرافق؟',
    m_pat_chronic_label: 'حساسية أو مرض مزمن (اختياري)',
    m_pat_reg_btn: 'إنشاء المحفظة وتوليد QR / OTP',
    m_doc_title: 'تسجيل طبيب جديد',
    m_doc_sub: 'يُصدر للطبيب كود OTP ثابت خاص به بعد التحقق من القيد النقابي',
    m_doc_name_label: 'اسم الطبيب',
    m_doc_name_ph: 'مثال: د. محمد عادل',
    m_doc_spec_label: 'التخصص الطبي',
    m_doc_spec_ph: 'باطنة / سكري / قلب',
    m_doc_syn_label: 'رقم القيد النقابي (إلزامي)',
    m_doc_fac_label: 'المستشفى / العيادة',
    m_doc_fac_ph: 'اسم المنشأة الطبية',
    m_doc_reg_btn: 'تسجيل وإصدار كود الطبيب'
  },
  en: {
    dir: 'ltr',
    nav_home: 'Home',
    nav_doctors: 'Certified Doctors',
    btn_login_otp: 'OTP Login',
    btn_reg_doc: 'Register Doctor',
    hero_h1: 'Your Encrypted Healthcare Comes First',
    hero_desc: 'Your unified, secure medical wallet in one place — fast doctor access, effortless medication care, and complete privacy.',
    hero_cta_patient: 'Create Patient Health Wallet',
    hero_cta_doctor: 'Continue as Doctor',
    sec_services_title: 'Core Platform Services',
    sec_services_sub: 'A calm, simple experience for patients and doctors with end-to-end privacy',
    srv1_title: 'Dedicated File for Every Patient',
    srv1_desc: 'Your patient dashboard unlocks immediately upon OTP login, backed by an individual patient record file.',
    srv1_btn: 'Patient OTP Login',
    srv2_title: 'Dual-OTP Consultation Gate',
    srv2_desc: 'Doctors authenticate with their fixed OTP plus the patient OTP, with live drug interaction checks.',
    srv2_btn: 'Continue as Doctor',
    srv3_title: 'Glucose Tracker & SMS Alerts',
    srv3_desc: 'Local health assistant and glucose calculator dispatching instant SMS alerts for all phone types.',
    srv3_btn: 'Open Health Assistant',
    sec_docs_title: 'Certified Doctors & Verification',
    sec_docs_sub: 'Click any doctor card to view full credentials, or verify by Syndicate ID',
    verify_title: 'Verify Physician by Syndicate ID or Name',
    verify_badge: 'Verified Registry',
    verify_btn: 'Verify Now',
    verify_placeholder: 'Example: EG-MED-45821 or Karim...',
    footer_text: 'National Secure Patient Health Wallet System — All Rights Reserved',
    drawer_title: 'Quick Controls & Accessibility',
    drawer_nav_label: 'Navigation',
    drawer_emergency: 'Smart Emergency Card',
    drawer_chatbot: 'Local Health Assistant',
    drawer_font_label: 'Font & Logo Scale Counter',
    font_sm: 'Small',
    font_md: 'Normal',
    font_lg: 'Large',
    drawer_lang_label: 'Language & Translation',
    drawer_seniors_label: 'Seniors Accessibility Mode',
    seniors_title: 'Enable Seniors Mode',
    seniors_desc: 'Larger text, logo, buttons, and clearer borders',
    drawer_admin_label: 'Ministry Administration (PIN Protected)',
    drawer_admin_btn: 'Admin & Ministry Panel',
    m_pat_title: 'Patient Login & Registration',
    m_pat_sub: 'Quick, lightweight sign-in or encrypted wallet setup',
    m_pat_tab_login: 'OTP Login',
    m_pat_tab_reg: 'New Patient',
    m_pat_cred_label: 'Patient OTP Code or National ID',
    m_pat_cred_ph: 'Example: 731645 or 482910',
    m_pat_login_btn: 'Enter Patient Dashboard',
    m_pat_name_label: 'Full Name',
    m_pat_name_ph: 'Enter your full name',
    m_pat_nid_label: 'National ID (Optional)',
    m_pat_nid_ph: '14 digits (optional)',
    m_pat_phone_label: 'Mobile Number (for SMS)',
    m_pat_blood_label: 'Blood Type',
    m_pat_gov_label: 'Governorate',
    m_pat_rel_label: 'Account Type',
    m_pat_chronic_label: 'Allergies or Chronic Conditions (Optional)',
    m_pat_reg_btn: 'Create Wallet & Generate QR / OTP',
    m_doc_title: 'Doctor Registration',
    m_doc_sub: 'Issues a unique fixed Doctor OTP after Syndicate ID validation',
    m_doc_name_label: 'Doctor Name',
    m_doc_name_ph: 'e.g., Dr. Mohamed Adel',
    m_doc_spec_label: 'Medical Specialty',
    m_doc_spec_ph: 'Internal Medicine / Cardiology',
    m_doc_syn_label: 'Medical Syndicate ID (Required)',
    m_doc_fac_label: 'Hospital / Clinic Name',
    m_doc_fac_ph: 'Facility name',
    m_doc_reg_btn: 'Register & Issue Doctor OTP'
  }
};

function getAppLanguage() { return localStorage.getItem('nhw_lang') || 'ar'; }

function initSideDrawer() {
  if (document.getElementById('side-drawer')) return;
  const html = `
    <div id="drawer-backdrop" class="drawer-backdrop" onclick="toggleSideDrawer(false)"></div>
    <aside id="side-drawer" class="side-drawer" aria-label="Side Controls">
      <div class="drawer-header">
        <strong data-i18n="drawer_title" style="color:var(--navy-slate);font-size:0.98rem;">قائمة التحكم والوصول السريع</strong>
        <button class="close-btn" onclick="toggleSideDrawer(false)" aria-label="Close">×</button>
      </div>
      <div class="drawer-body">
        <div>
          <span class="drawer-section-label" data-i18n="drawer_nav_label">التنقل الأساسي</span>
          <a href="index.html" class="drawer-link"><span data-i18n="nav_home">الرئيسية</span><span>←</span></a>
          <a href="index.html#verify-section" class="drawer-link" onclick="toggleSideDrawer(false)"><span data-i18n="nav_doctors">الأطباء المعتمدون</span><span>←</span></a>
          <button class="drawer-link" onclick="toggleSideDrawer(false); openModal('emergency-modal')"><span data-i18n="drawer_emergency">بطاقة الطوارئ الذكية</span><span>←</span></button>
          <button class="drawer-link" onclick="toggleSideDrawer(false); if(typeof toggleLocalChat==='function') toggleLocalChat(true)"><span data-i18n="drawer_chatbot">المساعد الصحي المحلي</span><span>←</span></button>
        </div>

        <div>
          <span class="drawer-section-label" data-i18n="drawer_font_label">حجم الخط واللوجو (وعداد التكبير)</span>
          <div class="drawer-pill-group">
            <button class="drawer-pill" data-font="font-sm" data-i18n="font_sm" onclick="setFontSize('font-sm')">صغير</button>
            <button class="drawer-pill active" data-font="font-md" data-i18n="font_md" onclick="setFontSize('font-md')">عادي</button>
            <button class="drawer-pill" data-font="font-lg" data-i18n="font_lg" onclick="setFontSize('font-lg')">كبير</button>
          </div>
          <!-- عداد حجم الخط الرقمي (- 18px + وسلايدر) -->
          <div class="font-counter-box">
            <div class="font-counter-row">
              <button type="button" class="font-step-btn" onclick="stepFontPx(-1)" aria-label="تصغير الخط">−</button>
              <span id="font-px-counter" class="font-counter-val">18px</span>
              <button type="button" class="font-step-btn" onclick="stepFontPx(1)" aria-label="تكبير الخط">+</button>
            </div>
            <input id="font-px-slider" type="range" min="14" max="26" step="1" value="18" class="font-range" oninput="applyCustomFontPx(this.value, false)">
          </div>
        </div>

        <div>
          <span class="drawer-section-label" data-i18n="drawer_lang_label">اللغة والترجمة (Language)</span>
          <div class="drawer-pill-group cols-2">
            <button class="drawer-pill active" data-lang="ar" onclick="setAppLanguage('ar')">العربية</button>
            <button class="drawer-pill" data-lang="en" onclick="setAppLanguage('en')">English</button>
          </div>
        </div>

        <div>
          <span class="drawer-section-label" data-i18n="drawer_seniors_label">وضع كبار السن (Seniors Mode)</span>
          <label class="toggle-item" style="margin-bottom:0;">
            <span>
              <span class="toggle-title" data-i18n="seniors_title">تفعيل وضع كبار السن</span>
              <span class="toggle-desc" data-i18n="seniors_desc">تكبير الخط واللوجو والأزرار وتوضيح الحدود</span>
            </span>
            <span class="toggle-switch"><input id="seniors-mode-toggle" type="checkbox" onchange="setSeniorsMode(this.checked)"><span class="toggle-slider"></span></span>
          </label>
        </div>

        <div>
          <span class="drawer-section-label" data-i18n="drawer_admin_label">الإدارة والرقابة (محمي بكود)</span>
          <button class="drawer-link" onclick="openAdminWithPin()"><span data-i18n="drawer_admin_btn">دخول بانل الإدارة والوزارة</span><span>🔒</span></button>
        </div>
      </div>
    </aside>
  `;
  document.body.insertAdjacentHTML('beforeend', html);

  const savedPx = localStorage.getItem('nhw_font_px');
  if (savedPx) applyCustomFontPx(Number(savedPx), false);
  else setFontSize(localStorage.getItem('nhw_font_size') || 'font-md', false, false);

  setSeniorsMode(localStorage.getItem('nhw_seniors') === '1', false);
  setAppLanguage(getAppLanguage(), false);
}

function toggleSideDrawer(force = null) {
  const drawer = document.getElementById('side-drawer');
  const backdrop = document.getElementById('drawer-backdrop');
  if (!drawer) return;
  const open = force !== null ? force : !drawer.classList.contains('open');
  drawer.classList.toggle('open', open);
  backdrop.classList.toggle('open', open);
}

function syncFontCounterUI(px) {
  const valEl = document.getElementById('font-px-counter');
  const slider = document.getElementById('font-px-slider');
  if (valEl) valEl.textContent = `${px}px`;
  if (slider) slider.value = px;
}

function applyCustomFontPx(px, notify = true) {
  const clamped = Math.max(14, Math.min(26, Number(px) || 18));
  document.documentElement.classList.remove('font-sm', 'font-md', 'font-lg', 'seniors-mode');
  document.documentElement.style.fontSize = `${clamped}px`;
  localStorage.setItem('nhw_font_px', String(clamped));
  localStorage.setItem('nhw_seniors', '0');
  const cb = document.getElementById('seniors-mode-toggle');
  if (cb) cb.checked = false;
  syncFontCounterUI(clamped);

  const preset = clamped <= 16 ? 'font-sm' : clamped >= 21 ? 'font-lg' : 'font-md';
  document.querySelectorAll('.drawer-pill[data-font]').forEach(b => b.classList.toggle('active', b.dataset.font === preset));
  if (notify) showToast(getAppLanguage() === 'en' ? `Font size: ${clamped}px` : `حجم الخط: ${clamped}px`);
}

function stepFontPx(delta) {
  const current = Number(localStorage.getItem('nhw_font_px')) || 18;
  applyCustomFontPx(current + delta, false);
}

function setFontSize(sizeClass, notify = true, disableSeniorsIfManual = true) {
  const map = { 'font-sm': 16, 'font-md': 18, 'font-lg': 21 };
  const px = map[sizeClass] || 18;
  if (disableSeniorsIfManual) {
    document.documentElement.classList.remove('seniors-mode');
    localStorage.setItem('nhw_seniors', '0');
    const cb = document.getElementById('seniors-mode-toggle');
    if (cb) cb.checked = false;
  }
  document.documentElement.style.fontSize = `${px}px`;
  document.documentElement.classList.remove('font-sm', 'font-md', 'font-lg');
  document.documentElement.classList.add(sizeClass);
  localStorage.setItem('nhw_font_size', sizeClass);
  localStorage.setItem('nhw_font_px', String(px));
  syncFontCounterUI(px);
  document.querySelectorAll('.drawer-pill[data-font]').forEach(b => b.classList.toggle('active', b.dataset.font === sizeClass));
  if (notify) showToast(getAppLanguage() === 'en' ? `Font size: ${px}px` : `حجم الخط: ${px}px`);
}

function setSeniorsMode(enabled, notify = true) {
  document.documentElement.classList.toggle('seniors-mode', enabled);
  localStorage.setItem('nhw_seniors', enabled ? '1' : '0');
  const cb = document.getElementById('seniors-mode-toggle');
  if (cb) cb.checked = enabled;
  if (enabled) {
    document.documentElement.style.fontSize = '23px';
    syncFontCounterUI(23);
  } else {
    const savedPx = Number(localStorage.getItem('nhw_font_px')) || 18;
    document.documentElement.style.fontSize = `${savedPx}px`;
    syncFontCounterUI(savedPx);
  }
  if (notify) showToast(enabled
    ? (getAppLanguage() === 'en' ? 'Seniors Mode enabled (23px).' : 'تم تفعيل وضع كبار السن (23px).')
    : (getAppLanguage() === 'en' ? 'Seniors Mode disabled.' : 'تم إيقاف وضع كبار السن.'));
}

function setAppLanguage(lang, notify = true) {
  const pack = UI_STRINGS[lang] || UI_STRINGS.ar;
  document.documentElement.lang = lang;
  document.documentElement.dir = pack.dir;
  localStorage.setItem('nhw_lang', lang);

  document.querySelectorAll('.drawer-pill[data-lang]').forEach(b => b.classList.toggle('active', b.dataset.lang === lang));
  document.querySelectorAll('[data-i18n]').forEach(el => { const k = el.dataset.i18n; if (pack[k]) el.textContent = pack[k]; });
  document.querySelectorAll('[data-i18n-placeholder]').forEach(el => { const k = el.dataset.i18nPlaceholder; if (pack[k]) el.placeholder = pack[k]; });

  if (typeof window.syncChatbotLanguage === 'function') window.syncChatbotLanguage(lang);
  if (typeof window.renderLandingDoctors === 'function') window.renderLandingDoctors();
  if (notify) showToast(lang === 'en' ? 'Switched to English.' : 'تم التحويل إلى العربية.');
}

function openAdminWithPin() {
  toggleSideDrawer(false);
  const msg = getAppLanguage() === 'en' ? 'Enter Admin Panel PIN (Default: 1234):' : 'أدخل كود دخول بانل الإدارة ووزارة الصحة (الافتراضي: 1234):';
  const pin = prompt(msg);
  if (pin === null) return;
  if (pin.trim() === '1234') { sessionStorage.setItem('nhw_admin_auth', '1'); location.href = 'moh.html'; }
  else showToast(getAppLanguage() === 'en' ? 'Invalid Admin PIN.' : 'كود الإدارة غير صحيح.');
}

function downloadBlob(filename, content, mimeType) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = filename;
  document.body.appendChild(a); a.click(); a.remove();
  URL.revokeObjectURL(url);
}
function exportActivePatientJson() {
  const p = typeof getActivePatient === 'function' ? getActivePatient() : null;
  if (!p) return showToast('لا يوجد ملف مريض نشط.');
  downloadBlob(`${p.id}_${p.full_name.replace(/\s+/g, '_')}.json`, JSON.stringify(p, null, 2), 'application/json;charset=utf-8');
}
function csvEscape(val) { return `"${String(val ?? '').replace(/"/g, '""')}"`; }
function exportPatientsToExcelCsv() {
  const patients = APP_STATE?.patients || [];
  const headers = ['معرف المريض', 'الاسم الرباعي', 'الرقم القومي', 'الهاتف', 'صلة القرابة', 'فصيلة الدم', 'المحافظة', 'الحساسية', 'الأمراض المزمنة', 'كود OTP'];
  const rows = patients.map(p => [p.id, p.full_name, p.national_id, p.phone || '', p.relation, p.blood_type, p.governorate, (p.allergies || []).join(' - '), (p.chronic_diseases || []).join(' - '), p.otp?.code || ''].map(csvEscape).join(','));
  downloadBlob('patients_health_wallet_excel.csv', '\uFEFF' + [headers.map(csvEscape).join(','), ...rows].join('\r\n'), 'text/csv;charset=utf-8');
}
function exportDoctorsToExcelCsv() {
  const doctors = APP_STATE?.doctors || [];
  const headers = ['معرف الطبيب', 'اسم الطبيب', 'التخصص', 'رقم القيد النقابي', 'كود الطبيب OTP', 'المحافظة', 'المنشأة', 'الحالة'];
  const rows = doctors.map(d => [d.id, d.name, d.specialty, d.syndicate_id, d.doctor_otp || '', d.governorate, d.facility_name, d.status].map(csvEscape).join(','));
  downloadBlob('doctors_health_wallet_excel.csv', '\uFEFF' + [headers.map(csvEscape).join(','), ...rows].join('\r\n'), 'text/csv;charset=utf-8');
}
