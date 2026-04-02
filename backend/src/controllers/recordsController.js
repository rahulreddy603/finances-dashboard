const { v4: uuidv4 } = require('uuid');
const { getDb } = require('../models/database');

async function listRecords(req, res) {
  try {
    const db = await getDb();
    const { type, category, start_date, end_date, page = 1, limit = 20, search } = req.query;
    const offset = (page - 1) * limit;

    let where = 'WHERE is_deleted = 0';
    const params = [];

    if (type) { where += ' AND type = ?'; params.push(type); }
    if (category) { where += ' AND category = ?'; params.push(category); }
    if (start_date) { where += ' AND date >= ?'; params.push(start_date); }
    if (end_date) { where += ' AND date <= ?'; params.push(end_date); }
    if (search) { where += ' AND (notes LIKE ? OR category LIKE ?)'; params.push(`%${search}%`, `%${search}%`); }

    const totalResult = await db.get(`SELECT COUNT(*) as count FROM financial_records ${where}`, ...params);
    const total = totalResult.count;

    const records = await db.all(`
      SELECT r.*, u.name as created_by_name
      FROM financial_records r
      JOIN users u ON r.created_by = u.id
      ${where}
      ORDER BY r.date DESC, r.created_at DESC
      LIMIT ? OFFSET ?
    `, ...params, Number(limit), Number(offset));

    res.json({ records, pagination: { total, page: Number(page), limit: Number(limit), pages: Math.ceil(total / limit) } });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to list records' });
  }
}

async function getRecord(req, res) {
  try {
    const db = await getDb();
    const record = await db.get(`
      SELECT r.*, u.name as created_by_name
      FROM financial_records r
      JOIN users u ON r.created_by = u.id
      WHERE r.id = ? AND r.is_deleted = 0
    `, req.params.id);

    if (!record) return res.status(404).json({ error: 'Record not found' });
    res.json({ record });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to get record' });
  }
}

async function createRecord(req, res) {
  try {
    const db = await getDb();
    const { amount, type, category, date, notes } = req.body;
    const id = uuidv4();

    await db.run(`
      INSERT INTO financial_records (id, amount, type, category, date, notes, created_by)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `, id, amount, type, category, date, notes || null, req.user.id);

    const record = await db.get('SELECT * FROM financial_records WHERE id = ?', id);
    res.status(201).json({ message: 'Record created', record });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to create record' });
  }
}

async function updateRecord(req, res) {
  try {
    const db = await getDb();
    const { id } = req.params;

    const record = await db.get('SELECT * FROM financial_records WHERE id = ? AND is_deleted = 0', id);
    if (!record) return res.status(404).json({ error: 'Record not found' });

    const { amount, type, category, date, notes } = req.body;
    const updates = [];
    const params = [];

    if (amount !== undefined) { updates.push('amount = ?'); params.push(amount); }
    if (type) { updates.push('type = ?'); params.push(type); }
    if (category) { updates.push('category = ?'); params.push(category); }
    if (date) { updates.push('date = ?'); params.push(date); }
    if (notes !== undefined) { updates.push('notes = ?'); params.push(notes); }
    updates.push('updated_at = CURRENT_TIMESTAMP');

    if (updates.length === 1) return res.status(400).json({ error: 'No fields to update' });

    params.push(id);
    await db.run(`UPDATE financial_records SET ${updates.join(', ')} WHERE id = ?`, ...params);

    const updated = await db.get('SELECT * FROM financial_records WHERE id = ?', id);
    res.json({ message: 'Record updated', record: updated });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to update record' });
  }
}

async function deleteRecord(req, res) {
  try {
    const db = await getDb();
    const record = await db.get('SELECT * FROM financial_records WHERE id = ? AND is_deleted = 0', req.params.id);
    if (!record) return res.status(404).json({ error: 'Record not found' });

    await db.run('UPDATE financial_records SET is_deleted = 1, updated_at = CURRENT_TIMESTAMP WHERE id = ?', req.params.id);
    res.json({ message: 'Record deleted successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to delete record' });
  }
}

async function getCategories(req, res) {
  try {
    const db = await getDb();
    const categories = await db.all(`
      SELECT DISTINCT category, type, COUNT(*) as count
      FROM financial_records WHERE is_deleted = 0
      GROUP BY category, type
      ORDER BY category
    `);
    res.json({ categories });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch categories' });
  }
}

module.exports = { listRecords, getRecord, createRecord, updateRecord, deleteRecord, getCategories };