import { useEffect, useState } from 'react';
import api from '../api/axiosInstance';

export default function Dashboard() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/items')
      .then((res) => setItems(res.data))
      .catch((err) => setError(err.response?.data?.error || 'Failed to load items'))
      .finally(() => setLoading(false));
  }, []);

  const statusColor = (item) => {
    if (item.current_stock <= item.safety_stock_threshold) return 'red';
    if (item.current_stock <= item.safety_stock_threshold * 1.5) return 'orange';
    return 'green';
  };

  if (loading) return <p style={{ padding: 24 }}>Loading...</p>;
  if (error) return <p style={{ padding: 24, color: 'red' }}>{error}</p>;

  return (
    <div style={{ padding: 24 }}>
      <h2>Inventory Dashboard</h2>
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