import { useEffect, useState } from 'react';
import api from '../api/axiosInstance';
import { useAuth } from '../context/AuthContext';

export default function Items() {
  const { user } = useAuth();
  const [items, setItems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({
    name: '', category_id: '', supplier_id: '', unit: '',
    unit_price: '', current_stock: '', safety_stock_threshold: ''
  });
  const [error, setError] = useState('');

  const loadItems = () => api.get('/items').then((res) => setItems(res.data));

  useEffect(() => {
    loadItems();
    // categories/suppliers dropdowns — simple inline fetch since no dedicated endpoints yet
    api.get('/items').then((res) => {
      const cats = [...new Map(res.data.filter(i => i.category_id).map(i => [i.category_id, i.category_name])).entries()];
      const sups = [...new Map(res.data.filter(i => i.supplier_id).map(i => [i.supplier_id, i.supplier_name])).entries()];
      setCategories(cats);
      setSuppliers(sups);
    });
  }, []);

  const resetForm = () => {
    setForm({ name: '', category_id: '', supplier_id: '', unit: '', unit_price: '', current_stock: '', safety_stock_threshold: '' });
    setEditingId(null);
  };

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      if (editingId) {
        await api.put(`/items/${editingId}`, form);
      } else {
        await api.post('/items', form);
      }
      resetForm();
      loadItems();
    } catch (err) {
      setError(err.response?.data?.error || 'Save failed');
    }
  };

  const handleEdit = (item) => {
    setEditingId(item.id);
    setForm({
      name: item.name, category_id: item.category_id || '', supplier_id: item.supplier_id || '',
      unit: item.unit, unit_price: item.unit_price, current_stock: item.current_stock,
      safety_stock_threshold: item.safety_stock_threshold
    });
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this item?')) return;
    await api.delete(`/items/${id}`);
    loadItems();
  };

  return (
    <div style={{ padding: 24 }}>
      <h2>Items</h2>

      {user.role === 'admin' && (
        <form onSubmit={handleSubmit} style={{ background: '#fff', padding: 16, borderRadius: 8, marginBottom: 20, maxWidth: 500 }}>
          <h3>{editingId ? 'Edit Item' : 'Add New Item'}</h3>
          <input name="name" placeholder="Name" value={form.name} onChange={handleChange} required
            style={{ width: '100%', padding: 8, marginBottom: 8 }} />
          <input name="category_id" placeholder="Category ID" value={form.category_id} onChange={handleChange}
            style={{ width: '100%', padding: 8, marginBottom: 8 }} />
          <input name="supplier_id" placeholder="Supplier ID" value={form.supplier_id} onChange={handleChange}
            style={{ width: '100%', padding: 8, marginBottom: 8 }} />
          <input name="unit" placeholder="Unit (kg, litre, packet)" value={form.unit} onChange={handleChange} required
            style={{ width: '100%', padding: 8, marginBottom: 8 }} />
          <input name="unit_price" type="number" step="0.01" placeholder="Unit Price" value={form.unit_price} onChange={handleChange}
            style={{ width: '100%', padding: 8, marginBottom: 8 }} />
          <input name="current_stock" type="number" step="0.01" placeholder="Current Stock" value={form.current_stock} onChange={handleChange}
            style={{ width: '100%', padding: 8, marginBottom: 8 }} />
          <input name="safety_stock_threshold" type="number" step="0.01" placeholder="Safety Threshold" value={form.safety_stock_threshold} onChange={handleChange}
            style={{ width: '100%', padding: 8, marginBottom: 8 }} />
          {error && <p style={{ color: 'red' }}>{error}</p>}
          <button type="submit" style={{ padding: '8px 16px', marginRight: 8 }}>{editingId ? 'Update' : 'Add'} Item</button>
          {editingId && <button type="button" onClick={resetForm} style={{ padding: '8px 16px' }}>Cancel</button>}
        </form>
      )}

      <table style={{ width: '100%', borderCollapse: 'collapse', background: '#fff' }}>
        <thead>
          <tr style={{ background: '#333', color: '#fff' }}>
            <th style={{ padding: 8, textAlign: 'left' }}>Name</th>
            <th style={{ padding: 8, textAlign: 'left' }}>Category</th>
            <th style={{ padding: 8, textAlign: 'left' }}>Supplier</th>
            <th style={{ padding: 8, textAlign: 'left' }}>Stock</th>
            <th style={{ padding: 8, textAlign: 'left' }}>Threshold</th>
            {user.role === 'admin' && <th style={{ padding: 8 }}>Actions</th>}
          </tr>
        </thead>
        <tbody>
          {items.map((item) => (
            <tr key={item.id} style={{ borderBottom: '1px solid #ddd' }}>
              <td style={{ padding: 8 }}>{item.name}</td>
              <td style={{ padding: 8 }}>{item.category_name}</td>
              <td style={{ padding: 8 }}>{item.supplier_name}</td>
              <td style={{ padding: 8 }}>{item.current_stock} {item.unit}</td>
              <td style={{ padding: 8 }}>{item.safety_stock_threshold}</td>
              {user.role === 'admin' && (
                <td style={{ padding: 8 }}>
                  <button onClick={() => handleEdit(item)} style={{ marginRight: 6 }}>Edit</button>
                  <button onClick={() => handleDelete(item.id)}>Delete</button>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}