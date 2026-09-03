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
      <h2>Create Staff / Admin Account</h2>
      <form onSubmit={handleSubmit} style={{ background: '#fff', padding: 16, borderRadius: 8, maxWidth: 400 }}>
        <input name="name" placeholder="Full Name" value={form.name} onChange={handleChange} required
          style={{ width: '100%', padding: 8, marginBottom: 8 }} />
        <input name="email" type="email" placeholder="Email" value={form.email} onChange={handleChange} required
          style={{ width: '100%', padding: 8, marginBottom: 8 }} />
        <input name="password" type="text" placeholder="Temporary Password" value={form.password} onChange={handleChange} required
          style={{ width: '100%', padding: 8, marginBottom: 8 }} />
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