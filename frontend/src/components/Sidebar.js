import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
const Sidebar = () => {
  const { user, logout, can } = useAuth();
  if (!user) return null;
  return (
    <aside>
      <h2>Finance Dashboard</h2>
      <nav>
        <Link to="/">Dashboard</Link>
        <Link to="/records">Records</Link>
        <Link to="/analytics">Analytics</Link>
        {can('manage_users') && <Link to="/users">Users</Link>}
      </nav>
      <button onClick={logout}>Logout</button>
    </aside>
  );
};
export default Sidebar;