const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');
const { getDb } = require('../models/database');

const INCOME_CATEGORIES = ['Salary', 'Freelance', 'Investment', 'Bonus', 'Rental Income', 'Consulting'];
const EXPENSE_CATEGORIES = ['Rent', 'Utilities', 'Groceries', 'Transport', 'Healthcare', 'Entertainment', 'Software', 'Marketing', 'Travel', 'Office Supplies'];

function randomAmount(min, max) {
  return Math.round((Math.random() * (max - min) + min) * 100) / 100;
}

function randomDate(daysBack) {
  const d = new Date();
  d.setDate(d.getDate() - Math.floor(Math.random() * daysBack));
  return d.toISOString().split('T')[0];
}

async function seed() {
  const db = await getDb();
  console.log('🌱 Seeding database...');

  // Clear existing
  await db.exec('DELETE FROM financial_records; DELETE FROM users;');

  // Create users
  const users = [
    { name: 'Admin User', email: 'admin@finance.com', password: 'admin123', role: 'admin' },
    { name: 'Alice Analyst', email: 'analyst@finance.com', password: 'analyst123', role: 'analyst' },
    { name: 'Victor Viewer', email: 'viewer@finance.com', password: 'viewer123', role: 'viewer' },
    { name: 'Bob Manager', email: 'bob@finance.com', password: 'bob12345', role: 'analyst' },
  ];

  const userIds = [];
  for (const u of users) {
    const id = uuidv4();
    const hash = await bcrypt.hash(u.password, 10);
    await db.run('INSERT INTO users (id, name, email, password_hash, role) VALUES (?, ?, ?, ?, ?)', id, u.name, u.email, hash, u.role);
    userIds.push(id);
    console.log(`  ✓ Created ${u.role}: ${u.email} / ${u.password}`);
  }

  // Create 150 financial records in a transaction
  await db.exec('BEGIN TRANSACTION');
  for (let i = 0; i < 150; i++) {
    const type = Math.random() > 0.45 ? 'expense' : 'income';
    const categories = type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
    const category = categories[Math.floor(Math.random() * categories.length)];
    const amount = type === 'income' ? randomAmount(1000, 15000) : randomAmount(50, 5000);

    await db.run(
      'INSERT INTO financial_records (id, amount, type, category, date, notes, created_by) VALUES (?, ?, ?, ?, ?, ?, ?)',
      uuidv4(),
      amount,
      type,
      category,
      randomDate(365),
      `${type === 'income' ? 'Received' : 'Paid'} for ${category.toLowerCase()}`,
      userIds[Math.floor(Math.random() * 2)] // only admin and analyst
    );
  }
  await db.exec('COMMIT');

  console.log('  ✓ Created 150 financial records');
  console.log('\n✅ Seed complete!\n');
}

seed().catch(console.error);