-- Delight Captures Database Setup Script
-- Run this script in MySQL before starting the backend server.

CREATE DATABASE IF NOT EXISTS delight_captures
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE delight_captures;

CREATE TABLE IF NOT EXISTS bookings (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  name VARCHAR(120) NOT NULL,
  phone VARCHAR(10) NOT NULL,
  category VARCHAR(60) NOT NULL,
  budget_range VARCHAR(80) NOT NULL DEFAULT '',
  notes VARCHAR(1000) NOT NULL DEFAULT '',
  address VARCHAR(500) NOT NULL,
  booking_date DATE NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_booking_date (booking_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
