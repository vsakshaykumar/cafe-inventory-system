const pool = require('../config/db');

async function checkAndCreateAlert(itemId) {
  const [[item]] = await pool.query('SELECT * FROM items WHERE id = ?', [itemId]);
  if (!item) return;

  const currentStock = parseFloat(item.current_stock);
  const threshold = parseFloat(item.safety_stock_threshold);

  if (currentStock <= threshold) {
    const [[existing]] = await pool.query(
      "SELECT id FROM alerts WHERE item_id = ? AND status = 'open'", [itemId]
    );
    if (!existing) {
      await pool.query(
        "INSERT INTO alerts (item_id, message, status) VALUES (?, ?, 'open')",
        [itemId, `${item.name} is at or below its safety-stock threshold (${currentStock} ${item.unit} left).`]
      );
    }
  } else {
    await pool.query(
      "UPDATE alerts SET status = 'resolved', resolved_at = NOW() WHERE item_id = ? AND status = 'open'",
      [itemId]
    );
  }
}

module.exports = { checkAndCreateAlert };