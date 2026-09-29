import { useEffect, useState } from 'react';
import api from '../api/axiosInstance';
import { useAuth } from '../context/AuthContext';

export default function Items() {
  const { user } = useAuth();
  const [items, setItems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [newCategory, setNewCategory] = useState('');
  const [showAddCategory, setShowAddCategory] = useState(false);
  const [form, setForm] = useState({
    name: '', category_id: '', supplier_id: '', unit: '',
    unit_price: '', current_stock: '', safety_stock_threshold: ''
  });
  const [error, setError] = useState('');

  const loadItems = () => api.get('/items').then((res) => setItems(res.data));

  useEffect(() => {
    loadItems();
    api.get('/categories').then((res) => setCategories(res.data));
    api.get('/suppliers').then((res) => setSuppliers(res.data));
  }, []);

  const resetForm = () => {
    setForm({ name: '', category_id: '', supplier_id: '', unit: '', unit_price: '', current_stock: '', safety_stock_threshold: '' });
    setEditingId(null);
  };

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleAddCategory = async () => {
    if (!newCategory.trim()) return;
    try {
      const res = await api.post('/categories', { name: newCategory.trim() });
      setCategories([...categories, res.data].sort((a, b) => a.name.localeCompare(b.name)));
      setForm({ ...form, category_id: res.data.id });
      setNewCategory('');
      setShowAddCategory(false);
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to add category');
    }
  };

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
      <h2 style={{ marginBottom: 16 }}>Items</h2>

      {user.role === 'admin' && (
        <form onSubmit={handleSubmit} style={{ background: '#fff', padding: 16, borderRadius: 8, marginBottom: 20, maxWidth: 500 }}>
          <h3 style={{ marginBottom: 16 }}>{editingId ? 'Edit Item' : 'Add New Item'}</h3>

          <label style={{ display: 'block', fontSize: 13, color: '#000', marginBottom: 2 }}>Item Name</label>
          <input name="name" value={form.name} onChange={handleChange} required
            style={{ width: '100%', padding: 8, marginBottom: 12 }} />

          <label style={{ display: 'block', fontSize: 13, color: '#000', marginBottom: 2 }}>Category</label>
          <select name="category_id" value={form.category_id} onChange={handleChange}
            style={{ width: '100%', padding: 8, marginBottom: 6, color: form.category_id ? '#000' : '#444' }}>
            <option value="" disabled hidden>Select Category</option>
            {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>

          {showAddCategory ? (
            <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
              <input
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value)}
                placeholder="New category name"
                style={{ flex: 1, padding: 6 }}
              />
              <button type="button" onClick={handleAddCategory} style={{ padding: '6px 10px' }}>Add</button>
              <button type="button" onClick={() => { setShowAddCategory(false); setNewCategory(''); }} style={{ padding: '6px 10px' }}>Cancel</button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setShowAddCategory(true)}
              style={{ background: 'none', border: 'none', color: '#C0622A', fontSize: 12.5, cursor: 'pointer', padding: 0, marginBottom: 12, textAlign: 'left' }}
            >
              + Add new category
            </button>
          )}

          <label style={{ display: 'block', fontSize: 13, color: '#000', marginBottom: 2 }}>Supplier</label>
          <select name="supplier_id" value={form.supplier_id} onChange={handleChange}
            style={{ width: '100%', padding: 8, marginBottom: 12, color: form.supplier_id ? '#000' : '#444' }}>
            <option value="" disabled hidden>Select Supplier</option>
            {suppliers.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>

          <label style={{ display: 'block', fontSize: 13, color: '#000', marginBottom: 2 }}>Unit (kg, litre, packet, etc.)</label>
          <input name="unit" value={form.unit} onChange={handleChange} required
            style={{ width: '100%', padding: 8, marginBottom: 12 }} />

          <label style={{ display: 'block', fontSize: 13, color: '#000', marginBottom: 2 }}>Unit Price (Rs.)</label>
          <input name="unit_price" type="number" step="0.01" min="0" value={form.unit_price} onChange={handleChange}
            style={{ width: '100%', padding: 8, marginBottom: 12 }} />

          <label style={{ display: 'block', fontSize: 13, color: '#000', marginBottom: 2 }}>Current Stock</label>
          <input name="current_stock" type="number" step="0.01" min="0" value={form.current_stock} onChange={handleChange}
            style={{ width: '100%', padding: 8, marginBottom: 12 }} />

          <label style={{ display: 'block', fontSize: 13, color: '#000', marginBottom: 2 }}>Safety Stock Threshold</label>
          <input name="safety_stock_threshold" type="number" step="0.01" min="0" value={form.safety_stock_threshold} onChange={handleChange}
            style={{ width: '100%', padding: 8, marginBottom: 12 }} />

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
            <th style={{ padding: 8, textAlign: 'left' }}>Unit Price</th>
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
              <td style={{ padding: 8 }}>₹{parseFloat(item.unit_price).toFixed(2)}</td>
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