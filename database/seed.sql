USE cafe_inventory_db;

INSERT INTO categories (name) VALUES ('Beverages'), ('Bakery'), ('Dairy'), ('Packaging');

INSERT INTO suppliers (name, contact_person, phone, email)
VALUES ('Kochi Fresh Traders', 'Arun Dhawan', '9847012345', 'arun@kochifresh.com');

INSERT INTO items (name, category_id, supplier_id, unit, unit_price, current_stock, safety_stock_threshold)
VALUES
('Arabica Coffee Beans', 1, 1, 'kg', 850.00, 12, 5),
('Whole Milk', 3, 1, 'litre', 62.00, 8, 10),
('Paper Cups (12oz)', 4, 1, 'packet', 210.00, 25, 10);