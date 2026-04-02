import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useFetch } from '../hooks/useFetch';
import { recordsApi } from '../services/api';
import Modal from '../components/Modal';
import { FormField, SubmitBtn } from '../components/FormField';
import { formatCurrency, formatDate } from '../utils/format';
const RecordsPage = () => {
  const { user } = useAuth();
  const { data: records, loading, refetch } = useFetch(() => recordsApi.list(), []);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ type: 'income', amount: '', description: '', date: '' });
  const [error, setError] = useState('');
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      if (editing) {
        await recordsApi.update(editing.id, form);
      } else {
        await recordsApi.create(form);
      }
      setModalOpen(false);
      setEditing(null);
      refetch();
    } catch (err) {
      setError(err.message);
    }
  };
  const handleEdit = (record) => {
    setForm(record);
    setEditing(record);
    setModalOpen(true);
  };
  const handleDelete = async (id) => {
    await recordsApi.delete(id);
    refetch();
  };
  if (!user) return <div>Please login</div>;
  if (loading) return <div>Loading...</div>;
  return (
    <div>
      <h1>Records</h1>
      {(user?.role === 'analyst' || user?.role === 'admin') && (
        <button onClick={() => setModalOpen(true)}>Add Record</button>
      )}
      <table>
        <thead>
          <tr>
            <th>Type</th>
            <th>Amount</th>
            <th>Description</th>
            <th>Date</th>
            {user?.role === 'admin' && <th>Actions</th>}
          </tr>
        </thead>
        <tbody>
          {records?.records?.map(r => (
            <tr key={r.id}>
              <td>{r.type}</td>
              <td>{formatCurrency(r.amount)}</td>
              <td>{r.description}</td>
              <td>{formatDate(r.date)}</td>
              {user?.role === 'admin' && (
                <td>
                  <button onClick={() => handleEdit(r)}>Edit</button>
                  <button onClick={() => handleDelete(r.id)}>Delete</button>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)}>
        <form onSubmit={handleSubmit}>
          <FormField label="Type" type="select" value={form.type} onChange={e => setForm({...form, type: e.target.value})} options={['income', 'expense']} />
          <FormField label="Amount" type="number" value={form.amount} onChange={e => setForm({...form, amount: e.target.value})} />
          <FormField label="Description" type="text" value={form.description} onChange={e => setForm({...form, description: e.target.value})} />
          <FormField label="Date" type="date" value={form.date} onChange={e => setForm({...form, date: e.target.value})} />
          <SubmitBtn text={editing ? 'Update' : 'Create'} />
        </form>
        {error && <div className="error-message">{error}</div>}
      </Modal>
    </div>
  );
};
export default RecordsPage;