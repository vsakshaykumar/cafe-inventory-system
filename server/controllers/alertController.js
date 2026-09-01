const pool = require('../config/db');

exports.getAlerts = async (req, res) => {
  const status = req.query.status; // 'open', 'resolved', or undefined for all
  let query = `SELECT alerts.*, items.name AS item_name, items.unit
               FROM alerts JOIN items ON alerts.item_id = items.id`;
  const params = [];
  if (status) {
    query += ' WHERE alerts.status = ?';
    params.push(status);
  }
  query += ' ORDER BY alerts.created_at DESC';
  const [rows] = await pool.query(query, params);
  res.json(rows);
};