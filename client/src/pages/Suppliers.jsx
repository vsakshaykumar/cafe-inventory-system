import { useEffect, useState } from 'react';
import api from '../api/axiosInstance';

export default function Suppliers() {
  const [suppliers, setSuppliers] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({ name: '', contact_person: '', phone: '', email: '', address: '' });
  const [error, setError] = useState('');

  const loadSuppliers = () => api.get('/suppliers').then((res) => setSuppliers(res.data));

  useEffect(() => { loadSuppliers(); }, []);

  const resetForm = () => {
    setForm({ name: '', contact_person: '', phone: '', email: '', address: '' });
    setEditingId(null);
  };

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      if (editingId) {
        await api.put(`/suppliers/${editingId}`, form);
      } else {
        await api.post('/suppliers', form);
      }
      resetForm();
      loadSuppliers();
    } catch (err) {
      setError(err.response?.data?.error || 'Save failed');
    }
  };

  const handleEdit = (s) => {
    setEditingId(s.id);
    setForm({ name: s.name, contact_person: s.contact_person || '', phone: s.phone || '', email: s.email || '', address: s.address || '' });
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this supplier?')) return;
    await api.delete(`/suppliers/${id}`);
    loadSuppliers();
  };

  return (
    <div style={{ padding: 24 }}>
      <h2 style= {{ marginBottom : 16 }}>Suppliers</h2>

<form onSubmit={handleSubmit} style={{ background: '#fff', padding: 16, borderRadius: 8, marginBottom: 20, maxWidth: 500 }}>
  <h3 style={{ marginBottom: 16 }}>{editingId ? 'Edit Supplier' : 'Add New Supplier'}</h3>

  <label style={{ display: 'block', fontSize: 13, color: '#000', marginBottom: 2 }}>Supplier Name</label>
  <input name="name" value={form.name} onChange={handleChange} required
    style={{ width: '100%', padding: 8, marginBottom: 12 }} />

  <label style={{ display: 'block', fontSize: 13, color: '#000', marginBottom: 2 }}>Contact Person</label>
  <input name="contact_person" value={form.contact_person} onChange={handleChange}
    style={{ width: '100%', padding: 8, marginBottom: 12 }} />

  <label style={{ display: 'block', fontSize: 13, color: '#000', marginBottom: 2 }}>Phone Number</label>
  <input name="phone" value={form.phone} onChange={handleChange}
    style={{ width: '100%', padding: 8, marginBottom: 12 }} />

  <label style={{ display: 'block', fontSize: 13, color: '#000', marginBottom: 2 }}>Email</label>
  <input name="email" type="email" value={form.email} onChange={handleChange}
    style={{ width: '100%', padding: 8, marginBottom: 12 }} />

  <label style={{ display: 'block', fontSize: 13, color: '#000', marginBottom: 2 }}>Address</label>
  <input name="address" value={form.address} onChange={handleChange}
    style={{ width: '100%', padding: 8, marginBottom: 12 }} />

  {error && <p style={{ color: 'red' }}>{error}</p>}
  <button type="submit" style={{ padding: '8px 16px', marginRight: 8 }}>{editingId ? 'Update' : 'Add'} Supplier</button>
  {editingId && <button type="button" onClick={resetForm} style={{ padding: '8px 16px' }}>Cancel</button>}
</form>

      <table style={{ width: '100%', borderCollapse: 'collapse', background: '#fff' }}>
        <thead>
          <tr style={{ background: '#333', color: '#fff' }}>
            <th style={{ padding: 8, textAlign: 'left' }}>Name</th>
            <th style={{ padding: 8, textAlign: 'left' }}>Contact</th>
            <th style={{ padding: 8, textAlign: 'left' }}>Phone</th>
            <th style={{ padding: 8, textAlign: 'left' }}>Email</th>
            <th style={{ padding: 8 }}>Actions</th>
          </tr>
        </thead>
        <tbody>
          {suppliers.map((s) => (
            <tr key={s.id} style={{ borderBottom: '1px solid #ddd' }}>
              <td style={{ padding: 8 }}>{s.name}</td>
              <td style={{ padding: 8 }}>{s.contact_person}</td>
              <td style={{ padding: 8 }}>{s.phone}</td>
              <td style={{ padding: 8 }}>{s.email}</td>
              <td style={{ padding: 8 }}>
                <button onClick={() => handleEdit(s)} style={{ marginRight: 6 }}>Edit</button>
                <button onClick={() => handleDelete(s.id)}>Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}