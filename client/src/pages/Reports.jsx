import { useEffect, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import api from '../api/axiosInstance';

const DARK = '#3B2A20';
const ACCENT = '#C0622A';
const GREEN = '#3E7A4C';
const SAND = '#f7f0e8';
const MUTED = '#6B5644';

export default function Reports() {
  const [usage, setUsage] = useState([]);
  const [daily, setDaily] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get('/stock/report'),
      api.get('/stock/daily-activity')
    ]).then(([usageRes, dailyRes]) => {
      setUsage(usageRes.data.map((r) => ({
        name: r.item_name,
        Used: parseFloat(r.total_used),
        Added: parseFloat(r.total_added)
      })));
      setDaily(dailyRes.data.map((r) => ({
        date: new Date(r.activity_date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' }),
        Quantity: parseFloat(r.total_quantity),
        transactions: r.transaction_count
      })));
    }).finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <div style={{ padding: 24 }}><p style={{ color: MUTED }}>Loading report...</p></div>;
  }

  const topMoving = [...usage].sort((a, b) => b.Used - a.Used).slice(0, 5);
  const totalUsed = usage.reduce((sum, r) => sum + r.Used, 0);
  const totalAdded = usage.reduce((sum, r) => sum + r.Added, 0);

  return (
    <div style={{ padding: 24 }}>
      <h2 style={{ marginBottom: 4, color: DARK }}>Reports</h2>
      <p style={{ color: MUTED, marginBottom: 20 }}>
        Daily stock activity and fastest-moving items.
      </p>

      {/* Summary strip */}
      <div style={{ display: 'flex', gap: 16, marginBottom: 20 }}>
        <div style={{ background: '#fff', borderRadius: 10, padding: '16px 20px', flex: 1, borderLeft: `4px solid ${ACCENT}` }}>
          <div style={{ fontSize: 24, fontWeight: 700, color: ACCENT }}>{totalUsed.toFixed(1)}</div>
          <div style={{ fontSize: 12.5, color: MUTED, marginTop: 2 }}>Total Units Used</div>
        </div>
        <div style={{ background: '#fff', borderRadius: 10, padding: '16px 20px', flex: 1, borderLeft: `4px solid ${GREEN}` }}>
          <div style={{ fontSize: 24, fontWeight: 700, color: GREEN }}>{totalAdded.toFixed(1)}</div>
          <div style={{ fontSize: 12.5, color: MUTED, marginTop: 2 }}>Total Units Added</div>
        </div>
        <div style={{ background: '#fff', borderRadius: 10, padding: '16px 20px', flex: 1, borderLeft: `4px solid ${DARK}` }}>
          <div style={{ fontSize: 24, fontWeight: 700, color: DARK }}>{usage.length}</div>
          <div style={{ fontSize: 12.5, color: MUTED, marginTop: 2 }}>Items Tracked</div>
        </div>
      </div>

      {/* Daily activity chart */}
      <div style={{ background: '#fff', padding: 20, borderRadius: 10, height: 380, boxShadow: '0 1px 4px rgba(59,42,32,0.08)', marginBottom: 20 }}>
        <h3 style={{ fontSize: 14, color: DARK, marginBottom: 12 }}>Products Managed Per Day</h3>
        {daily.length === 0 ? (
          <p style={{ color: MUTED, fontSize: 13 }}>No activity recorded yet.</p>
        ) : (
          <ResponsiveContainer width="100%" height="88%">
            <BarChart data={daily} margin={{ top: 10, right: 20, left: 0, bottom: 10 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#eee" />
              <XAxis dataKey="date" tick={{ fontSize: 12, fill: MUTED }} />
              <YAxis tick={{ fontSize: 12, fill: MUTED }} />
              <Tooltip
                contentStyle={{ borderRadius: 8, border: `1px solid ${SAND}`, fontSize: 13 }}
                formatter={(value, key, props) => [`${value.toFixed(1)} units (${props.payload.transactions} transactions)`, 'Managed']}
              />
              <Bar dataKey="Quantity" fill={DARK} radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>

      {/* Top 5 Fastest-Moving Items chart */}
      <div style={{ background: '#fff', padding: 20, borderRadius: 10, height: 380, boxShadow: '0 1px 4px rgba(59,42,32,0.08)' }}>
        <h3 style={{ fontSize: 14, color: DARK, marginBottom: 12 }}>Top 5 Fastest-Moving Items</h3>
        {topMoving.length === 0 ? (
          <p style={{ color: MUTED, fontSize: 13 }}>No usage data yet.</p>
        ) : (
          <ResponsiveContainer width="100%" height="88%">
            <BarChart data={topMoving} layout="vertical" margin={{ top: 10, right: 30, left: 10, bottom: 10 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#eee" horizontal={false} />
              <XAxis type="number" tick={{ fontSize: 12, fill: MUTED }} />
              <YAxis type="category" dataKey="name" width={140} tick={{ fontSize: 12.5, fill: DARK }} />
              <Tooltip contentStyle={{ borderRadius: 8, border: `1px solid ${SAND}`, fontSize: 13 }} cursor={{ fill: SAND }} />
              <Bar dataKey="Used" fill={ACCENT} radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}