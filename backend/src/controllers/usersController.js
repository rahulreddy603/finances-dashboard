const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');
const { getDb } = require('../models/database');

async function listUsers(req, res) {
  try {
    const db = await getDb();
    const { role, status, page = 1, limit = 20 } = req.query;
    const offset = (page - 1) * limit;

    let query = 'SELECT id, name, email, role, status, created_at FROM users WHERE 1=1';
    const params = [];

    if (role) { query += ' AND role = ?'; params.push(role); }
    if (status) { query += ' AND status = ?'; params.push(status); }

    const totalResult = await db.get(`SELECT COUNT(*) as count FROM users WHERE 1=1${role ? ' AND role = ?' : ''}${status ? ' AND status = ?' : ''}`, ...params);
    const total = totalResult.count;

    query += ' ORDER BY created_at DESC LIMIT ? OFFSET ?';
    params.push(Number(limit), Number(offset));

    const users = await db.all(query, ...params);
    res.json({ users, pagination: { total, page: Number(page), limit: Number(limit), pages: Math.ceil(total / limit) } });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to list users' });
  }
}

async function getUser(req, res) {
  try {
    const db = await getDb();
    const user = await db.get('SELECT id, name, email, role, status, created_at FROM users WHERE id = ?', req.params.id);
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json({ user });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to retrieve user' });
  }
}

async function createUser(req, res) {
  try {
    const { name, email, password, role = 'viewer' } = req.body;
    const db = await getDb();

    const existing = await db.get('SELECT id FROM users WHERE email = ?', email);
    if (existing) return res.status(409).json({ error: 'Email already exists' });

    const hash = await bcrypt.hash(password, 10);
    const id = uuidv4();

    await db.run('INSERT INTO users (id, name, email, password_hash, role) VALUES (?, ?, ?, ?, ?)', id, name, email, hash, role);
    const user = await db.get('SELECT id, name, email, role, status, created_at FROM users WHERE id = ?', id);

    res.status(201).json({ message: 'User created', user });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to create user' });
  }
}

async function updateUser(req, res) {
  try {
    const db = await getDb();
    const { id } = req.params;
    const { name, role, status } = req.body;

    if (req.user.role !== 'admin' && req.user.id !== id) {
      return res.status(403).json({ error: 'Cannot modify other users' });
    }

    const user = await db.get('SELECT * FROM users WHERE id = ?', id);
    if (!user) return res.status(404).json({ error: 'User not found' });

    const updates = [];
    const params = [];
    if (name) { updates.push('name = ?'); params.push(name); }
    if (role && req.user.role === 'admin') { updates.push('role = ?'); params.push(role); }
    if (status && req.user.role === 'admin') { updates.push('status = ?'); params.push(status); }
    updates.push('updated_at = CURRENT_TIMESTAMP');

    if (updates.length === 1) return res.status(400).json({ error: 'No valid fields to update' });

    params.push(id);
    await db.run(`UPDATE users SET ${updates.join(', ')} WHERE id = ?`, ...params);

    const updated = await db.get('SELECT id, name, email, role, status, created_at FROM users WHERE id = ?', id);
    res.json({ message: 'User updated', user: updated });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to update user' });
  }
}

async function deleteUser(req, res) {
  try {
    const db = await getDb();
    const { id } = req.params;

    if (req.user.id === id) return res.status(400).json({ error: 'Cannot deactivate yourself' });

    const user = await db.get('SELECT * FROM users WHERE id = ?', id);
    if (!user) return res.status(404).json({ error: 'User not found' });

    await db.run("UPDATE users SET status = 'inactive', updated_at = CURRENT_TIMESTAMP WHERE id = ?", id);
    res.json({ message: 'User deactivated successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to deactivate user' });
  }
}

module.exports = { listUsers, getUser, createUser, updateUser, deleteUser };