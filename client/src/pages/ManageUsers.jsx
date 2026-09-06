import { useState } from 'react';
import api from '../api/axiosInstance';

export default function ManageUsers() {
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'staff' });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      await api.post('/auth/register', form);
      setSuccess(`Account created for ${form.name} (${form.email}). Share these credentials with them.`);
      setForm({ name: '', email: '', password: '', role: 'staff' });
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to create account');
    }
  };

  return (
    <div style={{ padding: 24 }}>
      <h2 style= {{ marginBottom : 16 }}>Create Staff / Admin Account</h2>
      <form onSubmit={handleSubmit} style={{ background: '#fff', padding: 16, borderRadius: 8, maxWidth: 400 }}>
  <label style={{ display: 'block', fontSize: 13, color: '#000', marginBottom: 2 }}>Full Name</label>
  <input name="name" value={form.name} onChange={handleChange} required
    style={{ width: '100%', padding: 8, marginBottom: 12 }} />

  <label style={{ display: 'block', fontSize: 13, color: '#000', marginBottom: 2 }}>Email</label>
  <input name="email" type="email" value={form.email} onChange={handleChange} required
    style={{ width: '100%', padding: 8, marginBottom: 12 }} />

  <label style={{ display: 'block', fontSize: 13, color: '#000', marginBottom: 2 }}>Temporary Password</label>
  <input name="password" type="text" value={form.password} onChange={handleChange} required
    style={{ width: '100%', padding: 8, marginBottom: 12 }} />

  <label style={{ display: 'block', fontSize: 13, color: '#000', marginBottom: 2 }}>Role</label>
  <select name="role" value={form.role} onChange={handleChange}
    style={{ width: '100%', padding: 8, marginBottom: 12 }}>
    <option value="staff">Staff</option>
    <option value="admin">Admin</option>
  </select>

  {error && <p style={{ color: 'red' }}>{error}</p>}
  {success && <p style={{ color: 'green' }}>{success}</p>}
  <button type="submit" style={{ padding: '8px 16px' }}>Create Account</button>
</form>
      <p style={{ marginTop: 16, color: '#666', maxWidth: 400 }}>
        Note: the password is shown here in plain text only so you can share it with the new
        employee — it is stored securely (hashed) in the database, not in readable form.
      </p>
    </div>
  );
}