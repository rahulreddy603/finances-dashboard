import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
const LoginPage = () => {
  const { login, register } = useAuth();
  const [isLogin, setIsLogin] = useState(true);
  const [form, setForm] = useState({ username: '', email: '', password: '', role: 'viewer' });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      if (isLogin) {
        await login(form.email, form.password);
      } else {
        await register(form.username, form.email, form.password, form.role);
        setSuccess('Registration successful! You can now login.');
        setIsLogin(true);
        setForm({ username: '', email: '', password: '', role: 'viewer' });
      }
    } catch (err) {
      setError(err.message);
    }
  };
  
  return (
    <div className="login-container">
      <h1>{isLogin ? 'Login' : 'Register'}</h1>
      <form onSubmit={handleSubmit}>
        {!isLogin && <input placeholder="Full Name" value={form.username} onChange={e => setForm({...form, username: e.target.value})} required />}
        <input placeholder="Email" type="email" value={form.email} onChange={e => setForm({...form, email: e.target.value})} required />
        <input type="password" placeholder="Password" value={form.password} onChange={e => setForm({...form, password: e.target.value})} required />
        {!isLogin && (
          <div className="role-selector">
            <label htmlFor="role">Select Role:</label>
            <select id="role" value={form.role} onChange={e => setForm({...form, role: e.target.value})}>
              <option value="viewer">Viewer (Read-only access)</option>
              <option value="analyst">Analyst (Create & read records)</option>
              <option value="admin">Admin (Full access)</option>
            </select>
          </div>
        )}
        <button type="submit">{isLogin ? 'Login' : 'Register'}</button>
      </form>
      {error && <div className="error-message">{error}</div>}
      {success && <div className="success-message">{success}</div>}
      <button onClick={() => {
        setIsLogin(!isLogin);
        setError('');
        setSuccess('');
      }}>Switch to {isLogin ? 'Register' : 'Login'}</button>
      <div className="demo-buttons">
        <h3>Quick Demo Access:</h3>
        <button onClick={() => login('admin@finance.com', 'admin123')}>Demo Admin</button>
        <button onClick={() => login('analyst@finance.com', 'analyst123')}>Demo Analyst</button>
        <button onClick={() => login('viewer@finance.com', 'viewer123')}>Demo Viewer</button>
      </div>
    </div>
  );
};
export default LoginPage;