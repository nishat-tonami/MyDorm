CREATE DATABASE IF NOT EXISTS mydorm;
USE mydorm;

CREATE TABLE IF NOT EXISTS users (
  id                  INT AUTO_INCREMENT PRIMARY KEY,
  login_id            VARCHAR(50)  NOT NULL UNIQUE,
  name                VARCHAR(100) NOT NULL,
  email               VARCHAR(100) NOT NULL UNIQUE,
  password_hash       VARCHAR(255) NOT NULL,
  role                ENUM('student', 'admin') NOT NULL DEFAULT 'student',
  is_default_password BOOLEAN DEFAULT TRUE,
  created_at          TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  is_active           BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE IF NOT EXISTS students (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  user_id    INT         NOT NULL UNIQUE,
  reg_number VARCHAR(20) NOT NULL UNIQUE,
  department VARCHAR(100) NOT NULL,
  session    VARCHAR(20) NOT NULL,
  phone      VARCHAR(20) NOT NULL,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS otp_verifications (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  user_id    INT         NOT NULL,
  otp_hash   VARCHAR(255) NOT NULL,
  expires_at DATETIME    NOT NULL,
  used       BOOLEAN     DEFAULT FALSE,
  created_at TIMESTAMP   DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS refresh_tokens (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  user_id     INT NOT NULL,
  role                ENUM('student', 'admin') NOT NULL DEFAULT 'student',
  token_hash  VARCHAR(255) NOT NULL,
  family_id   VARCHAR(36) NOT NULL,
  status      ENUM('active', 'rotated', 'revoked') NOT NULL DEFAULT 'active',
  expires_at  DATETIME NOT NULL,
  created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  user_agent  VARCHAR(255),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Physical structure
CREATE TABLE IF NOT EXISTS buildings (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  name        VARCHAR(100) NOT NULL,
  description TEXT,
  status ENUM('active', 'maintenance') NOT NULL DEFAULT 'active',
  created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS blocks (
  id           INT AUTO_INCREMENT PRIMARY KEY,
  building_id  INT         NOT NULL,
  name         VARCHAR(100) NOT NULL,
  block_prefix VARCHAR(5)  NOT NULL,
  created_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  status ENUM('active', 'maintenance') NOT NULL DEFAULT 'active',
  FOREIGN KEY (building_id) REFERENCES buildings(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS rooms (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  block_id    INT         NOT NULL,
  room_number VARCHAR(20) NOT NULL,
  floor       INT         NOT NULL,
  capacity    INT         NOT NULL DEFAULT 4,
  status ENUM('active', 'maintenance') NOT NULL DEFAULT 'active',
  FOREIGN KEY (block_id) REFERENCES blocks(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS beds (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  room_id    INT         NOT NULL,
  bed_number VARCHAR(10) NOT NULL,
  status     ENUM('available', 'occupied', 'maintenance') NOT NULL DEFAULT 'available',
  FOREIGN KEY (room_id) REFERENCES rooms(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS applications (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  student_id INT NOT NULL,
  status     ENUM('pending', 'approved', 'rejected', 'allocated', 'waitlisted') NOT NULL DEFAULT 'pending',
  rejection_reason TEXT NULL,
  applied_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_applications_student_applied (student_id, applied_at, id),
  INDEX idx_applications_status (status),
  FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS application_infos (
  id INT AUTO_INCREMENT PRIMARY KEY,
  application_id INT NOT NULL UNIQUE,

  father_name VARCHAR(100) NOT NULL,
  father_phone VARCHAR(20) NOT NULL,
  mother_name VARCHAR(100) NOT NULL,
  mother_phone VARCHAR(20) NOT NULL,

  guardian_name VARCHAR(100) NOT NULL,
  guardian_relation VARCHAR(50) NOT NULL,
  guardian_phone VARCHAR(20) NOT NULL,

  present_address TEXT NOT NULL,
  permanent_address TEXT NOT NULL,

  blood_group VARCHAR(10) NOT NULL,
  medical_condition TEXT NULL,

  declaration_accepted BOOLEAN NOT NULL DEFAULT FALSE,

  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

  FOREIGN KEY (application_id) REFERENCES applications(id) ON DELETE CASCADE
);

-- Allocations (no unique_active_bed constraint — handled in transaction)
CREATE TABLE IF NOT EXISTS allocations (
  id                  INT AUTO_INCREMENT PRIMARY KEY,
  student_id          INT NOT NULL,
  bed_id              INT NOT NULL,
  status              ENUM('active', 'inactive') NOT NULL DEFAULT 'active',
  start_date          DATE NOT NULL,
  end_date            DATE,
  end_action          ENUM('vacated', 'reassigned', 'room_change') NULL,
  end_reason          TEXT NULL,
  ended_by_admin_id   INT NULL,
  INDEX idx_allocations_student_status (student_id, status),
  INDEX idx_allocations_bed_status (bed_id, status),
  FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE,
  FOREIGN KEY (bed_id) REFERENCES beds(id) ON DELETE CASCADE,
  FOREIGN KEY (ended_by_admin_id) REFERENCES users(id) ON DELETE SET NULL
);

-- Room change requests
CREATE TABLE IF NOT EXISTS room_change_requests (
  id             INT AUTO_INCREMENT PRIMARY KEY,
  student_id     INT  NOT NULL,
  current_bed_id INT  NOT NULL,
  reason         TEXT,
  status         ENUM('pending', 'approved', 'rejected') NOT NULL DEFAULT 'pending',
  created_at     TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (student_id)     REFERENCES students(id) ON DELETE CASCADE,
  FOREIGN KEY (current_bed_id) REFERENCES beds(id)     ON DELETE CASCADE
);

-- Complaints
CREATE TABLE IF NOT EXISTS complaints (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  student_id  INT          NOT NULL,
  subject     VARCHAR(255) NOT NULL,
  description TEXT         NOT NULL,
  status      ENUM('pending', 'in_progress', 'resolved','rejected') NOT NULL DEFAULT 'pending',
  created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS notices (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  admin_id   INT          NOT NULL,
  title      VARCHAR(255) NOT NULL,
  content    TEXT         NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (admin_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS meal_plans (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  admin_id   INT         NOT NULL,
  week_label VARCHAR(50) NOT NULL,
  plan       JSON        NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (admin_id) REFERENCES users(id) ON DELETE CASCADE
);