const pool = require('../config/db');

exports.getAllItems = async (req, res) => {
  const [rows] = await pool.query(
    `SELECT items.*, categories.name AS category_name, suppliers.name AS supplier_name
     FROM items
     LEFT JOIN categories ON items.category_id = categories.id
     LEFT JOIN suppliers ON items.supplier_id = suppliers.id`
  );
  res.json(rows);
};

exports.getItemById = async (req, res) => {
  const [rows] = await pool.query('SELECT * FROM items WHERE id = ?', [req.params.id]);
  if (rows.length === 0) return res.status(404).json({ error: 'Item not found' });
  res.json(rows[0]);
};

exports.createItem = async (req, res) => {
  const { name, category_id, supplier_id, unit, unit_price, current_stock, safety_stock_threshold } = req.body;
  const [result] = await pool.query(
    `INSERT INTO items (name, category_id, supplier_id, unit, unit_price, current_stock, safety_stock_threshold)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [name, category_id, supplier_id, unit, unit_price, current_stock || 0, safety_stock_threshold || 0]
  );
  res.status(201).json({ id: result.insertId, name });
};

exports.updateItem = async (req, res) => {
  const { name, category_id, supplier_id, unit, unit_price, safety_stock_threshold } = req.body;
  await pool.query(
    `UPDATE items SET name=?, category_id=?, supplier_id=?, unit=?, unit_price=?, safety_stock_threshold=?
     WHERE id=?`,
    [name, category_id, supplier_id, unit, unit_price, safety_stock_threshold, req.params.id]
  );
  res.json({ message: 'Item updated' });
};

exports.deleteItem = async (req, res) => {
  await pool.query('DELETE FROM items WHERE id = ?', [req.params.id]);
  res.json({ message: 'Item deleted' });
};