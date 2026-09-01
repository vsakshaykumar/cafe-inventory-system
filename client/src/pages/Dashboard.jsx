import { useEffect, useState } from 'react';
import api from '../api/axiosInstance';

export default function Dashboard() {
  const [items, setItems] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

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

  if (loading) return <p style={{ padding: 24 }}>Loading...</p>;
  if (error) return <p style={{ padding: 24, color: 'red' }}>{error}</p>;

  return (
    <div style={{ padding: 24 }}>
      <h2>Inventory Dashboard</h2>

      {alerts.length > 0 && (
        <div style={{ background: '#fbeae5', border: '1px solid #c0622a', borderRadius: 6, padding: 12, marginBottom: 16 }}>
          <strong style={{ color: '#c0622a' }}>⚠ {alerts.length} item(s) need restocking</strong>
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
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}