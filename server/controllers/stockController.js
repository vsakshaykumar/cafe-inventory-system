const pool = require('../config/db');
const { checkAndCreateAlert } = require('../utils/thresholdCheck');

const MAX_STOCK = 1000;

exports.updateStock = async (req, res) => {
  const { itemId, changeQty, transactionType, note } = req.body;
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    const [[item]] = await conn.query(
      'SELECT current_stock FROM items WHERE id = ? FOR UPDATE',
      [itemId]
    );
    if (!item) {
      await conn.rollback();
      return res.status(404).json({ error: 'Item not found' });
    }

    const newStock = parseFloat(item.current_stock) + parseFloat(changeQty);

    if (newStock < 0) {
      await conn.rollback();
      return res.status(400).json({ error: 'Not enough stock' });
    }
    if (newStock > MAX_STOCK) {
      await conn.rollback();
      return res.status(400).json({ error: `Stock cannot exceed ${MAX_STOCK.toLocaleString()} units` });
    }

    await conn.query(
      'UPDATE items SET current_stock = current_stock + ? WHERE id = ?',
      [changeQty, itemId]
    );
    await conn.query(
      `INSERT INTO stock_transactions (item_id, change_qty, transaction_type, performed_by, note)
       VALUES (?, ?, ?, ?, ?)`,
      [itemId, changeQty, transactionType || 'manual_update', req.user.id, note || null]
    );

    await conn.commit();
    await checkAndCreateAlert(itemId);
    res.json({ message: 'Stock updated' });
  } catch (err) {
    await conn.rollback();
    res.status(500).json({ error: 'Stock update failed' });
  } finally {
    conn.release();
  }
};

exports.bulkAddStock = async (req, res) => {
  const { entries } = req.body; // [{ itemId, quantity }, ...]
  for (const entry of entries) {
    const [[item]] = await pool.query('SELECT current_stock FROM items WHERE id = ?', [entry.itemId]);
    if (!item) continue;

    const newStock = parseFloat(item.current_stock) + parseFloat(entry.quantity);
    if (newStock > MAX_STOCK) {
      return res.status(400).json({
        error: `Adding ${entry.quantity} to item #${entry.itemId} would exceed the ${MAX_STOCK.toLocaleString()} unit limit`
      });
    }

    await pool.query(
      'UPDATE items SET current_stock = current_stock + ? WHERE id = ?',
      [entry.quantity, entry.itemId]
    );
    await pool.query(
      `INSERT INTO stock_transactions (item_id, change_qty, transaction_type, performed_by)
       VALUES (?, ?, 'bulk_add', ?)`,
      [entry.itemId, entry.quantity, req.user.id]
    );
    await checkAndCreateAlert(entry.itemId);
  }
  res.json({ message: `${entries.length} items updated` });
};

exports.getTransactions = async (req, res) => {
  const [rows] = await pool.query(
    `SELECT st.*, items.name AS item_name, items.unit, users.name AS performed_by_name
     FROM stock_transactions st
     JOIN items ON st.item_id = items.id
     LEFT JOIN users ON st.performed_by = users.id
     ORDER BY st.created_at DESC`
  );
  res.json(rows);
};

exports.getConsumptionReport = async (req, res) => {
  const [rows] = await pool.query(
    `SELECT items.name AS item_name, items.unit,
            SUM(CASE WHEN stock_transactions.change_qty < 0 THEN -stock_transactions.change_qty ELSE 0 END) AS total_used,
            SUM(CASE WHEN stock_transactions.change_qty > 0 THEN stock_transactions.change_qty ELSE 0 END) AS total_added
     FROM stock_transactions
     JOIN items ON stock_transactions.item_id = items.id
     GROUP BY items.id, items.name, items.unit
     ORDER BY total_used DESC`
  );
  res.json(rows);
};

exports.getDailyActivity = async (req, res) => {
  const [rows] = await pool.query(
    `SELECT DATE(created_at) AS activity_date,
            SUM(ABS(change_qty)) AS total_quantity,
            COUNT(*) AS transaction_count
     FROM stock_transactions
     GROUP BY DATE(created_at)
     ORDER BY activity_date ASC`
  );
  res.json(rows);
};