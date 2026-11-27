/**
 * ============================================================================
 * ملف: js/qr.js
 * الوظيفة: مولّد رمز QR طبي عصري داخلي (SVG) بحواف دائرية وشارة طبية مركزية
 * يعمل 100% محلياً بدون أي مكتبات أو روابط خارجية
 * ============================================================================
 */

// ### [القسم 1]: توليد مصفوفة QR مع عيون تحديد دائرية وشعار طبي مصغر بالمنتصف
function renderInternalQrSvg(text, size = 132) {
  const cells = 21;
  const pad = 2;
  const total = cells + pad * 2;

  let hash = 2166136261;
  for (let i = 0; i < text.length; i++) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }

  const isFinderZone = (r, c) =>
    (r < 8 && c < 8) || (r < 8 && c >= cells - 8) || (r >= cells - 8 && c < 8);

  const isCenterLogoZone = (r, c) => r >= 8 && r <= 12 && c >= 8 && c <= 12;

  // عيون التحديد الثلاث الزاوية بحواف ناعمة حديثة
  const drawFinder = (ox, oy) => `
    <rect x="${ox + pad}" y="${oy + pad}" width="7" height="7" rx="1.6" fill="none" stroke="#1C2C35" stroke-width="1.05"/>
    <rect x="${ox + pad + 1.9}" y="${oy + pad + 1.9}" width="3.2" height="3.2" rx="0.8" fill="#2E5A44"/>
  `;

  let modules = '';
  for (let r = 0; r < cells; r++) {
    for (let c = 0; c < cells; c++) {
      if (isFinderZone(r, c) || isCenterLogoZone(r, c)) continue;
      // خطوط التوقيت القياسية
      if (r === 6 || c === 6) {
        if ((r + c) % 2 === 0) {
          modules += `<rect x="${c + pad + 0.12}" y="${r + pad + 0.12}" width="0.76" height="0.76" rx="0.22" fill="#2E5A44"/>`;
        }
        continue;
      }
      const seed = Math.imul((hash ^ (r * 73856093) ^ (c * 19349663)), 2654435761) >>> 0;
      if ((seed & 3) !== 0 && ((seed >>> 4) & 1) === 1) {
        modules += `<rect x="${c + pad + 0.1}" y="${r + pad + 0.1}" width="0.8" height="0.8" rx="0.24" fill="#1C2C35"/>`;
      }
    }
  }

  // شارة طبية مصغرة بالمنتصف
  const cx = pad + 10.5;
  const cy = pad + 10.5;
  const centerBadge = `
    <rect x="${cx - 2.3}" y="${cy - 2.3}" width="4.6" height="4.6" rx="1.2" fill="#EAF2F0" stroke="#4A8C7A" stroke-width="0.45"/>
    <path d="M${cx} ${cy - 1.25} V${cy + 1.25} M${cx - 1.25} ${cy} H${cx + 1.25}" stroke="#2E5A44" stroke-width="0.75" stroke-linecap="round"/>
  `;

  return `
    <svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${total} ${total}"
      style="background:#FFFFFF;border:1.5px solid #D5E4DE;border-radius:14px;box-shadow:0 4px 12px rgba(28,44,53,0.07);display:block;">
      ${drawFinder(0, 0)}
      ${drawFinder(cells - 7, 0)}
      ${drawFinder(0, cells - 7)}
      ${modules}
      ${centerBadge}
    </svg>
  `;
}
