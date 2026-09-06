import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axiosInstance';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const { login } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const res = await api.post('/auth/login', { email, password });
      login(res.data.user, res.data.token);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.error || 'Login failed');
    }
  };

  return (
    <div style={{ maxWidth: 360, margin: '80px auto', padding: 24, background: '#fff', borderRadius: 8 }}>
    
      <h2 style={{ marginBottom: 16 }}>Cafe Inventory — Login</h2>

      <form onSubmit={handleSubmit}>
  <label style={{ display: 'block', fontSize: 13, color: '#000', marginBottom: 2 }}>Email</label>
  <input type="email" value={email} onChange={(e) => setEmail(e.target.value)}
    style={{ width: '100%', padding: 8, marginBottom: 12 }} required />

  <label style={{ display: 'block', fontSize: 13, color: '#000', marginBottom: 2 }}>Password</label>
  <input type="password" value={password} onChange={(e) => setPassword(e.target.value)}
    style={{ width: '100%', padding: 8, marginBottom: 12 }} required />

  {error && <p style={{ color: 'red' }}>{error}</p>}
  <button type="submit" style={{ width: '100%', padding: 10 }}>Log In</button>
</form>
    </div>
  );
}