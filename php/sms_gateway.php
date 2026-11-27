<?php
/**
 * sms_gateway.php — بوابة إشعارات SMS المحلية (جاهزة للربط لاحقاً مع أي شركة SMS)
 * تدعم الهواتف القديمة عبر رسائل SMS النصية القصيرة بدون تكلفة حالياً (وضع التسجيل المحلي)
 * وعند التسليم لشركة Backend، يكفي تفعيل الإرسال الحقيقي داخل دالة dispatch_sms_notification().
 */

function dispatch_sms_notification(array &$store, string $patientId, string $phone, string $type, string $message): array {
    $entry = [
        'id' => 'SMS-' . random_int(1000, 9999),
        'datetime' => date('Y-m-d H:i'),
        'patient_id' => $patientId,
        'phone' => $phone !== '' ? $phone : '01000000000',
        'channel' => 'SMS (يدعم الهواتف القديمة والذكية)',
        'type' => $type,
        'message' => $message,
        'delivery_status' => 'تم الإرسال (بوابة محلية جاهزة للربط)'
    ];

    if (!isset($store['sms_logs']) || !is_array($store['sms_logs'])) {
        $store['sms_logs'] = [];
    }
    array_unshift($store['sms_logs'], $entry);

    /*
     * ------------------------------------------------------------------------
     * نقطة ربط شركة البرمجة (Production SMS Hook — اختياري عند النشر الفعلي):
     * يمكنك هنا تمرير $phone و $message إلى مزود SMS محلي (مثل VictoryLink أو Twilio)
     * ------------------------------------------------------------------------
     */

    return $entry;
}
