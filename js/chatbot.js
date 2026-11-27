/**
 * ============================================================================
 * ملف: js/chatbot.js
 * الوظيفة: المساعد الصحي المحلي ثنائي اللغة (العربية / English)
 * يتضمن أسهم تمرير (‹ ›) للأزرار السريعة + خيار «جميع الأدوية الممنوعة مع بعض»
 * ============================================================================
 */

let chatOpen = false;

const CHAT_I18N = {
  ar: {
    fab: 'المساعد الصحي المحلي',
    title: 'المساعد الصحي المحلي',
    sub: 'دليلك خطوة بخطوة • فحص التفاعلات • السكر والأنسولين',
    placeholder: 'اسأل: إزاي أسجل؟ أو أدوية ممنوعة مع بعض',
    send: 'إرسال',
    welcome: 'أهلاً بك! أنا معك خطوة بخطوة: استخدم الأسهم أسفل المحادثة للتنقل بين الخيارات الجاهزة مثل «إزاي أسجل؟» أو «الأدوية الممنوعة مع بعض».',
    chips: [
      ['إزاي أسجل؟', 'إزاي أسجل في الموقع؟'],
      ['إزاي أعمل كود QR؟', 'إزاي أعمل كود QR للطبيب؟'],
      ['الأدوية الممنوعة مع بعض', 'ما هي جميع الأدوية الممنوعة مع بعض والأمراض المزمنة؟'],
      ['تعارضات الأنسولين', 'إيه اللي مينفعش مع الأنسولين؟'],
      ['كتافلام + أسبرين؟', 'هل ينفع كتافلام مع أسبرين؟'],
      ['فحص أدويتي الحالية', 'افحص تعارض أدويتي'],
      ['موعد الأنسولين', 'موعد جرعة الأنسولين'],
      ['دخول الطبيب بـ OTP', 'إزاي الدكتور يدخل على ملفي؟']
    ]
  },
  en: {
    fab: 'Local Health Assistant',
    title: 'Local Health Assistant',
    sub: 'Step-by-Step Guide • Drug Safety • Glucose Alerts',
    placeholder: 'Ask: All unsafe drug pairs? or How to register?',
    send: 'Send',
    welcome: 'Welcome! Use the arrows below to browse quick prompts like "How to Register?" or "All Unsafe Drug Pairs".',
    chips: [
      ['How to Register?', 'How do I register on this site?'],
      ['How to Get QR?', 'How do I generate a QR code?'],
      ['All Unsafe Drug Pairs', 'Show all unsafe drug combinations and chronic disease conflicts'],
      ['Insulin Interactions', 'What should not be mixed with insulin?'],
      ['Cataflam + Aspirin?', 'Can I take Cataflam with Aspirin?'],
      ['Check My Meds', 'Check my current medications'],
      ['Insulin Schedule', 'My insulin schedule'],
      ['Doctor OTP Access', 'How does my doctor access my wallet?']
    ]
  }
};

function currentChatLang() {
  return typeof getAppLanguage === 'function' ? getAppLanguage() : (localStorage.getItem('nhw_lang') || 'ar');
}

function formatNowTime() {
  return new Date().toLocaleTimeString(currentChatLang() === 'en' ? 'en-US' : 'ar-EG', { hour: '2-digit', minute: '2-digit' });
}

function scrollChatChips(direction) {
  const bar = document.getElementById('chat-quick-bar');
  if (!bar) return;
  const isRtl = document.documentElement.dir === 'rtl' || currentChatLang() === 'ar';
  // direction: 'prev' (right in RTL, left in LTR) or 'next' (left in RTL, right in LTR)
  const step = 175;
  const delta = direction === 'next' ? (isRtl ? -step : step) : (isRtl ? step : -step);
  bar.scrollBy({ left: delta, behavior: 'smooth' });
}

function initLocalChatbot() {
  if (document.getElementById('local-chat-panel')) return;
  const html = `
    <div id="sms-phone-banner" class="sms-banner" role="alert">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:0.3rem;">
        <strong id="sms-banner-title" style="font-size:0.86rem;">SMS Alert</strong>
        <button onclick="document.getElementById('sms-phone-banner').classList.remove('show')" style="background:none;border:none;cursor:pointer;font-weight:700;">×</button>
      </div>
      <div id="sms-banner-body" style="font-size:0.85rem;line-height:1.5;"></div>
    </div>

    <button id="local-chat-fab" class="chat-fab" onclick="toggleLocalChat()" aria-label="Local Health Assistant">
      <span class="chat-fab-dot"></span>
      <span id="chat-fab-label"></span>
    </button>

    <aside id="local-chat-panel" class="chat-panel" aria-label="Local Health Assistant">
      <div class="chat-header">
        <div>
          <div id="chat-header-title" class="chat-header-title"></div>
          <div id="chat-header-sub" class="chat-header-sub"></div>
        </div>
        <button class="chat-close" onclick="toggleLocalChat()" aria-label="Close">×</button>
      </div>

      <div id="chat-messages" class="chat-messages"></div>

      <!-- أزرار الاقتراحات السريعة مع أسهم تنقل يمين وشمال -->
      <div class="chat-quick-wrap">
        <button type="button" class="chat-scroll-arrow" onclick="scrollChatChips('prev')" aria-label="السابق" title="السابق">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg>
        </button>
        <div id="chat-quick-bar" class="chat-quick-bar"></div>
        <button type="button" class="chat-scroll-arrow" onclick="scrollChatChips('next')" aria-label="التالي" title="التالي">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"/></svg>
        </button>
      </div>

      <form id="local-chat-form" class="chat-input-bar">
        <input id="local-chat-input" type="text" autocomplete="off">
        <button id="chat-send-btn" type="submit" class="btn btn-primary btn-sm"></button>
      </form>
    </aside>
  `;
  document.body.insertAdjacentHTML('beforeend', html);

  document.getElementById('local-chat-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const input = document.getElementById('local-chat-input');
    const text = input.value.trim();
    if (!text) return;
    input.value = '';
    handleUserChat(text);
  });

  window.syncChatbotLanguage(currentChatLang(), true);
}

window.syncChatbotLanguage = function (lang, isInit = false) {
  const pack = CHAT_I18N[lang] || CHAT_I18N.ar;
  const fabEl = document.getElementById('chat-fab-label');
  if (!fabEl) return;
  fabEl.textContent = pack.fab;
  document.getElementById('chat-header-title').textContent = pack.title;
  document.getElementById('chat-header-sub').textContent = pack.sub;
  document.getElementById('local-chat-input').placeholder = pack.placeholder;
  document.getElementById('chat-send-btn').textContent = pack.send;

  const quickBar = document.getElementById('chat-quick-bar');
  quickBar.innerHTML = pack.chips.map(([label, query]) =>
    `<button class="chat-chip" onclick="sendQuickChat('${query.replace(/'/g, "\\'")}')">${label}</button>`
  ).join('');

  const msgBox = document.getElementById('chat-messages');
  if (isInit || msgBox.children.length <= 1) {
    msgBox.innerHTML = '';
    appendChatMessage('bot', pack.welcome);
  }
};

function toggleLocalChat(forceState = null) {
  chatOpen = forceState !== null ? forceState : !chatOpen;
  const panel = document.getElementById('local-chat-panel');
  if (panel) panel.classList.toggle('open', chatOpen);
  if (chatOpen) document.getElementById('local-chat-input')?.focus();
}

function appendChatMessage(sender, htmlText, isAlert = false) {
  const box = document.getElementById('chat-messages');
  if (!box) return;
  const div = document.createElement('div');
  div.className = `chat-msg ${sender}${isAlert ? ' alert-msg' : ''}`;
  div.innerHTML = `${htmlText}<span class="chat-time">${formatNowTime()}</span>`;
  box.appendChild(div);
  box.scrollTop = box.scrollHeight;
}

function showPhoneSmsBanner(title, body, urgent = false) {
  const banner = document.getElementById('sms-phone-banner');
  if (!banner) return;
  document.getElementById('sms-banner-title').textContent = title;
  document.getElementById('sms-banner-body').textContent = body;
  banner.classList.toggle('urgent', urgent);
  banner.classList.add('show');
  setTimeout(() => banner.classList.remove('show'), 6500);
}

function sendQuickChat(text) { handleUserChat(text); }

function handleUserChat(text) {
  const safeText = typeof escapeHtml === 'function' ? escapeHtml(text) : text;
  appendChatMessage('user', safeText);
  const p = typeof getActivePatient === 'function' ? getActivePatient() : null;
  const reply = buildLocalReply(text, p);
  requestAnimationFrame(() => appendChatMessage('bot', reply.text, reply.urgent));
}

function buildLocalReply(rawText, p) {
  const isEn = currentChatLang() === 'en';
  const q = rawText.toLowerCase();

  // ### [خيار: جميع الأدوية الممنوعة مع بعض والأمراض المزمنة]
  if (q.includes('جميع الأدوية') || q.includes('كل الأدوية') || q.includes('ممنوعة مع بعض') || q.includes('ما ينفعش تتاخد مع بعض') || q.includes('all unsafe') || q.includes('unsafe drug')) {
    if (isEn) {
      return {
        text: `<strong>Major Unsafe Drug Combinations &amp; Chronic Disease Warnings:</strong><br><br>
• <strong>NSAIDs (Cataflam/Brufen) + Aspirin or Steroids:</strong> Severe stomach ulcer &amp; GI bleeding risk.<br>
• <strong>Cold Decongestants (Congestal) + Hypertension:</strong> Sharp rise in blood pressure.<br>
• <strong>Insulin / Diabetes Meds + Steroids:</strong> Severe blood sugar spike.<br>
• <strong>Insulin + Beta-Blockers (Concor) or Ciprofloxacin:</strong> Hypoglycemia / masked low-sugar symptoms.<br>
• <strong>Blood Thinners (Warfarin) + NSAIDs / Flagyl / Septrin:</strong> High internal bleeding risk.<br>
• <strong>Nitrates (Nitroglycerin) + Sildenafil (Viagra):</strong> Fatal blood pressure drop.<br>
• <strong>Statins (Ator/Simvastatin) + Clarithromycin:</strong> Severe muscle &amp; kidney damage.<br>
• <strong>Opioids (Tramadol) + Benzodiazepines (Xanax/Valium):</strong> Life-threatening breathing depression.`,
        urgent: true
      };
    }
    return {
      text: `<strong>أهم الأدوية الممنوع دمجها (خاصة مع الضغط والسكر والمعدة):</strong><br><br>
• <strong>المسكنات (كتافلام/بروفين/فولتارين) + الأسبرين أو الكورتيزون:</strong> خطر حرق وقرحة ونزيف المعدة.<br>
• <strong>أدوية البرد (كونجستال/123) + مرضى الضغط:</strong> ترفع ضغط الدم بشدة.<br>
• <strong>الأنسولين وأدوية السكر + الكورتيزون:</strong> يرفع السكر بشدة ويعاكس الأنسولين.<br>
• <strong>الأنسولين + كونكور أو سيبروفلوكساسين:</strong> خطر هبوط سكر أو إخفاء أعراض الهبوط.<br>
• <strong>أدوية السيولة (ماريفان) + المسكنات أو فلاجيل/سبتريم:</strong> خطر نزيف داخلي حاد.<br>
• <strong>النترات (دينيترا) + السيلدينافيل (فياجرا):</strong> ممنوع تماماً — هبوط مميت في الضغط.<br>
• <strong>الستاتين (أتور) + كلاريثرومايسين:</strong> خطر تلف العضلات وإصابة الكلى.<br>
• <strong>الأفيونات (ترامادول) + المهدئات (زاناكس/فاليوم):</strong> خطر بطء أو توقف التنفس.`,
      urgent: true
    };
  }

  // ### [دليل خطوة بخطوة: إزاي أسجل؟]
  if (q.includes('أسجل') || q.includes('اسجل') || q.includes('التسجيل') || q.includes('أبدأ') || q.includes('ابدا') || q.includes('register') || q.includes('sign up')) {
    return {
      text: isEn
        ? `<strong>How to register step-by-step:</strong><br>1. Click <strong>"Create Patient Health Wallet"</strong>.<br>2. Enter your name &amp; phone (National ID is optional).<br>3. Your encrypted wallet &amp; QR/OTP code open immediately.<br><button class="btn btn-primary btn-sm" style="margin-top:0.5rem;" onclick="openModal('register-modal','pane-patient-register')">Open Registration</button>`
        : `<strong>طريقة التسجيل خطوة بخطوة:</strong><br>1. اضغط على زر <strong>«إنشاء محفظة صحية كمريض»</strong>.<br>2. اكتب اسمك ورقم هاتفك (والرقم القومي اختياري).<br>3. هتتفتح لك محفظتك فوراً بكود <strong>QR / OTP</strong> خاص بك.<br><button class="btn btn-primary btn-sm" style="margin-top:0.5rem;" onclick="openModal('register-modal','pane-patient-register')">افتح نافذة التسجيل</button>`,
      urgent: false
    };
  }

  // ### [دليل خطوة بخطوة: إزاي أعمل كود QR؟]
  if ((q.includes('إزاي') || q.includes('ازاي') || q.includes('how')) && (q.includes('qr') || q.includes('كيو') || q.includes('كود') || q.includes('otp'))) {
    return {
      text: isEn
        ? `<strong>How to generate your QR / OTP:</strong><br>1. Tap <strong>"Open My QR Card"</strong>.<br>2. Select if you are alone, with a companion, or with your doctor.<br>3. Share the 6-digit code — it updates per shift.<br><button class="btn btn-primary btn-sm" style="margin-top:0.5rem;" onclick="openQrSessionModal()">Open My QR Card</button>`
        : `<strong>طريقة توليد كود QR / OTP:</strong><br>1. اضغط على <strong>«بطاقة QR الخاصة بي»</strong>.<br>2. اختار حالتك (بمفردك / معك مرافق / معك الطبيب الآن).<br>3. اعرض الكود للطبيب ويتغير مع كل شيفت جديد.<br><button class="btn btn-primary btn-sm" style="margin-top:0.5rem;" onclick="openQrSessionModal()">افتح بطاقة الـ QR</button>`,
      urgent: false
    };
  }

  if (!p) return { text: isEn ? 'Please log in as a patient first.' : 'يرجى تسجيل دخول المريض أولاً.', urgent: false };

  // 1) فحص دوائين معاً
  if (typeof checkPairInteraction === 'function') {
    const pairHits = checkPairInteraction(rawText);
    if (pairHits.length) {
      if (isEn) {
        return {
          text: `<strong>Warning — Unsafe Drug Combination:</strong><br>` +
            pairHits.map(h => `• <strong>${h.a.toUpperCase()} + ${h.b.toUpperCase()}:</strong> ${h.reason}<br><em>Safe Alternative:</em> ${h.alternative}`).join('<br><br>'),
          urgent: true
        };
      }
      return {
        text: pairHits.map(h => `<strong>${h.title}</strong><br>• <strong>السبب:</strong> ${h.reason}<br>• <strong>البديل الآمن:</strong> ${h.alternative}`).join('<br><br>'),
        urgent: true
      };
    }
  }

  // 2) الأدوية الممنوعة مع دواء واحد
  const askingAvoid = q.includes('مينفعش') || q.includes('ما ينفعش') || q.includes('تتخلط') || q.includes('تتاخد مع') || q.includes('تعارض') || q.includes('ممنوع')
    || q.includes('not be mixed') || q.includes('avoid') || q.includes('interact') || q.includes('mix with');
  if (askingAvoid && typeof detectDrugClasses === 'function' && typeof DRUG_DRUG_RULES !== 'undefined') {
    const mentionedClasses = detectDrugClasses(rawText);
    if (mentionedClasses.length === 1) {
      const targetClass = mentionedClasses[0];
      const related = DRUG_DRUG_RULES.filter(r => r.a === targetClass || r.b === targetClass);
      if (related.length) {
        const targetLabel = DRUG_CLASSES[targetClass]?.label || rawText;
        const lines = related.map(r => {
          const otherClass = r.a === targetClass ? r.b : r.a;
          const otherLabel = DRUG_CLASSES[otherClass]?.label || otherClass;
          return isEn
            ? `• <strong>Avoid with ${otherClass.toUpperCase()} (${otherLabel}):</strong> ${r.reason}`
            : `• <strong>مع ${otherLabel}:</strong> ${r.reason}<br><em>البديل الآمن:</em> ${r.alternative}`;
        }).join('<br><br>');
        return {
          text: isEn
            ? `<strong>Drugs to avoid mixing with (${targetLabel}):</strong><br><br>${lines}`
            : `<strong>الأدوية التي يُحذر خلطها مع (${targetLabel}):</strong><br><br>${lines}`,
          urgent: true
        };
      }
    }
  }

  // 3) قراءة سكر مباشرة
  const numMatch = rawText.match(/\b(\d{2,3})\b/);
  if (numMatch && (q.includes('سكر') || q.includes('قياس') || q.includes('sugar') || q.includes('glucose'))) {
    const val = Number(numMatch[1]);
    if (val >= 250 || val > 180) {
      showPhoneSmsBanner(isEn ? 'Urgent High Sugar SMS' : 'إشعار SMS — ارتفاع السكر', `${p.full_name}: ${val} mg/dL`, true);
      return { text: isEn ? `Alert: Blood sugar (${val} mg/dL) is HIGH. SMS queued.` : `تحذير: السكر (${val} mg/dL) مرتفع! تم تجهيز رسالة SMS فورية.`, urgent: true };
    }
    if (val < 70) {
      showPhoneSmsBanner(isEn ? 'Urgent Low Sugar SMS' : 'إشعار SMS — هبوط السكر', `${p.full_name}: ${val} mg/dL`, true);
      return { text: isEn ? `Urgent: Low blood sugar (${val} mg/dL)! Take fast sugar now.` : `تنبيه عاجل: هبوط سكر (${val} mg/dL)! تناول 15 جم سكر سريع فوراً.`, urgent: true };
    }
    return { text: isEn ? `Great! Blood sugar (${val} mg/dL) is safe.` : `ممتاز! قياس السكر (${val} mg/dL) ضمن النطاق الآمن.`, urgent: false };
  }

  // 4) مواعيد الأنسولين والأدوية
  if (q.includes('انسولين') || q.includes('أنسولين') || q.includes('دواء') || q.includes('أدوي') || q.includes('موعد') || q.includes('insulin') || q.includes('schedule')) {
    if (!p.medications?.length) return { text: isEn ? 'No active medications listed.' : 'لا توجد أدوية مسجلة حالياً.', urgent: false };
    const list = p.medications.map(m => `• ${m.name} — ${m.dosage} (${m.time})`).join('<br>');
    return { text: (isEn ? `<strong>Today's Schedule:</strong><br>` : `<strong>جدول أدوية اليوم:</strong><br>`) + list, urgent: false };
  }

  return {
    text: isEn
      ? 'Ask me: "All unsafe drug pairs", "How do I register?", or "What should not be mixed with insulin?".'
      : 'اسألني: «أدوية ممنوعة مع بعض»، «إزاي أسجل؟»، أو «إيه اللي مينفعش مع الأنسولين؟».',
    urgent: false
  };
}
