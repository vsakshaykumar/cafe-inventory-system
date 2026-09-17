import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  if (!user) return null;

  return (
    <nav style={{
      display: 'flex', justifyContent: 'space-between', alignItems: 'center',
      padding: '12px 24px', background: '#3B2A20', color: '#fff'
    }}>
      <div style={{ display: 'flex', gap: 20, alignItems: 'center' }}>
        <strong>Cafe Inventory</strong>
        <Link to="/dashboard" style={{ color: '#fff' }}>Dashboard</Link>
        <Link to="/bulk-stock-add" style={{ color: '#fff' }}>Bulk Stock Add</Link>
        <Link to="/items" style={{ color: '#fff' }}>Items</Link>
        <Link to="/purchase-orders" style={{ color: '#fff' }}>Purchase Orders</Link>
        
        {user.role === 'admin' && <Link to="/suppliers" style={{ color: '#fff' }}>Suppliers</Link>}
        {user.role === 'admin' && <Link to="/supplier-history" style={{ color: '#fff' }}>Supplier History</Link>}
        <Link to="/transactions" style={{ color: '#fff' }}>Transactions</Link>
        {user.role === 'admin' && <Link to="/reports" style={{ color: '#fff' }}>Reports</Link>}
        {user.role === 'admin' && <Link to="/manage-users" style={{ color: '#fff' }}>Manage Staff</Link>}
      </div>
      <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
        <span>{user.name} ({user.role})</span>
        <button onClick={handleLogout} style={{ padding: '6px 12px' }}>Logout</button>
      </div>
    </nav>
  );
}