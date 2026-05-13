CREATE DATABASE IF NOT EXISTS spinelab_chiro
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE spinelab_chiro;

CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  email VARCHAR(160) NOT NULL UNIQUE,
  phone VARCHAR(40) NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('customer', 'admin') NOT NULL DEFAULT 'customer',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS services (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(160) NOT NULL,
  description TEXT,
  duration INT NOT NULL,
  price DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
  UNIQUE KEY unique_service_name (name)
);

CREATE TABLE IF NOT EXISTS appointments (
  id INT AUTO_INCREMENT PRIMARY KEY,
  customer_id INT NOT NULL,
  service_id INT NOT NULL,
  appointment_date DATE NOT NULL,
  appointment_time TIME NOT NULL,
  notes TEXT,
  status ENUM('pending', 'approved', 'rejected', 'completed', 'cancelled') NOT NULL DEFAULT 'pending',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_appointments_customer
    FOREIGN KEY (customer_id) REFERENCES users(id)
    ON DELETE CASCADE,
  CONSTRAINT fk_appointments_service
    FOREIGN KEY (service_id) REFERENCES services(id)
    ON DELETE RESTRICT,
  INDEX idx_appointments_date_time (appointment_date, appointment_time),
  INDEX idx_appointments_status (status),
  INDEX idx_appointments_customer (customer_id)
);

CREATE TABLE IF NOT EXISTS availability (
  id INT AUTO_INCREMENT PRIMARY KEY,
  date DATE NOT NULL,
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  is_available BOOLEAN NOT NULL DEFAULT TRUE,
  UNIQUE KEY unique_availability_slot (date, start_time),
  INDEX idx_availability_date (date)
);

INSERT INTO services (name, description, duration, price) VALUES
  ('Initial Chiropractic Consultation', 'Full posture, spine, and mobility assessment with first adjustment planning.', 60, 180.00),
  ('Chiropractic Adjustment', 'Focused spinal adjustment session for existing patients.', 30, 120.00),
  ('Posture and Mobility Therapy', 'Guided mobility work, ergonomic advice, and corrective movement support.', 45, 150.00)
ON DUPLICATE KEY UPDATE
  description = VALUES(description),
  duration = VALUES(duration),
  price = VALUES(price);

INSERT INTO availability (date, start_time, end_time, is_available) VALUES
  (CURDATE(), '09:00:00', '09:30:00', TRUE),
  (CURDATE(), '10:00:00', '10:30:00', TRUE),
  (DATE_ADD(CURDATE(), INTERVAL 1 DAY), '09:00:00', '09:30:00', TRUE),
  (DATE_ADD(CURDATE(), INTERVAL 1 DAY), '11:00:00', '11:30:00', TRUE),
  (DATE_ADD(CURDATE(), INTERVAL 2 DAY), '14:00:00', '14:30:00', TRUE)
ON DUPLICATE KEY UPDATE is_available = VALUES(is_available);
