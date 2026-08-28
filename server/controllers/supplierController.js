const pool = require('../config/db');

exports.getAllSuppliers = async (req, res) => {
  const [rows] = await pool.query('SELECT * FROM suppliers');
  res.json(rows);
};

exports.createSupplier = async (req, res) => {
  const { name, contact_person, phone, email, address } = req.body;
  const [result] = await pool.query(
    'INSERT INTO suppliers (name, contact_person, phone, email, address) VALUES (?, ?, ?, ?, ?)',
    [name, contact_person, phone, email, address]
  );
  res.status(201).json({ id: result.insertId, name });
};

exports.updateSupplier = async (req, res) => {
  const { name, contact_person, phone, email, address } = req.body;
  await pool.query(
    'UPDATE suppliers SET name=?, contact_person=?, phone=?, email=?, address=? WHERE id=?',
    [name, contact_person, phone, email, address, req.params.id]
  );
  res.json({ message: 'Supplier updated' });
};

exports.deleteSupplier = async (req, res) => {
  await pool.query('DELETE FROM suppliers WHERE id = ?', [req.params.id]);
  res.json({ message: 'Supplier deleted' });
};