const pool = require('../config/db');

exports.getAllCategories = async (req, res) => {
  const [rows] = await pool.query('SELECT * FROM categories ORDER BY name');
  res.json(rows);
};