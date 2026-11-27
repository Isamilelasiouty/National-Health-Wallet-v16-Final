<?php
/**
 * ============================================================================
 * ملف: php/drug_safety.php
 * الوظيفة: طبقة فحص التفاعلات الدوائية وتعارضات الأمراض على خادم PHP (Backend Guard)
 * تغطي نفس المجموعات العشر الكبرى لضمان الحماية المزدوجة قبل الحفظ في السيرفر
 * ============================================================================
 */

# [القسم 1]: دالة استخراج الفئة الدوائية من اسم الدواء
function detect_drug_classes_php(string $name): array {
    $lower = mb_strtolower($name);
    $map = [
        'nsaid' => ['كتافلام', 'فولتارين', 'بروفين', 'إيبوبروفين', 'ايبوبروفين', 'كيتولاك', 'ديكلوفيناك', 'نابروكسين', 'cataflam', 'voltaren', 'brufen', 'ibuprofen', 'ketolac', 'diclofenac', 'naproxen'],
        'aspirin' => ['أسبرين', 'اسبرين', 'أسبوسيد', 'اسبوسيد', 'جوسبرين', 'aspirin', 'aspocid', 'jusprin'],
        'steroid' => ['كورتيزون', 'ديكساميثازون', 'بريدنيزولون', 'بريدنيزون', 'سوليوبريد', 'cortisone', 'dexamethasone', 'prednisolone', 'prednisone'],
        'decongestant' => ['كونجستال', 'كومتريكس', '123', 'بنادول كولد', 'سودوإيفيدرين', 'congestal', 'comtrex', 'pseudoephedrine'],
        'bp_med' => ['كونكور', 'بيسوبرولول', 'إندرال', 'كابوتن', 'كوفرسيل', 'لازكس', 'ليسينوبريل', 'لوسارتان', 'concor', 'capoten', 'lasix', 'lisinopril', 'losartan'],
        'ace_arb' => ['كابوتن', 'كوفرسيل', 'ليسينوبريل', 'لوسارتان', 'فالسارتان', 'capoten', 'coversyl', 'lisinopril', 'losartan'],
        'potassium_diuretic' => ['سبيرونولاكتون', 'ألداكتون', 'الداكتون', 'spironolactone', 'aldactone'],
        'diabetes_med' => ['أنسولين', 'انسولين', 'لانتوس', 'نوفورابيد', 'جلوكوفاج', 'ميتفورمين', 'أماريل', 'insulin', 'lantus', 'glucophage', 'metformin'],
        'anticoagulant' => ['ماريفان', 'وارفارين', 'بلافيكس', 'زاريلتو', 'marevan', 'warfarin', 'plavix', 'xarelto'],
        'macrolide' => ['كلاريثرومايسين', 'كلاسيد', 'إريثرومايسين', 'clarithromycin', 'klacid', 'erythromycin'],
        'statin' => ['أتورفاستاتين', 'أتور', 'ليبيتور', 'سيمفاستاتين', 'زوكور', 'كريستور', 'atorvastatin', 'simvastatin', 'rosuvastatin'],
        'nitrate' => ['نيتروجليسرين', 'دينيترا', 'إيزوسوربيد', 'مونوماك', 'nitroglycerin', 'isosorbide'],
        'pde5' => ['سيلدينافيل', 'فياجرا', 'تادالافيل', 'سيالس', 'sildenafil', 'viagra', 'tadalafil', 'cialis'],
        'opioid' => ['ترامادول', 'كودايين', 'مورفين', 'tramadol', 'codeine', 'morphine'],
        'benzo' => ['ألبرازولام', 'زاناكس', 'ديازيبام', 'فاليوم', 'كلونازيبام', 'alprazolam', 'xanax', 'diazepam', 'valium'],
    ];

    $found = [];
    foreach ($map as $cls => $keywords) {
        foreach ($keywords as $kw) {
            if (str_contains($lower, $kw)) {
                $found[] = $cls;
                break;
            }
        }
    }
    return $found;
}

# [القسم 2]: دالة فحص التداخلات الدوائية وتعارضات الأمراض على مستوى السيرفر
function check_drug_safety_php(string $medName, array $patient): array {
    $warnings = [];
    $classes = detect_drug_classes_php($medName);
    $diseases = mb_strtolower(implode(' ', $patient['chronic_diseases'] ?? []));

    if (str_contains($diseases, 'ضغط') && in_array('decongestant', $classes, true)) {
        $warnings[] = "ممنوع لمرضى الضغط: ($medName) يرفع ضغط الدم. البديل: بخاخ محلول ملحي أو دواء برد خالٍ من مزيلات الاحتقان.";
    }
    if (str_contains($diseases, 'سكر') && in_array('steroid', $classes, true)) {
        $warnings[] = "تحذير سكري: الكورتيزون ($medName) يرفع سكر الدم بشدة ويتطلب تعديل جرعة الأنسولين تحت إشراف الطبيب.";
    }

    $pairs = [
        ['nsaid', 'aspirin', 'خطر حرق وقرحة ونزيف المعدة — البديل: باراسيتامول بعد استشارة الطبيب.'],
        ['nsaid', 'steroid', 'خطر شديد لقرحة ونزيف المعدة — البديل: باراسيتامول أو واقي معدة بإشراف طبي.'],
        ['nsaid', 'anticoagulant', 'خطر نزيف داخلي حاد مع دواء السيولة — يُمنع الجمع.'],
        ['nitrate', 'pde5', 'ممنوع تماماً: هبوط حاد ومميت في ضغط الدم بين النترات والسيلدينافيل.'],
        ['statin', 'macrolide', 'خطر تلف العضلات وإصابة الكلى بين الستاتين ومضادات الماكروليد.'],
        ['ace_arb', 'potassium_diuretic', 'خطر ارتفاع البوتاسيوم بالدم (Hyperkalemia) — يتطلب متابعة طبيب قلب.'],
        ['opioid', 'benzo', 'تحذير صندوق أسود: خطر بطء أو توقف التنفس عند دمج الأفيونات مع المهدئات.'],
    ];

    foreach ($patient['medications'] ?? [] as $existing) {
        $otherClasses = detect_drug_classes_php($existing['name'] ?? '');
        foreach ($pairs as [$a, $b, $msg]) {
            if ((in_array($a, $classes, true) && in_array($b, $otherClasses, true))
                || (in_array($b, $classes, true) && in_array($a, $otherClasses, true))) {
                $warnings[] = "تداخل بين ($medName) و({$existing['name']}): $msg";
            }
        }
    }

    return $warnings;
}
