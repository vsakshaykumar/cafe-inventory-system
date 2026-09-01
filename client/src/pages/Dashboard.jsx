import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axiosInstance';
import { useAuth } from '../context/AuthContext';

export default function Dashboard() {
  const { user } = useAuth();
  const [items, setItems] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [stockInputs, setStockInputs] = useState({});
  const [requestedIds, setRequestedIds] = useState(new Set());

  const loadData = () => {
    Promise.all([api.get('/items'), api.get('/alerts?status=open')])
      .then(([itemsRes, alertsRes]) => {
        setItems(itemsRes.data);
        setAlerts(alertsRes.data);
      })
      .catch((err) => setError(err.response?.data?.error || 'Failed to load dashboard'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { loadData(); }, []);

  const statusColor = (item) => {
    const stock = parseFloat(item.current_stock);
    const threshold = parseFloat(item.safety_stock_threshold);
    if (stock <= threshold) return 'red';
    if (stock <= threshold * 1.5) return 'orange';
    return 'green';
  };

  const isLowStock = (item) => parseFloat(item.current_stock) <= parseFloat(item.safety_stock_threshold);

  const suggestedQty = (item) => {
    const stock = parseFloat(item.current_stock);
    const threshold = parseFloat(item.safety_stock_threshold);
    return Math.max(1, Math.ceil(threshold * 2 - stock));
  };

  const handleStockChange = async (itemId, direction) => {
    const qty = parseFloat(stockInputs[itemId] || 1);
    if (!qty || qty <= 0) return;
    const changeQty = direction === 'add' ? qty : -qty;
    try {
      await api.post('/stock/update', {
        itemId, changeQty, transactionType: 'manual_update',
        note: `${direction === 'add' ? 'Added' : 'Used'} via dashboard`
      });
      setStockInputs({ ...stockInputs, [itemId]: '' });
      loadData();
    } catch (err) {
      alert(err.response?.data?.error || 'Stock update failed');
    }
  };

  const requestRestock = async (item) => {
    if (!item.supplier_id) {
      alert(`${item.name} has no supplier assigned — can't request restock.`);
      return;
    }
    try {
      await api.post('/purchase-orders', {
        supplier_id: item.supplier_id,
        items: [{ item_id: item.id, quantity: suggestedQty(item), unit_price: item.unit_price }]
      });
      setRequestedIds((prev) => new Set(prev).add(item.id));
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to send restock request');
    }
  };

  const requestAllLowStock = async () => {
    const lowStockItems = items.filter((i) => isLowStock(i) && i.supplier_id && !requestedIds.has(i.id));
    if (lowStockItems.length === 0) return;

    const bySupplier = {};
    lowStockItems.forEach((item) => {
      if (!bySupplier[item.supplier_id]) bySupplier[item.supplier_id] = [];
      bySupplier[item.supplier_id].push(item);
    });

    try {
      for (const supplierId of Object.keys(bySupplier)) {
        await api.post('/purchase-orders', {
          supplier_id: supplierId,
          items: bySupplier[supplierId].map((item) => ({
            item_id: item.id, quantity: suggestedQty(item), unit_price: item.unit_price
          }))
        });
      }
      setRequestedIds((prev) => {
        const next = new Set(prev);
        lowStockItems.forEach((i) => next.add(i.id));
        return next;
      });
      alert(`Restock request(s) sent for ${lowStockItems.length} item(s).`);
    } catch (err) {
      alert('Failed to send some restock requests.');
    }
  };

  if (loading) return <p style={{ padding: 24 }}>Loading...</p>;
  if (error) return <p style={{ padding: 24, color: 'red' }}>{error}</p>;

  // const lowStockCount = items.filter(isLowStock).length;

  return (
    <div style={{ padding: 24 }}>
      <h2>{user.role === 'admin' ? 'Admin Dashboard' : 'Staff Dashboard'}</h2>
      <p style={{ color: '#666', marginBottom: 16 }}>Welcome, {user.name}</p>

      {user.role === 'admin' && (
  <div style={{ display: 'flex', gap: 16, marginBottom: 20 }}>
    <div style={{ background: '#fff', padding: 16, borderRadius: 8, flex: 1 }}>
      <div style={{ fontSize: 24, fontWeight: 'bold' }}>{items.length}</div>
      <div style={{ color: '#666' }}>Total Items</div>
    </div>
    <div style={{ background: '#fff', padding: 16, borderRadius: 8, flex: 1 }}>
      <div style={{ fontSize: 24, fontWeight: 'bold', color: alerts.length ? 'red' : 'green' }}>{alerts.length}</div>
      <div style={{ color: '#666' }}>Open Alerts</div>
    </div>
  </div>
)}

      {alerts.length > 0 && (
        <div style={{ background: '#fbeae5', border: '1px solid #c0622a', borderRadius: 6, padding: 12, marginBottom: 16 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <strong style={{ color: '#c0622a' }}>⚠ {alerts.length} item(s) need restocking</strong>
            {user.role === 'staff' && (
              <button onClick={requestAllLowStock} style={{ padding: '6px 12px' }}>
                Request Restock for All
              </button>
            )}
          </div>
          <ul style={{ marginTop: 8, marginLeft: 20 }}>
            {alerts.map((a) => <li key={a.id}>{a.message}</li>)}
          </ul>
        </div>
      )}

      <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: 16, background: '#fff' }}>
        <thead>
          <tr style={{ background: '#333', color: '#fff' }}>
            <th style={{ padding: 8, textAlign: 'left' }}>Item</th>
            <th style={{ padding: 8, textAlign: 'left' }}>Category</th>
            <th style={{ padding: 8, textAlign: 'left' }}>Stock</th>
            <th style={{ padding: 8, textAlign: 'left' }}>Threshold</th>
            <th style={{ padding: 8, textAlign: 'left' }}>Status</th>
            {user.role === 'staff' && <th style={{ padding: 8, textAlign: 'left' }}>Update Stock</th>}
            {user.role === 'staff' && <th style={{ padding: 8, textAlign: 'left' }}>Restock</th>}
          </tr>
        </thead>
        <tbody>
          {items.map((item) => (
            <tr key={item.id} style={{ borderBottom: '1px solid #ddd' }}>
              <td style={{ padding: 8 }}>{item.name}</td>
              <td style={{ padding: 8 }}>{item.category_name}</td>
              <td style={{ padding: 8 }}>{item.current_stock} {item.unit}</td>
              <td style={{ padding: 8 }}>{item.safety_stock_threshold}</td>
              <td style={{ padding: 8, color: statusColor(item), fontSize: 20 }}>●</td>
              {user.role === 'staff' && (
                <td style={{ padding: 8 }}>
                  <input
                    type="number" min="0" step="0.01" placeholder="Qty"
                    value={stockInputs[item.id] || ''}
                    onChange={(e) => setStockInputs({ ...stockInputs, [item.id]: e.target.value })}
                    style={{ width: 60, padding: 4, marginRight: 6 }}
                  />
                  <button onClick={() => handleStockChange(item.id, 'add')} style={{ marginRight: 4 }}>+ Add</button>
                  <button onClick={() => handleStockChange(item.id, 'remove')}>− Use</button>
                </td>
              )}
              {user.role === 'staff' && (
                <td style={{ padding: 8 }}>
                  {isLowStock(item) ? (
                    requestedIds.has(item.id) ? (
                      <span style={{ color: 'green' }}>✓ Requested</span>
                    ) : (
                      <button onClick={() => requestRestock(item)} style={{ padding: '4px 10px' }}>
                        Request Restock
                      </button>
                    )
                  ) : (
                    <span style={{ color: '#999' }}>—</span>
                  )}
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}