-- ============================================================================
-- schema.sql — هيكل قاعدة بيانات MySQL لمنظومة المحفظة الصحية القومية المشفرة
-- جاهز للاستيراد المباشر في phpMyAdmin (XAMPP / Laragon) عند التحول من JSON إلى MySQL
-- ============================================================================

CREATE DATABASE IF NOT EXISTS national_health_wallet
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE national_health_wallet;

-- 1. جدول المرضى والمرافق العائلي
CREATE TABLE patients (
  id VARCHAR(20) PRIMARY KEY,
  full_name VARCHAR(150) NOT NULL,
  national_id CHAR(14) NOT NULL UNIQUE,
  relation VARCHAR(60) DEFAULT 'مريض مستقل',
  blood_type VARCHAR(5) NOT NULL,
  governorate VARCHAR(60) NOT NULL,
  allergies TEXT,
  chronic_diseases TEXT,
  otp_code CHAR(6),
  otp_expires_at DATETIME,
  otp_active TINYINT(1) DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. جدول الأطباء وحالة الاعتماد لدى وزارة الصحة
CREATE TABLE doctors (
  id VARCHAR(20) PRIMARY KEY,
  full_name VARCHAR(150) NOT NULL,
  specialty VARCHAR(120) NOT NULL,
  syndicate_id VARCHAR(40) NOT NULL UNIQUE,
  national_id CHAR(14) NOT NULL,
  graduation_cert VARCHAR(150) NOT NULL,
  syndicate_card VARCHAR(120) NOT NULL,
  governorate VARCHAR(60) NOT NULL,
  facility_type ENUM('مستشفى حكومي','مستشفى خاص','عيادة خاصة') DEFAULT 'مستشفى حكومي',
  facility_name VARCHAR(150) NOT NULL,
  status ENUM('قيد المراجعة','معتمد','مرفوض') DEFAULT 'قيد المراجعة',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 3. جدول السجل الطبي الموحد والروشتات الإلكترونية
CREATE TABLE medical_records (
  id VARCHAR(30) PRIMARY KEY,
  patient_id VARCHAR(20) NOT NULL,
  doctor_id VARCHAR(20),
  record_date DATE NOT NULL,
  record_type ENUM('روشتة إلكترونية','تحاليل معملية','أشعة تشخيصية') NOT NULL,
  diagnosis_icd10 VARCHAR(180) NOT NULL,
  governorate VARCHAR(60) NOT NULL,
  facility_name VARCHAR(150) NOT NULL,
  details TEXT,
  FOREIGN KEY (patient_id) REFERENCES patients(id) ON DELETE CASCADE
);

-- 4. جدول الأدوية والمنبهات الدوائية
CREATE TABLE medications (
  id VARCHAR(20) PRIMARY KEY,
  patient_id VARCHAR(20) NOT NULL,
  med_name VARCHAR(150) NOT NULL,
  dosage VARCHAR(120) NOT NULL,
  alert_time TIME NOT NULL,
  duration VARCHAR(60) NOT NULL,
  source ENUM('روشتة طبيب','إضافة شخصية') NOT NULL,
  taken_today TINYINT(1) DEFAULT 0,
  FOREIGN KEY (patient_id) REFERENCES patients(id) ON DELETE CASCADE
);

-- 5. جدول سجل الخصوصية والوصول (Transparency Audit Log)
CREATE TABLE audit_logs (
  id INT AUTO_INCREMENT PRIMARY KEY,
  patient_id VARCHAR(20) NOT NULL,
  doctor_name VARCHAR(150) NOT NULL,
  governorate VARCHAR(60) NOT NULL,
  facility_name VARCHAR(150) NOT NULL,
  auth_method VARCHAR(40) NOT NULL,
  action_desc VARCHAR(255) NOT NULL,
  logged_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (patient_id) REFERENCES patients(id) ON DELETE CASCADE
);
