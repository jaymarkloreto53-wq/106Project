-- Run this ONCE in phpMyAdmin (SQL tab) if you already imported an older wanderlux.sql
-- and want to keep your data. It lets bookings be saved without a payment method.
USE wanderlux;
ALTER TABLE bookings
  MODIFY payment_method VARCHAR(30) NOT NULL DEFAULT 'Not required';
UPDATE bookings SET payment_method = 'Not required';
