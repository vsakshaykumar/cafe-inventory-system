import React, { useEffect, useState } from 'react';
import api from '../api/axiosInstance';
import { useAuth } from '../context/AuthContext';

export default function PurchaseOrders() {
  const { user } = useAuth();
  const [pos, setPos] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [items, setItems] = useState([]);
  const [supplierId, setSupplierId] = useState('');
  const [lineItems, setLineItems] = useState([{ item_id: '', quantity: '', unit_price: '' }]);
  const [error, setError] = useState('');
  const [invoices, setInvoices] = useState({});
  const [expandedId, setExpandedId] = useState(null);
  const [poDetails, setPoDetails] = useState({});

  const loadPOs = () => api.get('/purchase-orders').then((res) => setPos(res.data));

  useEffect(() => {
    loadPOs();
    api.get('/suppliers').then((res) => setSuppliers(res.data));
    api.get('/items').then((res) => setItems(res.data));
  }, []);

  const addLine = () => setLineItems([...lineItems, { item_id: '', quantity: '', unit_price: '' }]);
  const removeLine = (idx) => setLineItems(lineItems.filter((_, i) => i !== idx));

  const updateLine = (idx, field, value) => {
    const updated = [...lineItems];
    updated[idx][field] = value;
    if (field === 'item_id') {
      const selected = items.find((i) => i.id === parseInt(value));
      if (selected) updated[idx].unit_price = selected.unit_price;
    }
    setLineItems(updated);
  };

  const updateStatus = async (id, status) => {
    try {
      await api.patch(`/purchase-orders/${id}/status`, { status });
      loadPOs();
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to update status');
    }
  };

  const receivePO = async (id) => {
    try {
      await api.patch(`/purchase-orders/${id}/receive`);
      loadPOs();
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to receive purchase order');
    }
  };

  const generateInvoice = async (id) => {
    try {
      const res = await api.post(`/purchase-orders/${id}/invoice`);
      setInvoices({ ...invoices, [id]: res.data });
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to generate invoice');
    }
  };

  const toggleDetails = async (id) => {
    if (expandedId === id) {
      setExpandedId(null);
      return;
    }
    if (!poDetails[id]) {
      try {
        const res = await api.get(`/purchase-orders/${id}`);
        setPoDetails({ ...poDetails, [id]: res.data.items });
      } catch (err) {
        alert('Failed to load purchase order details');
        return;
      }
    }
    setExpandedId(id);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await api.post('/purchase-orders', {
        supplier_id: supplierId,
        items: lineItems.map((l) => ({
          item_id: parseInt(l.item_id), quantity: parseFloat(l.quantity), unit_price: parseFloat(l.unit_price)
        }))
      });
      setSupplierId('');
      setLineItems([{ item_id: '', quantity: '', unit_price: '' }]);
      loadPOs();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to create purchase order');
    }
  };

  const total = lineItems.reduce((sum, l) => sum + (parseFloat(l.quantity) || 0) * (parseFloat(l.unit_price) || 0), 0);
  const colCount = user.role === 'admin' ? 8 : 7;

  return (
    <div style={{ padding: 24 }}>
      <h2 style={{ marginBottom: 16 }}>Purchase Orders</h2>

      {user.role === 'admin' && (
        <form onSubmit={handleSubmit} style={{ background: '#fff', padding: 16, borderRadius: 8, marginBottom: 20, maxWidth: 600 }}>
          <h3 style={{ marginBottom: 16 }}>Create New Purchase Order</h3>

          <label style={{ display: 'block', fontSize: 13, color: '#000', marginBottom: 2 }}>Supplier</label>
          <select value={supplierId} onChange={(e) => setSupplierId(e.target.value)} required
            style={{ width: '100%', padding: 8, marginBottom: 12, color: supplierId ? '#000' : '#444' }}>
            <option value="" disabled hidden>Select Supplier</option>
            {suppliers.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>

          <label style={{ display: 'block', fontSize: 13, color: '#000', marginBottom: 2 }}>Order Items</label>
          {lineItems.map((line, idx) => (
            <div key={idx} style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
              <select value={line.item_id} onChange={(e) => updateLine(idx, 'item_id', e.target.value)} required
                style={{ flex: 2, padding: 6, color: line.item_id ? '#000' : '#444' }}>
                <option value="" disabled hidden>Select Item</option>
                {items.map((i) => <option key={i.id} value={i.id}>{i.name}</option>)}
              </select>
              <input type="number" step="0.01" min="0" placeholder="Qty" value={line.quantity}
                onChange={(e) => updateLine(idx, 'quantity', e.target.value)} required
                style={{ flex: 1, padding: 6 }} />
              <input type="number" step="0.01" min="0" placeholder="Unit Price" value={line.unit_price}
                onChange={(e) => updateLine(idx, 'unit_price', e.target.value)} required
                style={{ flex: 1, padding: 6 }} />
              {lineItems.length > 1 && (
                <button type="button" onClick={() => removeLine(idx)}>✕</button>
              )}
            </div>
          ))}
          <button type="button" onClick={addLine} style={{ marginBottom: 12 }}>+ Add Line Item</button>

          <p style={{ fontWeight: 'bold' }}>Total: ₹{total.toFixed(2)}</p>
          {error && <p style={{ color: 'red' }}>{error}</p>}
          <button type="submit" style={{ padding: '8px 16px' }}>Create Purchase Order</button>
        </form>
      )}

      <table style={{ width: '100%', borderCollapse: 'collapse', background: '#fff' }}>
        <thead>
          <tr style={{ background: '#333', color: '#fff' }}>
            <th style={{ padding: 8, textAlign: 'left' }}>PO #</th>
            <th style={{ padding: 8, textAlign: 'left' }}>Supplier</th>
            <th style={{ padding: 8, textAlign: 'left' }}>Status</th>
            <th style={{ padding: 8, textAlign: 'left' }}>Total</th>
            <th style={{ padding: 8, textAlign: 'left' }}>Requested By</th>
            <th style={{ padding: 8, textAlign: 'left' }}>Date</th>
            <th style={{ padding: 8, textAlign: 'left' }}>Details</th>
            {user.role === 'admin' && (<th style={{ padding: 8, textAlign: 'left' }}>Action</th>)}
          </tr>
        </thead>
        <tbody>
          {pos.map((po) => (
            <React.Fragment key={po.id}>
              <tr style={{ borderBottom: '1px solid #ddd' }}>
                <td style={{ padding: 8 }}>#{po.id}</td>
                <td style={{ padding: 8 }}>{po.supplier_name}</td>
                <td style={{ padding: 8, textTransform: 'capitalize' }}>{po.status}</td>
                <td style={{ padding: 8 }}>₹{parseFloat(po.total_amount).toFixed(2)}</td>
                <td style={{ padding: 8 }}>{po.created_by_name}</td>
                <td style={{ padding: 8 }}>{new Date(po.created_at).toLocaleDateString()}</td>
                <td style={{ padding: 8 }}>
                  <button onClick={() => toggleDetails(po.id)}>
                    {expandedId === po.id ? 'Hide' : 'View'}
                  </button>
                </td>
                {user.role === 'admin' && (
                  <td style={{ padding: 8 }}>
                    {po.status === 'pending' && (
                      <>
                        <button onClick={() => updateStatus(po.id, 'approved')} style={{ marginRight: 6 }}>Approve</button>
                        <button onClick={() => updateStatus(po.id, 'rejected')}>Reject</button>
                      </>
                    )}
                    {po.status === 'approved' && (
                      <button onClick={() => receivePO(po.id)}>Mark as Received</button>
                    )}
                    {po.status === 'completed' && (
                      invoices[po.id] ? (
                        <span style={{ color: 'green' }}>Invoice: {invoices[po.id].invoice_number}</span>
                      ) : (
                        <button onClick={() => generateInvoice(po.id)}>Generate Invoice</button>
                      )
                    )}
                    {po.status === 'rejected' && <span style={{ color: '#999' }}>—</span>}
                  </td>
                )}
              </tr>
              {expandedId === po.id && (
                <tr>
                  <td colSpan={colCount} style={{ padding: 0, background: '#f7f4f0' }}>
                    <div style={{ padding: 16 }}>
                      {/* <strong style={{ fontSize: 13 }}>Order Items</strong> */}
                      <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: 8 }}>
                        <thead>
                          <tr style={{ borderBottom: '2px solid #ccc' }}>
                            <th style={{ padding: 6, textAlign: 'left', fontSize: 12 }}>Item</th>
                            <th style={{ padding: 6, textAlign: 'left', fontSize: 12 }}>Quantity</th>
                            <th style={{ padding: 6, textAlign: 'left', fontSize: 12 }}>Unit Price</th>
                            <th style={{ padding: 6, textAlign: 'left', fontSize: 12 }}>Subtotal</th>
                          </tr>
                        </thead>
                        <tbody>
                          {(poDetails[po.id] || []).map((line) => (
                            <tr key={line.id}>
                              <td style={{ padding: 6, fontSize: 13 }}>{line.item_name}</td>
                              <td style={{ padding: 6, fontSize: 13 }}>{line.quantity} {line.unit}</td>
                              <td style={{ padding: 6, fontSize: 13 }}>₹{parseFloat(line.unit_price).toFixed(2)}</td>
                              <td style={{ padding: 6, fontSize: 13 }}>₹{parseFloat(line.subtotal).toFixed(2)}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </td>
                </tr>
              )}
            </React.Fragment>
          ))}
        </tbody>
      </table>
    </div>
  );
}