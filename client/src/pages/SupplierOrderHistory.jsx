import { useEffect, useState } from 'react';
import api from '../api/axiosInstance';

export default function SupplierOrderHistory() {
  const [orders, setOrders] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [selectedSupplier, setSelectedSupplier] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedPo, setSelectedPo] = useState(null);

  const loadData = async () => {
    try {
      setLoading(true);
      const [ordersRes, suppliersRes] = await Promise.all([
        api.get('/purchase-orders'),
        api.get('/suppliers')
      ]);
      setOrders(ordersRes.data);
      setSuppliers(suppliersRes.data);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to load order history');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleViewDetails = async (id) => {
    try {
      const res = await api.get(`/purchase-orders/${id}`);
      setSelectedPo(res.data);
    } catch (err) {
      alert('Failed to fetch order details');
    }
  };

  const filteredOrders = selectedSupplier
    ? orders.filter((o) => String(o.supplier_id) === String(selectedSupplier))
    : orders;

  return (
    <div style={{ padding: 24 }}>
      <h2 style={{ marginBottom: 16 }}>Supplier Order History</h2>

      <div style={{ background: '#fff', padding: 16, borderRadius: 8, marginBottom: 20, maxWidth: 500 }}>
        <label style={{ display: 'block', fontSize: 13, color: '#000', marginBottom: 2 }}>Filter by Supplier</label>
        <select
          value={selectedSupplier}
          onChange={(e) => setSelectedSupplier(e.target.value)}
          style={{ width: '100%', padding: 8, marginBottom: 4 }}
        >
          <option value="">All Suppliers</option>
          {suppliers.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}
            </option>
          ))}
        </select>
      </div>

      {error && <p style={{ color: 'red' }}>{error}</p>}

      {loading ? (
        <p>Loading order history...</p>
      ) : (
        <table style={{ width: '100%', borderCollapse: 'collapse', background: '#fff' }}>
          <thead>
            <tr style={{ background: '#333', color: '#fff' }}>
              <th style={{ padding: 8, textAlign: 'left' }}>PO ID</th>
              <th style={{ padding: 8, textAlign: 'left' }}>Supplier</th>
              <th style={{ padding: 8, textAlign: 'left' }}>Created By</th>
              <th style={{ padding: 8, textAlign: 'left' }}>Date</th>
              <th style={{ padding: 8, textAlign: 'left' }}>Status</th>
              <th style={{ padding: 8, textAlign: 'right' }}>Total Amount</th>
              <th style={{ padding: 8, textAlign: 'center' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredOrders.length === 0 ? (
              <tr>
                <td colSpan="7" style={{ padding: 16, textAlign: 'center' }}>
                  No order history found.
                </td>
              </tr>
            ) : (
              filteredOrders.map((po) => (
                <tr key={po.id} style={{ borderBottom: '1px solid #ddd' }}>
                  <td style={{ padding: 8 }}>#{po.id}</td>
                  <td style={{ padding: 8 }}>{po.supplier_name}</td>
                  <td style={{ padding: 8 }}>{po.created_by_name || 'N/A'}</td>
                  <td style={{ padding: 8 }}>
                    {po.created_at ? new Date(po.created_at).toLocaleDateString() : 'N/A'}
                  </td>
                  <td style={{ padding: 8, textTransform: 'capitalize' }}>{po.status}</td>
                  <td style={{ padding: 8, textAlign: 'right' }}>
                    ₹{Number(po.total_amount || 0).toFixed(2)}
                  </td>
                  <td style={{ padding: 8, textAlign: 'center' }}>
                    <button onClick={() => handleViewDetails(po.id)}>View Items</button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      )}

      {selectedPo && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'rgba(0,0,0,0.5)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000
          }}
        >
          <div style={{ background: '#fff', padding: 24, borderRadius: 8, width: '90%', maxWidth: 600 }}>
            <h3 style={{ marginBottom: 12 }}>PO #{selectedPo.id} Items — {selectedPo.supplier_name}</h3>
            <p style={{ fontSize: 14, marginBottom: 12 }}>
              Status: <span style={{ textTransform: 'capitalize' }}>{selectedPo.status}</span>
            </p>

            <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: 16 }}>
              <thead>
                <tr style={{ background: '#333', color: '#fff' }}>
                  <th style={{ padding: 8, textAlign: 'left' }}>Item</th>
                  <th style={{ padding: 8, textAlign: 'center' }}>Quantity</th>
                  <th style={{ padding: 8, textAlign: 'right' }}>Unit Price</th>
                  <th style={{ padding: 8, textAlign: 'right' }}>Subtotal</th>
                </tr>
              </thead>
              <tbody>
                {selectedPo.items?.map((item) => (
                  <tr key={item.id} style={{ borderBottom: '1px solid #ddd' }}>
                    <td style={{ padding: 8 }}>{item.item_name}</td>
                    <td style={{ padding: 8, textAlign: 'center' }}>
                      {item.quantity} {item.unit || ''}
                    </td>
                    <td style={{ padding: 8, textAlign: 'right' }}>
                      ₹{Number(item.unit_price).toFixed(2)}
                    </td>
                    <td style={{ padding: 8, textAlign: 'right' }}>
                      ₹{(item.quantity * item.unit_price).toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div style={{ textAlign: 'right', fontWeight: 'bold', marginBottom: 16 }}>
              Total: ₹{Number(selectedPo.total_amount).toFixed(2)}
            </div>

            <div style={{ textAlign: 'right' }}>
              <button onClick={() => setSelectedPo(null)} style={{ padding: '6px 16px' }}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}