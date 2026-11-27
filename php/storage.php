<?php
/**
 * ============================================================================
 * ملف: php/storage.php
 * الوظيفة: الحفظ المحلي في seed_data.json + إنشاء ملف JSON مستقل لكل مريض
 * + تحديث ملفات إكسيل (patients_excel.csv و doctors_excel.csv) تلقائياً عند كل تعديل!
 * ============================================================================
 */

require_once __DIR__ . '/config.php';

function load_store(): array {
    if (!file_exists(DATA_FILE)) {
        json_response(['ok' => false, 'message' => 'ملف البيانات غير موجود'], 500);
    }
    $content = file_get_contents(DATA_FILE);
    $data = json_decode($content ?: '{}', true);
    return is_array($data) ? $data : [];
}

function save_store(array $data): bool {
    $encoded = json_encode($data, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT);
    $ok = file_put_contents(DATA_FILE, $encoded, LOCK_EX) !== false;
    if ($ok) {
        sync_per_patient_files_and_excel($data);
    }
    return $ok;
}

# مزامنة ملف JSON خاص بكل مريض + تحديث ملفي Excel CSV تلقائياً عند كل تعديل في الموقع
function sync_per_patient_files_and_excel(array $data): void {
    $patientsDir = __DIR__ . '/data/patients';
    $exportsDir  = __DIR__ . '/data/exports';
    if (!is_dir($patientsDir)) @mkdir($patientsDir, 0775, true);
    if (!is_dir($exportsDir))  @mkdir($exportsDir, 0775, true);

    // 1. ملف JSON مستقل لكل مريض
    foreach ($data['patients'] ?? [] as $p) {
        $pid = preg_replace('/[^A-Za-z0-9_-]/', '', $p['id'] ?? 'PAT');
        @file_put_contents(
            "$patientsDir/{$pid}.json",
            json_encode($p, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT),
            LOCK_EX
        );
    }

    // 2. تحديث ملف إكسيل المرضى (UTF-8 BOM لفتح العربي مباشرة في Microsoft Excel)
    $fp = @fopen("$exportsDir/patients_excel.csv", 'w');
    if ($fp) {
        fwrite($fp, "\xEF\xBB\xBF");
        fputcsv($fp, ['معرف المريض', 'الاسم الرباعي', 'الرقم القومي', 'الهاتف', 'صلة القرابة', 'فصيلة الدم', 'المحافظة', 'الحساسية', 'الأمراض المزمنة', 'كود OTP']);
        foreach ($data['patients'] ?? [] as $p) {
            fputcsv($fp, [
                $p['id'] ?? '', $p['full_name'] ?? '', $p['national_id'] ?? '', $p['phone'] ?? '',
                $p['relation'] ?? '', $p['blood_type'] ?? '', $p['governorate'] ?? '',
                implode(' - ', $p['allergies'] ?? []), implode(' - ', $p['chronic_diseases'] ?? []),
                $p['otp']['code'] ?? ''
            ]);
        }
        fclose($fp);
    }

    // 3. تحديث ملف إكسيل الأطباء
    $fd = @fopen("$exportsDir/doctors_excel.csv", 'w');
    if ($fd) {
        fwrite($fd, "\xEF\xBB\xBF");
        fputcsv($fd, ['معرف الطبيب', 'اسم الطبيب', 'التخصص', 'رقم القيد النقابي', 'كود الطبيب OTP', 'المحافظة', 'المنشأة', 'الحالة']);
        foreach ($data['doctors'] ?? [] as $d) {
            fputcsv($fd, [
                $d['id'] ?? '', $d['name'] ?? '', $d['specialty'] ?? '', $d['syndicate_id'] ?? '',
                $d['doctor_otp'] ?? '', $d['governorate'] ?? '', $d['facility_name'] ?? '', $d['status'] ?? ''
            ]);
        }
        fclose($fd);
    }
}

function generate_otp_code(): string {
    return str_pad((string) random_int(100000, 999999), 6, '0', STR_PAD_LEFT);
}
