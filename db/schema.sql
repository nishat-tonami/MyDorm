CREATE DATABASE IF NOT EXISTS mydorm;
USE mydorm;

CREATE TABLE IF NOT EXISTS users (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  name          VARCHAR(100) NOT NULL,
  email         VARCHAR(100) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role          ENUM('student', 'admin') NOT NULL DEFAULT 'student',
  created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS students (
  id           INT AUTO_INCREMENT PRIMARY KEY,
  user_id      INT         NOT NULL UNIQUE,
  reg_number   VARCHAR(20) NOT NULL UNIQUE,
  department   VARCHAR(100),
  session      VARCHAR(20),
  phone        VARCHAR(20),
  photo_path   VARCHAR(255),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS buildings (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  name        VARCHAR(100) NOT NULL,
  description TEXT,
  created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS blocks (
  id           INT AUTO_INCREMENT PRIMARY KEY,
  building_id  INT          NOT NULL,
  name         VARCHAR(100) NOT NULL,
  block_prefix VARCHAR(5)   NOT NULL,
  created_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (building_id) REFERENCES buildings(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS rooms (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  block_id    INT         NOT NULL,
  room_number VARCHAR(20) NOT NULL,
  floor       INT         NOT NULL,
  capacity    INT         NOT NULL DEFAULT 4,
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
  student_id INT NOT NULL UNIQUE,
  status     ENUM('pending','approved','rejected','allocated','waitlisted') NOT NULL DEFAULT 'pending',
  applied_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS allocations (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  student_id INT  NOT NULL,
  bed_id     INT  NOT NULL,
  status     ENUM('active', 'inactive') NOT NULL DEFAULT 'active',
  start_date DATE NOT NULL,
  end_date   DATE,
  UNIQUE KEY unique_active_bed (bed_id, status),
  FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE,
  FOREIGN KEY (bed_id)     REFERENCES beds(id)     ON DELETE CASCADE
);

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

CREATE TABLE IF NOT EXISTS complaints (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  student_id  INT          NOT NULL,
  subject     VARCHAR(255) NOT NULL,
  description TEXT         NOT NULL,
  status      ENUM('pending', 'in_progress', 'resolved') NOT NULL DEFAULT 'pending',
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