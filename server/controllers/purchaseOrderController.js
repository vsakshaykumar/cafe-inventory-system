const pool = require('../config/db');
const { checkAndCreateAlert } = require('../utils/thresholdCheck');

exports.createPO = async (req, res) => {
  const { supplier_id, items } = req.body; // items: [{ item_id, quantity, unit_price }]
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    const totalAmount = items.reduce((sum, i) => sum + (i.quantity * i.unit_price), 0);

    const [poResult] = await conn.query(
      `INSERT INTO purchase_orders (supplier_id, created_by, status, total_amount)
       VALUES (?, ?, 'pending', ?)`,
      [supplier_id, req.user.id, totalAmount]
    );
    const poId = poResult.insertId;

    for (const item of items) {
      await conn.query(
        `INSERT INTO purchase_order_items (po_id, item_id, quantity, unit_price)
         VALUES (?, ?, ?, ?)`,
        [poId, item.item_id, item.quantity, item.unit_price]
      );
    }

    await conn.commit();
    res.status(201).json({ id: poId, message: 'Purchase order created' });
  } catch (err) {
    await conn.rollback();
    res.status(500).json({ error: 'Failed to create purchase order' });
  } finally {
    conn.release();
  }
};

exports.getAllPOs = async (req, res) => {
  const [rows] = await pool.query(
    `SELECT po.*, suppliers.name AS supplier_name, users.name AS created_by_name
     FROM purchase_orders po
     JOIN suppliers ON po.supplier_id = suppliers.id
     JOIN users ON po.created_by = users.id
     ORDER BY po.created_at DESC`
  );
  res.json(rows);
};

exports.getPOById = async (req, res) => {
  const [[po]] = await pool.query(
    `SELECT po.*, suppliers.name AS supplier_name
     FROM purchase_orders po JOIN suppliers ON po.supplier_id = suppliers.id
     WHERE po.id = ?`, [req.params.id]
  );
  if (!po) return res.status(404).json({ error: 'PO not found' });

  const [lineItems] = await pool.query(
    `SELECT poi.*, items.name AS item_name, items.unit
     FROM purchase_order_items poi JOIN items ON poi.item_id = items.id
     WHERE poi.po_id = ?`, [req.params.id]
  );
  res.json({ ...po, items: lineItems });
};

exports.updatePOStatus = async (req, res) => {
  const { status } = req.body; // 'approved' or 'rejected'
  if (!['approved', 'rejected'].includes(status)) {
    return res.status(400).json({ error: 'Invalid status' });
  }
  await pool.query(
    `UPDATE purchase_orders SET status = ?, approved_by = ?, approved_at = NOW() WHERE id = ?`,
    [status, req.user.id, req.params.id]
  );
  res.json({ message: `Purchase order ${status}` });
};

exports.receivePO = async (req, res) => {
  const conn = await pool.getConnection();
  try {
    const [[po]] = await conn.query('SELECT * FROM purchase_orders WHERE id = ?', [req.params.id]);
    if (!po) return res.status(404).json({ error: 'PO not found' });
    if (po.status !== 'approved') {
      return res.status(400).json({ error: 'Only approved purchase orders can be received' });
    }

    const [lineItems] = await conn.query('SELECT * FROM purchase_order_items WHERE po_id = ?', [req.params.id]);

    await conn.beginTransaction();

    for (const line of lineItems) {
      await conn.query(
        'UPDATE items SET current_stock = current_stock + ? WHERE id = ?',
        [line.quantity, line.item_id]
      );
      await conn.query(
        `INSERT INTO stock_transactions (item_id, change_qty, transaction_type, performed_by, note)
         VALUES (?, ?, 'po_receipt', ?, ?)`,
        [line.item_id, line.quantity, req.user.id, `Received from PO #${po.id}`]
      );
    }

    await conn.query(`UPDATE purchase_orders SET status = 'completed' WHERE id = ?`, [req.params.id]);

    await conn.commit();

    for (const line of lineItems) {
      await checkAndCreateAlert(line.item_id);
    }

    res.json({ message: 'Purchase order received, stock updated' });
  } catch (err) {
    await conn.rollback();
    res.status(500).json({ error: 'Failed to receive purchase order' });
  } finally {
    conn.release();
  }
};

exports.generateInvoice = async (req, res) => {
  const conn = await pool.getConnection();
  try {
    const [[po]] = await conn.query('SELECT * FROM purchase_orders WHERE id = ?', [req.params.id]);
    if (!po) return res.status(404).json({ error: 'PO not found' });
    if (po.status !== 'completed') {
      return res.status(400).json({ error: 'Invoice can only be generated for completed purchase orders' });
    }

    const [[existing]] = await conn.query('SELECT * FROM invoices WHERE po_id = ?', [req.params.id]);
    if (existing) {
      return res.json(existing); // already generated — just return it
    }

    const invoiceNumber = `INV-${String(po.id).padStart(5, '0')}-${Date.now().toString().slice(-5)}`;

    const [result] = await conn.query(
      `INSERT INTO invoices (po_id, invoice_number, amount) VALUES (?, ?, ?)`,
      [po.id, invoiceNumber, po.total_amount]
    );

    const [[invoice]] = await conn.query('SELECT * FROM invoices WHERE id = ?', [result.insertId]);
    res.status(201).json(invoice);
  } catch (err) {
    res.status(500).json({ error: 'Failed to generate invoice' });
  } finally {
    conn.release();
  }
};

exports.getInvoiceByPO = async (req, res) => {
  const [[invoice]] = await pool.query('SELECT * FROM invoices WHERE po_id = ?', [req.params.id]);
  if (!invoice) return res.status(404).json({ error: 'No invoice found for this PO' });
  res.json(invoice);
};