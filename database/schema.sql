CREATE DATABASE IF NOT EXISTS cafe_inventory_db;
USE cafe_inventory_db;

CREATE TABLE users (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  name          VARCHAR(100) NOT NULL,
  email         VARCHAR(150) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role          ENUM('admin','staff') NOT NULL DEFAULT 'staff',
  created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE categories (
  id    INT AUTO_INCREMENT PRIMARY KEY,
  name  VARCHAR(100) NOT NULL UNIQUE
);

CREATE TABLE suppliers (
  id             INT AUTO_INCREMENT PRIMARY KEY,
  name           VARCHAR(150) NOT NULL,
  contact_person VARCHAR(100),
  phone          VARCHAR(20),
  email          VARCHAR(150),
  address        VARCHAR(255),
  created_at     TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE items (
  id                   INT AUTO_INCREMENT PRIMARY KEY,
  name                 VARCHAR(150) NOT NULL,
  category_id          INT,
  supplier_id          INT,
  unit                 VARCHAR(20) NOT NULL,
  unit_price           DECIMAL(10,2) NOT NULL DEFAULT 0,
  current_stock        DECIMAL(10,2) NOT NULL DEFAULT 0,
  safety_stock_threshold DECIMAL(10,2) NOT NULL DEFAULT 0,
  created_at           TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at           TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL,
  FOREIGN KEY (supplier_id) REFERENCES suppliers(id) ON DELETE SET NULL
);

CREATE TABLE stock_transactions (
  id               INT AUTO_INCREMENT PRIMARY KEY,
  item_id          INT NOT NULL,
  change_qty       DECIMAL(10,2) NOT NULL,
  transaction_type ENUM('manual_update','bulk_add','po_receipt','sale_usage') NOT NULL,
  performed_by     INT,
  note             VARCHAR(255),
  created_at       TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (item_id) REFERENCES items(id) ON DELETE CASCADE,
  FOREIGN KEY (performed_by) REFERENCES users(id) ON DELETE SET NULL
);

CREATE TABLE alerts (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  item_id     INT NOT NULL,
  message     VARCHAR(255) NOT NULL,
  status      ENUM('open','resolved') NOT NULL DEFAULT 'open',
  created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  resolved_at TIMESTAMP NULL,
  FOREIGN KEY (item_id) REFERENCES items(id) ON DELETE CASCADE
);

CREATE TABLE purchase_orders (
  id           INT AUTO_INCREMENT PRIMARY KEY,
  supplier_id  INT NOT NULL,
  created_by   INT NOT NULL,
  approved_by  INT,
  status       ENUM('pending','approved','rejected','completed') NOT NULL DEFAULT 'pending',
  total_amount DECIMAL(10,2) NOT NULL DEFAULT 0,
  created_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  approved_at  TIMESTAMP NULL,
  FOREIGN KEY (supplier_id) REFERENCES suppliers(id),
  FOREIGN KEY (created_by) REFERENCES users(id),
  FOREIGN KEY (approved_by) REFERENCES users(id)
);

CREATE TABLE purchase_order_items (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  po_id      INT NOT NULL,
  item_id    INT NOT NULL,
  quantity   DECIMAL(10,2) NOT NULL,
  unit_price DECIMAL(10,2) NOT NULL,
  subtotal   DECIMAL(10,2) GENERATED ALWAYS AS (quantity * unit_price) STORED,
  FOREIGN KEY (po_id) REFERENCES purchase_orders(id) ON DELETE CASCADE,
  FOREIGN KEY (item_id) REFERENCES items(id)
);

CREATE TABLE invoices (
  id             INT AUTO_INCREMENT PRIMARY KEY,
  po_id          INT NOT NULL UNIQUE,
  invoice_number VARCHAR(50) NOT NULL UNIQUE,
  amount         DECIMAL(10,2) NOT NULL,
  generated_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (po_id) REFERENCES purchase_orders(id) ON DELETE CASCADE
);

CREATE INDEX idx_items_stock ON items(current_stock);
CREATE INDEX idx_alerts_status ON alerts(status);
CREATE INDEX idx_po_status ON purchase_orders(status);