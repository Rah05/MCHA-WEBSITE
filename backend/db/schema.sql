-- M.CHA database schema (MySQL 8+). Harpreet owns this file; add tables as stories need them.
-- Run with: npm run db:setup   (from backend/, reads DATABASE_URL from .env)
-- Safe to re-run: tables use IF NOT EXISTS and seed rows use INSERT IGNORE.

CREATE TABLE IF NOT EXISTS roles (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(30) NOT NULL UNIQUE  -- 'admin', 'staff', 'customer', 'wholesale'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 'wholesale' is a business account an admin has approved to see wholesale prices (SCRUM-89).
INSERT IGNORE INTO roles (name) VALUES ('admin'), ('staff'), ('customer'), ('wholesale');

CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  email VARCHAR(255) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role_id INT NOT NULL,
  first_name VARCHAR(100),
  last_name VARCHAR(100),
  reset_token VARCHAR(255),
  reset_token_expires DATETIME,          -- stored in UTC
  token_version INT NOT NULL DEFAULT 0,  -- in every login token; +1 signs the user out everywhere (SCRUM-101)
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_users_role FOREIGN KEY (role_id) REFERENCES roles(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Products: matcha, roasted tea, teaware, and pop-up drinks (SCRUM-17, SCRUM-18).
-- Fields match the admin products page. Prices are in dollars.
CREATE TABLE IF NOT EXISTS products (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(150) NOT NULL UNIQUE,
  description TEXT,
  category VARCHAR(50) NOT NULL,          -- 'Matcha', 'Roasted tea', 'Teaware', 'Drinks (pop-up)'
  price DECIMAL(10,2) NOT NULL,
  wholesale_price DECIMAL(10,2),          -- NULL = not sold wholesale. Never show this to customers
  stock INT NOT NULL DEFAULT 0,
  stock_label VARCHAR(50),                -- shown instead of a count, e.g. 'Made to order', 'Seasonal'
  image_url VARCHAR(500),
  is_available BOOLEAN NOT NULL DEFAULT TRUE,  -- FALSE hides it from the shop without deleting it
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT chk_products_price CHECK (price >= 0),
  CONSTRAINT chk_products_wholesale CHECK (wholesale_price IS NULL OR wholesale_price >= 0),
  CONSTRAINT chk_products_stock CHECK (stock >= 0),
  INDEX idx_products_category (category)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Orders: one row per checkout. user_id is NULL for guest checkout.
CREATE TABLE IF NOT EXISTS orders (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT,
  customer_email VARCHAR(255) NOT NULL,   -- copied at checkout so guest orders have a contact
  customer_name VARCHAR(200),
  customer_phone VARCHAR(50),             -- contact + shipping details from checkout (SCRUM-86)
  shipping_address VARCHAR(200),
  shipping_address2 VARCHAR(100),         -- apartment, suite, etc.
  shipping_city VARCHAR(100),
  shipping_state VARCHAR(100),
  shipping_zip VARCHAR(20),
  shipping_country VARCHAR(100),
  order_type ENUM('retail', 'wholesale') NOT NULL DEFAULT 'retail',
  status ENUM('pending','paid','preparing','ready','fulfilled','cancelled','refunded') NOT NULL DEFAULT 'pending',
  subtotal DECIMAL(10,2) NOT NULL,
  shipping_cost DECIMAL(10,2) NOT NULL DEFAULT 0,  -- total = subtotal + shipping_cost (SCRUM-86)
  total DECIMAL(10,2) NOT NULL,
  square_payment_id VARCHAR(100) UNIQUE,  -- set once Square confirms payment
  notes TEXT,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_orders_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
  CONSTRAINT chk_orders_amounts CHECK (subtotal >= 0 AND total >= 0),
  INDEX idx_orders_user (user_id),
  INDEX idx_orders_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Order items: the products in each order. Name and price are copied at checkout,
-- so old orders stay correct if a product is renamed or repriced later.
CREATE TABLE IF NOT EXISTS order_items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  order_id INT NOT NULL,
  product_id INT NOT NULL,
  product_name VARCHAR(150) NOT NULL,
  unit_price DECIMAL(10,2) NOT NULL,
  quantity INT NOT NULL,
  CONSTRAINT fk_order_items_order FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
  -- A product that has been ordered can't be deleted; set is_available = FALSE instead
  CONSTRAINT fk_order_items_product FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE RESTRICT,
  CONSTRAINT chk_order_items_quantity CHECK (quantity > 0),
  CONSTRAINT chk_order_items_price CHECK (unit_price >= 0),
  INDEX idx_order_items_order (order_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Order status history: one row per status change (SCRUM-103).
CREATE TABLE IF NOT EXISTS order_status_history (
  id INT AUTO_INCREMENT PRIMARY KEY,
  order_id INT NOT NULL,
  status ENUM('pending','paid','preparing','ready','fulfilled','cancelled','refunded') NOT NULL,
  note TEXT,
  changed_by INT,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_osh_order FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
  CONSTRAINT fk_osh_user FOREIGN KEY (changed_by) REFERENCES users(id) ON DELETE SET NULL,
  INDEX idx_osh_order (order_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Wholesale inquiries from the wholesale page form (SCRUM-90, SCRUM-91). Every submission
-- is saved here first, so nothing is lost if the notification email fails. user_id is NULL
-- when a guest sends the form. status tracks the owner's follow-up.
CREATE TABLE IF NOT EXISTS wholesale_inquiries (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT,
  contact_name VARCHAR(200) NOT NULL,
  email VARCHAR(255) NOT NULL,
  phone VARCHAR(50),
  business_name VARCHAR(200) NOT NULL,
  business_type VARCHAR(100) NOT NULL,    -- from the form's list, e.g. 'Cafe or coffee shop'
  location VARCHAR(200) NOT NULL,         -- city, state
  monthly_volume VARCHAR(200),            -- free text, e.g. '2 kg per month'
  website VARCHAR(500),
  message TEXT,                           -- optional questions or details
  wants_pricing BOOLEAN NOT NULL DEFAULT FALSE,  -- ticked "I'd like to receive wholesale pricing"
  status ENUM('new', 'contacted', 'closed') NOT NULL DEFAULT 'new',
  admin_note TEXT,                        -- for the team only (admin Orders & Inquiries page)
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_wholesale_inquiries_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
  INDEX idx_wholesale_inquiries_status (status, created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
-- Add to schema.sql. Needs `users` (id) and a `popups` table (id, name, event_date, staff_needed).
-- If users.id is not a plain INT, change user_id below to match or the foreign keys will fail.
CREATE TABLE IF NOT EXISTS shifts (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  shift_date DATE NOT NULL,
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  type ENUM('Stand','Pop-up','Prep','Event') NOT NULL DEFAULT 'Stand',
  popup_id INT NULL,
  published BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_shift_date (shift_date)
);

CREATE TABLE IF NOT EXISTS time_entries (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  shift_id INT NULL,
  clock_in DATETIME NOT NULL,
  clock_out DATETIME NULL,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_open (user_id, clock_out)
);

-- Pop-ups on the public calendar (SCRUM-23, SCRUM-125). One row per pop-up day, so the
-- owner can move or cancel a single date without touching the rest. A weekly pop-up is
-- several rows that share a series_id. The staff schedules page counts shifts against
-- staff_needed (shifts.popup_id points here).
CREATE TABLE IF NOT EXISTS popups (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(150) NOT NULL,             -- full location name, e.g. 'EOC STUDIO Midtown'
  short_name VARCHAR(60) NOT NULL,        -- short label on the calendar, e.g. 'EOC Studio'
  area VARCHAR(100) NOT NULL,             -- city or neighborhood, e.g. 'Midtown'
  address VARCHAR(255) NOT NULL,
  map_query VARCHAR(255),                 -- what to search on Google Maps; the address when NULL
  description TEXT,
  event_date DATE NOT NULL,
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  staff_needed INT NOT NULL DEFAULT 2,
  status ENUM('scheduled', 'cancelled') NOT NULL DEFAULT 'scheduled',  -- cancelled ones leave the public calendar
  series_id CHAR(36),                     -- shared by the days of one weekly pop-up
  created_by INT,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_popups_user FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL,
  CONSTRAINT chk_popups_times CHECK (end_time > start_time),
  CONSTRAINT chk_popups_staff CHECK (staff_needed >= 0),
  UNIQUE KEY uq_popups_day (event_date, name, start_time),
  INDEX idx_popups_date (event_date, status),
  INDEX idx_popups_series (series_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Event booking requests from the /events/book form (SCRUM-24, SCRUM-70). reference is
-- the code the customer uses with their email to check the request's status (SCRUM-71).
CREATE TABLE IF NOT EXISTS event_bookings (
  id INT AUTO_INCREMENT PRIMARY KEY,
  reference CHAR(8) NOT NULL UNIQUE,      -- random, e.g. 'K7Q2M9XD'; ids are guessable, this is not
  user_id INT,                            -- NULL when a guest sends the form
  contact_name VARCHAR(200) NOT NULL,
  email VARCHAR(255) NOT NULL,
  phone VARCHAR(50),
  event_date DATE NOT NULL,
  guests INT NOT NULL,
  event_type VARCHAR(50) NOT NULL,        -- from the form's list, e.g. 'Birthday Party'
  location VARCHAR(200),                  -- city or venue, optional
  details TEXT,
  status ENUM('pending', 'approved', 'declined') NOT NULL DEFAULT 'pending',
  admin_note TEXT,                        -- for the team only; never sent to the customer
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_event_bookings_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
  CONSTRAINT chk_event_bookings_guests CHECK (guests BETWEEN 1 AND 10000),
  INDEX idx_event_bookings_status (status, event_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
