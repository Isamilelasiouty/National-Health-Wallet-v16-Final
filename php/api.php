<?php
/**
 * api.php — نقطة الربط الموحدة (REST Router)
 * يدعم: تسجيل/دخول المريض بـ OTP، تسجيل/دخول الطبيب بـ OTP ثابت، فتح الجلسة بـ Dual-OTP،
 * سجل المعاينات للأدمن، حاسبة السكر وSMS، ومحرك التفاعلات الدوائية.
 */

require_once __DIR__ . '/storage.php';
require_once __DIR__ . '/sms_gateway.php';
require_once __DIR__ . '/drug_safety.php';

$action = $_GET['action'] ?? '';
$input  = get_json_input();
$store  = load_store();

switch ($action) {
    case 'state':
        json_response(['ok' => true, 'data' => $store]);
        break;

    case 'register_patient':
        $fullName   = trim($input['full_name'] ?? '');
        $nationalId = trim($input['national_id'] ?? '');
        if ($fullName === '') {
            json_response(['ok' => false, 'message' => 'يرجى إدخال الاسم.'], 422);
        }
        if ($nationalId === '') { $nationalId = 'غير مسجل (اختياري)'; }
        $newId = 'PAT-' . random_int(2000, 9999);
        $allergies = array_values(array_filter(array_map('trim', explode('،', str_replace(',', '،', $input['allergies'] ?? '')))));
        $chronic   = array_values(array_filter(array_map('trim', explode('،', str_replace(',', '،', $input['chronic_diseases'] ?? '')))));

        $newPatient = [
            'id' => $newId,
            'full_name' => $fullName,
            'national_id' => $nationalId,
            'phone' => trim($input['phone'] ?? '01000000000'),
            'relation' => trim($input['relation'] ?? 'مريض مستقل'),
            'blood_type' => trim($input['blood_type'] ?? 'O+'),
            'governorate' => trim($input['governorate'] ?? 'القاهرة'),
            'allergies' => $allergies,
            'chronic_diseases' => $chronic,
            'otp' => ['code' => generate_otp_code(), 'expires_at' => date('Y-m-d H:i', strtotime('+30 minutes')), 'active' => true],
            'alert_settings' => ['lead_minutes' => 15, 'sms_whatsapp' => true, 'notify_companion' => true, 'upcoming_visit' => true, 'file_access_alert' => true],
            'glucose_readings' => [],
            'medications' => [],
            'records' => [],
            'audit_logs' => [[
                'datetime' => date('Y-m-d H:i'), 'doctor' => 'النظام المشفر', 'doctor_otp' => '—',
                'governorate' => trim($input['governorate'] ?? 'القاهرة'), 'facility' => 'بوابة التسجيل الذاتي',
                'auth_method' => 'تشفير طرفي', 'action' => 'إنشاء المحفظة الصحية المشفرة',
            ]],
        ];

        $store['patients'][] = $newPatient;
        $store['active_patient_id'] = $newId;
        save_store($store);
        json_response(['ok' => true, 'patient' => $newPatient, 'data' => $store]);
        break;

    // تسجيل دخول مريض بـ OTP أو الرقم القومي
    case 'patient_login_otp':
        $cred = trim($input['credential'] ?? '');
        foreach ($store['patients'] as $p) {
            if ($p['national_id'] === $cred || ($p['otp']['code'] ?? '') === $cred) {
                $store['active_patient_id'] = $p['id'];
                save_store($store);
                json_response(['ok' => true, 'patient' => $p, 'data' => $store]);
            }
        }
        json_response(['ok' => false, 'message' => 'لم يتم العثور على مريض بهذا الكود أو الرقم القومي.'], 404);
        break;

    // تسجيل طبيب جديد وتوليد كود OTP ثابت خاص به
    case 'register_doctor':
        $name = trim($input['name'] ?? '');
        $specialty = trim($input['specialty'] ?? '');
        $syndicateId = trim($input['syndicate_id'] ?? '');
        if ($name === '' || $specialty === '' || $syndicateId === '') {
            json_response(['ok' => false, 'message' => 'يرجى استكمال بيانات الطبيب ورقم القيد النقابي.'], 422);
        }
        $docOtp = generate_otp_code();
        $newDoc = [
            'id' => 'DOC-' . random_int(400, 999),
            'name' => $name,
            'specialty' => $specialty,
            'syndicate_id' => $syndicateId,
            'doctor_otp' => $docOtp,
            'avatar' => 'assets/doc-1.jpg',
            'governorate' => trim($input['governorate'] ?? 'القاهرة'),
            'facility_type' => trim($input['facility_type'] ?? 'مستشفى حكومي'),
            'facility_name' => trim($input['facility_name'] ?? 'مستشفى عام'),
            'status' => 'قيد المراجعة',
            'documents' => [
                'national_id' => trim($input['national_id'] ?? 'موثق'),
                'graduation_cert' => trim($input['graduation_cert'] ?? 'شهادة بكالوريوس طب'),
                'syndicate_card' => "كارنيه #$syndicateId",
            ],
        ];
        $store['doctors'][] = $newDoc;
        $store['active_doctor'] = $newDoc;
        save_store($store);
        json_response(['ok' => true, 'doctor' => $newDoc, 'data' => $store]);
        break;

    // فتح جلسة المعاينة بالتحقق المزدوج (Doctor OTP + Patient OTP) وتوثيقها في بانل الأدمن
    case 'open_session':
        $patientOtp = trim($input['patient_otp'] ?? $input['otp'] ?? '');
        $doctorOtp  = trim($input['doctor_otp'] ?? ($store['active_doctor']['doctor_otp'] ?? ''));

        $matchedDoc = null;
        foreach ($store['doctors'] as $d) {
            if (($d['doctor_otp'] ?? '') === $doctorOtp) {
                $matchedDoc = $d;
                break;
            }
        }
        if (!$matchedDoc) {
            json_response(['ok' => false, 'message' => 'كود OTP الخاص بالطبيب غير صحيح.'], 404);
        }

        $store['active_doctor'] = $matchedDoc;
        $foundPatient = null;
        foreach ($store['patients'] as &$p) {
            if (($p['otp']['active'] ?? false) && ($p['otp']['code'] ?? '') === $patientOtp) {
                $now = date('Y-m-d H:i');
                array_unshift($p['audit_logs'], [
                    'datetime' => $now,
                    'doctor' => $matchedDoc['name'],
                    'doctor_otp' => $doctorOtp,
                    'governorate' => $matchedDoc['governorate'],
                    'facility' => $matchedDoc['facility_name'],
                    'auth_method' => "Dual-OTP (طبيب $doctorOtp + مريض $patientOtp)",
                    'action' => 'فتح جلسة معاينة طبية موثقة',
                ]);
                if (!isset($store['examination_logs'])) $store['examination_logs'] = [];
                array_unshift($store['examination_logs'], [
                    'id' => 'EXM-' . random_int(600, 999),
                    'datetime' => $now,
                    'doctor_name' => $matchedDoc['name'],
                    'doctor_otp' => $doctorOtp,
                    'patient_name' => $p['full_name'],
                    'patient_otp' => $patientOtp,
                    'governorate' => $matchedDoc['governorate'],
                    'facility' => $matchedDoc['facility_name'],
                    'summary' => "دخل {$matchedDoc['name']} لمعاينة ملف المريض {$p['full_name']}",
                ]);
                $foundPatient = $p;
                break;
            }
        }
        unset($p);
        if (!$foundPatient) {
            json_response(['ok' => false, 'message' => 'كود OTP الخاص بالمريض غير صحيح أو تم إنهاء الجلسة.'], 404);
        }
        save_store($store);
        json_response(['ok' => true, 'patient' => $foundPatient, 'doctor' => $matchedDoc, 'data' => $store]);
        break;

    case 'log_glucose':
        $patientId = $input['patient_id'] ?? $store['active_patient_id'];
        $value     = (int) ($input['value'] ?? 0);
        $context   = trim($input['context'] ?? 'صائم');
        $phone     = trim($input['phone'] ?? '');
        if ($value < 30 || $value > 600) json_response(['ok' => false, 'message' => 'قراءة السكر يجب أن تكون بين 30 و 600.'], 422);

        $status = 'طبيعي'; $needsSms = false; $smsType = '';
        if ($value < 70) { $status = 'هبوط سكر (حرج)'; $needsSms = true; $smsType = 'تحذير هبوط سكر عاجل'; }
        elseif ($value >= 250) { $status = 'ارتفاع شديد (حرج)'; $needsSms = true; $smsType = 'تحذير ارتفاع سكر شديد'; }
        elseif (($context === 'صائم' && $value > 130) || ($context !== 'صائم' && $value > 180)) { $status = 'مرتفع'; $needsSms = true; $smsType = 'تنبيه ارتفاع السكر'; }

        $smsEntry = null;
        foreach ($store['patients'] as &$p) {
            if ($p['id'] === $patientId) {
                if ($phone !== '') $p['phone'] = $phone;
                if (!isset($p['glucose_readings'])) $p['glucose_readings'] = [];
                array_unshift($p['glucose_readings'], ['id' => 'GLU-' . random_int(100, 999), 'datetime' => date('Y-m-d H:i'), 'value' => $value, 'context' => $context, 'status' => $status, 'sms_sent' => $needsSms]);
                if ($needsSms) {
                    $smsMsg = "تنبيه المحفظة الصحية ({$p['full_name']}): قياس السكر {$value} mg/dL ({$context}) — الحالة: {$status}.";
                    $smsEntry = dispatch_sms_notification($store, $patientId, $p['phone'] ?? '01000000000', $smsType, $smsMsg);
                }
                break;
            }
        }
        unset($p);
        save_store($store);
        json_response(['ok' => true, 'status_label' => $status, 'sms_sent' => $needsSms, 'sms' => $smsEntry, 'data' => $store]);
        break;

    case 'trigger_insulin_reminder':
        $patientId = $input['patient_id'] ?? $store['active_patient_id'];
        $smsEntry = null;
        foreach ($store['patients'] as $p) {
            if ($p['id'] === $patientId) {
                $med = $p['medications'][0] ?? ['name' => 'جرعة الأنسولين', 'dosage' => 'الجرعة المقررة', 'time' => date('H:i')];
                $msg = "تذكير المحفظة الصحية: حان موعد ({$med['name']} — {$med['dosage']}) للمريض {$p['full_name']} الساعة {$med['time']}.";
                $smsEntry = dispatch_sms_notification($store, $patientId, $p['phone'] ?? '01000000000', 'تذكير موعد الأنسولين', $msg);
                break;
            }
        }
        save_store($store);
        json_response(['ok' => true, 'sms' => $smsEntry, 'data' => $store]);
        break;

    case 'refresh_otp':
    case 'revoke_otp':
        $patientId = $input['patient_id'] ?? $store['active_patient_id'];
        foreach ($store['patients'] as &$p) {
            if ($p['id'] === $patientId) {
                if ($action === 'refresh_otp') $p['otp'] = ['code' => generate_otp_code(), 'expires_at' => date('Y-m-d H:i', strtotime('+30 minutes')), 'active' => true];
                else $p['otp']['active'] = false;
                break;
            }
        }
        unset($p);
        save_store($store);
        json_response(['ok' => true, 'data' => $store]);
        break;

    case 'confirm_dose':
        foreach ($store['patients'] as &$p) {
            if ($p['id'] === ($input['patient_id'] ?? '')) {
                foreach ($p['medications'] as &$m) { if ($m['id'] === ($input['med_id'] ?? '')) $m['taken_today'] = true; }
                unset($m);
            }
        }
        unset($p);
        save_store($store);
        json_response(['ok' => true, 'data' => $store]);
        break;

    case 'add_med':
        $name = trim($input['name'] ?? '');
        if ($name === '') json_response(['ok' => false, 'message' => 'يرجى إدخال اسم الدواء.'], 422);
        $safetyWarnings = [];
        foreach ($store['patients'] as &$p) {
            if ($p['id'] === ($input['patient_id'] ?? '')) {
                $safetyWarnings = check_drug_safety_php($name, $p);
                $p['medications'][] = ['id' => 'MED-' . random_int(100, 999), 'name' => $name, 'dosage' => trim($input['dosage'] ?? 'قرص'), 'time' => trim($input['time'] ?? '09:00'), 'duration' => trim($input['duration'] ?? '7 أيام'), 'source' => 'إضافة شخصية', 'taken_today' => false];
            }
        }
        unset($p);
        save_store($store);
        json_response(['ok' => true, 'safety_warnings' => $safetyWarnings, 'data' => $store]);
        break;

    case 'delete_med':
        foreach ($store['patients'] as &$p) {
            if ($p['id'] === ($input['patient_id'] ?? '')) {
                $p['medications'] = array_values(array_filter($p['medications'], fn($m) => $m['id'] !== ($input['med_id'] ?? '')));
            }
        }
        unset($p);
        save_store($store);
        json_response(['ok' => true, 'data' => $store]);
        break;

    case 'update_alert_settings':
        foreach ($store['patients'] as &$p) {
            if ($p['id'] === ($input['patient_id'] ?? '')) {
                $p['alert_settings'] = array_merge($p['alert_settings'], $input['settings'] ?? []);
            }
        }
        unset($p);
        save_store($store);
        json_response(['ok' => true, 'data' => $store]);
        break;

    case 'verify_doctor':
        $query = mb_strtolower(trim($_GET['q'] ?? ''));
        $matches = array_values(array_filter($store['doctors'], fn($d) => $query !== '' && (str_contains(mb_strtolower($d['name']), $query) || str_contains(mb_strtolower($d['syndicate_id']), $query))));
        json_response(['ok' => true, 'results' => $matches]);
        break;

    case 'update_doctor_location':
        $store['active_doctor']['governorate']   = trim($input['governorate'] ?? $store['active_doctor']['governorate']);
        $store['active_doctor']['facility_type'] = trim($input['facility_type'] ?? $store['active_doctor']['facility_type']);
        $store['active_doctor']['facility_name'] = trim($input['facility_name'] ?? $store['active_doctor']['facility_name']);
        save_store($store);
        json_response(['ok' => true, 'data' => $store]);
        break;

    case 'issue_rx':
        $patientId = $input['patient_id'] ?? '';
        $diagnosis = trim($input['diagnosis'] ?? '');
        $items     = $input['medications'] ?? [];
        if ($patientId === '' || $diagnosis === '' || empty($items)) json_response(['ok' => false, 'message' => 'أدخل التشخيص ودواءً واحداً على الأقل.'], 422);

        $doc = $store['active_doctor'];
        $rxNumber = 'RX-' . date('Y') . '-' . random_int(100, 999);
        $medSummary = [];
        $patientName = '';
        $safetyWarnings = [];

        foreach ($store['patients'] as &$p) {
            if ($p['id'] === $patientId) {
                $patientName = $p['full_name'];
                foreach ($items as $item) {
                    $safetyWarnings = array_merge($safetyWarnings, check_drug_safety_php($item['name'], $p));
                    $medSummary[] = $item['name'] . ' (' . $item['dosage'] . ')';
                    $p['medications'][] = ['id' => 'MED-' . random_int(100, 999), 'name' => $item['name'], 'dosage' => $item['dosage'], 'time' => $item['time'] ?? '09:00', 'duration' => $item['duration'] ?? '7 أيام', 'source' => 'روشتة طبيب', 'taken_today' => false];
                }
                array_unshift($p['records'], ['id' => $rxNumber, 'date' => date('Y-m-d'), 'type' => 'روشتة إلكترونية', 'title' => $diagnosis, 'governorate' => $doc['governorate'], 'facility' => $doc['facility_name'], 'doctor' => $doc['name'], 'details' => implode(' — ', $medSummary)]);
                break;
            }
        }
        unset($p);

        array_unshift($store['issued_prescriptions'], ['rx_number' => $rxNumber, 'date' => date('Y-m-d'), 'patient_name' => $patientName, 'governorate' => $doc['governorate'], 'facility' => $doc['facility_name'], 'diagnosis' => $diagnosis, 'medications' => implode('، ', $medSummary), 'sync_status' => 'مُرحّلة للمحفظة']);
        save_store($store);
        json_response(['ok' => true, 'rx_number' => $rxNumber, 'safety_warnings' => $safetyWarnings, 'data' => $store]);
        break;

    case 'doctor_decision':
        foreach ($store['doctors'] as &$d) {
            if ($d['id'] === ($input['doctor_id'] ?? '')) $d['status'] = (($input['decision'] ?? '') === 'approve') ? 'معتمد' : 'مرفوض';
        }
        unset($d);
        save_store($store);
        json_response(['ok' => true, 'data' => $store]);
        break;

    default:
        json_response(['ok' => false, 'message' => 'طلب غير معروف'], 400);
}
