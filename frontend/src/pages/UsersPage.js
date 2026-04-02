import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useFetch } from '../hooks/useFetch';
import { usersApi } from '../services/api';
import Modal from '../components/Modal';
import { FormField, SubmitBtn } from '../components/FormField';
const UsersPage = () => {
  const { can } = useAuth();
  const { data: users, refetch } = useFetch(() => usersApi.list(), []);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ username: '', email: '', password: '', role: 'user' });
  const [error, setError] = useState('');
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      if (editing) {
        await usersApi.update(editing.id, form);
      } else {
        await usersApi.create(form);
      }
      setModalOpen(false);
      setEditing(null);
      refetch();
    } catch (err) {
      setError(err.message);
    }
  };
  const handleEdit = (user) => {
    setForm(user);
    setEditing(user);
    setModalOpen(true);
  };
  const handleDelete = async (id) => {
    await usersApi.deactivate(id);
    refetch();
  };
  if (!can('manage_users')) return <div>Access denied</div>;
  return (
    <div>
      <h1>Users</h1>
      <button onClick={() => setModalOpen(true)}>Add User</button>
      <div className="user-cards">
        {users?.users?.map(u => (
          <div key={u.id} className="user-card">
            <p>{u.name}</p>
            <p>{u.email}</p>
            <p>{u.role}</p>
            <button onClick={() => handleEdit(u)}>Edit</button>
            <button onClick={() => handleDelete(u.id)}>Delete</button>
          </div>
        ))}
      </div>
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)}>
        <form onSubmit={handleSubmit}>
          <FormField label="Username" type="text" value={form.username} onChange={e => setForm({...form, username: e.target.value})} />
          <FormField label="Email" type="email" value={form.email} onChange={e => setForm({...form, email: e.target.value})} />
          <FormField label="Password" type="password" value={form.password} onChange={e => setForm({...form, password: e.target.value})} />
          <FormField label="Role" type="select" value={form.role} onChange={e => setForm({...form, role: e.target.value})} options={['user', 'admin']} />
          <SubmitBtn text={editing ? 'Update' : 'Create'} />
        </form>
        {error && <div className="error-message">{error}</div>}
      </Modal>
    </div>
  );
};
export default UsersPage;