import { useEffect, useState } from 'react';
import api from '../api/axiosInstance';

export default function Transactions() {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/stock/transactions')
      .then((res) => setTransactions(res.data))
      .catch((err) => setError(err.response?.data?.error || 'Failed to load transactions'))
      .finally(() => setLoading(false));
  }, []);

  const typeLabel = (type) => {
    const map = {
      manual_update: 'Manual Update',
      bulk_add: 'Bulk Add',
      po_receipt: 'PO Receipt',
      sale_usage: 'Sale/Usage'
    };
    return map[type] || type;
  };

  if (loading) return <p style={{ padding: 24 }}>Loading...</p>;
  if (error) return <p style={{ padding: 24, color: 'red' }}>{error}</p>;

  return (
    <div style={{ padding: 24 }}>
      <h2>Stock Transaction History</h2>
      <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: 16, background: '#fff' }}>
        <thead>
          <tr style={{ background: '#333', color: '#fff' }}>
            <th style={{ padding: 8, textAlign: 'left' }}>Date</th>
            <th style={{ padding: 8, textAlign: 'left' }}>Item</th>
            <th style={{ padding: 8, textAlign: 'left' }}>Change</th>
            <th style={{ padding: 8, textAlign: 'left' }}>Type</th>
            <th style={{ padding: 8, textAlign: 'left' }}>Performed By</th>
            <th style={{ padding: 8, textAlign: 'left' }}>Note</th>
          </tr>
        </thead>
        <tbody>
          {transactions.map((t) => {
            const qty = parseFloat(t.change_qty);
            return (
              <tr key={t.id} style={{ borderBottom: '1px solid #ddd' }}>
                <td style={{ padding: 8 }}>{new Date(t.created_at).toLocaleString()}</td>
                <td style={{ padding: 8 }}>{t.item_name}</td>
                <td style={{ padding: 8, color: qty >= 0 ? 'green' : 'red', fontWeight: 'bold' }}>
                  {qty >= 0 ? '+' : ''}{qty} {t.unit}
                </td>
                <td style={{ padding: 8 }}>{typeLabel(t.transaction_type)}</td>
                <td style={{ padding: 8 }}>{t.performed_by_name || '—'}</td>
                <td style={{ padding: 8 }}>{t.note || '—'}</td>
              </tr>
            );
          })}
          {transactions.length === 0 && (
            <tr><td colSpan="6" style={{ padding: 16, textAlign: 'center', color: '#666' }}>No transactions yet.</td></tr>
          )}
        </tbody>
      </table>
    </div>
  );
}