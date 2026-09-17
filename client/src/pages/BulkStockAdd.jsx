import { useEffect, useState } from 'react';
import api from '../api/axiosInstance';

export default function BulkStockAdd() {
  const [items, setItems] = useState([]);
  const [entries, setEntries] = useState({});
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/items').then((res) => setItems(res.data));
  }, []);

  const handleChange = (itemId, value) => {
    setEntries({ ...entries, [itemId]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');

    const payload = Object.entries(entries)
      .filter(([, qty]) => qty && parseFloat(qty) > 0)
      .map(([itemId, qty]) => ({ itemId: parseInt(itemId), quantity: parseFloat(qty) }));

    if (payload.length === 0) {
      setError('Enter a quantity for at least one item.');
      return;
    }

    try {
      const res = await api.post('/stock/bulk-add', { entries: payload });
      setMessage(res.data.message);
      setEntries({});
      const refreshed = await api.get('/items');
      setItems(refreshed.data);
    } catch (err) {
      setError(err.response?.data?.error || 'Bulk update failed');
    }
  };

  return (
    <div style={{ padding: 24 }}>
      <h2 style={{ marginBottom: 16 }}>Bulk Stock Add</h2>
      <p style={{ color: '#666', marginBottom: 16 }}>
        Enter quantities received for as many items as needed (e.g., after a delivery), then submit once.
      </p>

      <form onSubmit={handleSubmit} style={{ background: '#fff', padding: 16, borderRadius: 8, maxWidth: 700 }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: 16 }}>
          <thead>
            <tr style={{ background: '#333', color: '#fff' }}>
              <th style={{ padding: 8, textAlign: 'left' }}>Item</th>
              <th style={{ padding: 8, textAlign: 'left' }}>Current Stock</th>
              <th style={{ padding: 8, textAlign: 'left' }}>Quantity Received</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item) => (
              <tr key={item.id} style={{ borderBottom: '1px solid #ddd' }}>
                <td style={{ padding: 8 }}>{item.name}</td>
                <td style={{ padding: 8 }}>{item.current_stock} {item.unit}</td>
                <td style={{ padding: 8 }}>
                  <input
                    type="number" min="0" step="0.01"
                    value={entries[item.id] || ''}
                    onChange={(e) => handleChange(item.id, e.target.value)}
                    style={{ width: 100, padding: 6 }}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {error && <p style={{ color: 'red' }}>{error}</p>}
        {message && <p style={{ color: 'green' }}>{message}</p>}
        <button type="submit" style={{ padding: '8px 16px' }}>Submit Bulk Update</button>
      </form>
    </div>
  );
}