import { useEffect, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import api from '../api/axiosInstance';

export default function Reports() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/stock/report')
      .then((res) => setData(res.data.map((r) => ({
        name: r.item_name,
        Used: parseFloat(r.total_used),
        Added: parseFloat(r.total_added)
      }))))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <p style={{ padding: 24 }}>Loading...</p>;

  return (
    <div style={{ padding: 24 }}>
      <h2 style={{ marginBottom: 8 }}>Stock Consumption Report</h2>
      <p style={{ color: '#666', marginBottom: 20 }}>
        Total quantity used vs. added per item, based on all recorded stock transactions.
      </p>

      {data.length === 0 ? (
        <p style={{ color: '#666' }}>No transaction data yet — reports will populate as stock changes are recorded.</p>
      ) : (
        <div style={{ background: '#fff', padding: 16, borderRadius: 8, height: 420 }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 10, right: 20, left: 0, bottom: 40 }}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" angle={-20} textAnchor="end" interval={0} height={60} />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="Used" fill="#C0622A" />
              <Bar dataKey="Added" fill="#3E7A4C" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: 24, background: '#fff' }}>
        <thead>
          <tr style={{ background: '#333', color: '#fff' }}>
            <th style={{ padding: 8, textAlign: 'left' }}>Item</th>
            <th style={{ padding: 8, textAlign: 'left' }}>Total Used</th>
            <th style={{ padding: 8, textAlign: 'left' }}>Total Added</th>
          </tr>
        </thead>
        <tbody>
          {data.map((row, i) => (
            <tr key={i} style={{ borderBottom: '1px solid #ddd' }}>
              <td style={{ padding: 8 }}>{row.name}</td>
              <td style={{ padding: 8, color: '#C0622A' }}>{row.Used.toFixed(2)}</td>
              <td style={{ padding: 8, color: '#3E7A4C' }}>{row.Added.toFixed(2)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}