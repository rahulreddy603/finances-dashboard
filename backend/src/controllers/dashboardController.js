const { getDb } = require('../models/database');

async function getSummary(req, res) {
  try {
    const db = await getDb();
    const { start_date, end_date } = req.query;

    let dateFilter = 'WHERE is_deleted = 0';
    const params = [];
    if (start_date) { dateFilter += ' AND date >= ?'; params.push(start_date); }
    if (end_date) { dateFilter += ' AND date <= ?'; params.push(end_date); }

    const totals = await db.get(`
      SELECT
        SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END) as total_income,
        SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END) as total_expenses,
        COUNT(*) as total_records,
        COUNT(CASE WHEN type = 'income' THEN 1 END) as income_count,
        COUNT(CASE WHEN type = 'expense' THEN 1 END) as expense_count
      FROM financial_records ${dateFilter}
    `, ...params);

    const net_balance = (totals.total_income || 0) - (totals.total_expenses || 0);

    res.json({
      summary: {
        total_income: totals.total_income || 0,
        total_expenses: totals.total_expenses || 0,
        net_balance,
        total_records: totals.total_records,
        income_count: totals.income_count,
        expense_count: totals.expense_count
      }
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to get summary' });
  }
}

async function getCategoryBreakdown(req, res) {
  try {
    const db = await getDb();
    const { type, start_date, end_date } = req.query;

    let where = 'WHERE is_deleted = 0';
    const params = [];
    if (type) { where += ' AND type = ?'; params.push(type); }
    if (start_date) { where += ' AND date >= ?'; params.push(start_date); }
    if (end_date) { where += ' AND date <= ?'; params.push(end_date); }

    const categories = await db.all(`
      SELECT
        category,
        type,
        SUM(amount) as total,
        COUNT(*) as count,
        AVG(amount) as average,
        MIN(amount) as min_amount,
        MAX(amount) as max_amount
      FROM financial_records
      ${where}
      GROUP BY category, type
      ORDER BY total DESC
    `, ...params);

    res.json({ categories });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to get category breakdown' });
  }
}

async function getMonthlyTrends(req, res) {
  try {
    const db = await getDb();
    const { months = 12 } = req.query;

    const trends = await db.all(`
      SELECT
        strftime('%Y-%m', date) as month,
        type,
        SUM(amount) as total,
        COUNT(*) as count
      FROM financial_records
      WHERE is_deleted = 0
        AND date >= date('now', '-${Number(months)} months')
      GROUP BY strftime('%Y-%m', date), type
      ORDER BY month ASC
    `);

    const monthMap = {};
    trends.forEach(({ month, type, total, count }) => {
      if (!monthMap[month]) monthMap[month] = { month, income: 0, expenses: 0, income_count: 0, expense_count: 0 };
      if (type === 'income') { monthMap[month].income = total; monthMap[month].income_count = count; }
      else { monthMap[month].expenses = total; monthMap[month].expense_count = count; }
    });

    const result = Object.values(monthMap).map(m => ({ ...m, net: m.income - m.expenses }));
    res.json({ trends: result });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to get monthly trends' });
  }
}

async function getWeeklyTrends(req, res) {
  try {
    const db = await getDb();

    const trends = await db.all(`
      SELECT
        strftime('%Y-W%W', date) as week,
        type,
        SUM(amount) as total,
        COUNT(*) as count
      FROM financial_records
      WHERE is_deleted = 0
        AND date >= date('now', '-12 weeks')
      GROUP BY strftime('%Y-W%W', date), type
      ORDER BY week ASC
    `);

    const weekMap = {};
    trends.forEach(({ week, type, total, count }) => {
      if (!weekMap[week]) weekMap[week] = { week, income: 0, expenses: 0 };
      if (type === 'income') weekMap[week].income = total;
      else weekMap[week].expenses = total;
    });

    res.json({ trends: Object.values(weekMap) });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to get weekly trends' });
  }
}

async function getRecentActivity(req, res) {
  try {
    const db = await getDb();
    const { limit = 10 } = req.query;

    const records = await db.all(`
      SELECT r.*, u.name as created_by_name
      FROM financial_records r
      JOIN users u ON r.created_by = u.id
      WHERE r.is_deleted = 0
      ORDER BY r.created_at DESC
      LIMIT ?
    `, Number(limit));

    res.json({ records });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to get recent activity' });
  }
}

async function getInsights(req, res) {
  try {
    const db = await getDb();

    const topExpenseCategories = await db.all(`
      SELECT category, SUM(amount) as total
      FROM financial_records
      WHERE type = 'expense' AND is_deleted = 0
      GROUP BY category ORDER BY total DESC LIMIT 5
    `);

    const topIncomeCategories = await db.all(`
      SELECT category, SUM(amount) as total
      FROM financial_records
      WHERE type = 'income' AND is_deleted = 0
      GROUP BY category ORDER BY total DESC LIMIT 5
    `);

    const currentMonth = new Date().toISOString().slice(0, 7);
    const prevMonth = new Date(new Date().setMonth(new Date().getMonth() - 1)).toISOString().slice(0, 7);

    const monthComparison = await db.all(`
      SELECT
        strftime('%Y-%m', date) as month,
        SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END) as income,
        SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END) as expenses
      FROM financial_records
      WHERE is_deleted = 0 AND strftime('%Y-%m', date) IN (?, ?)
      GROUP BY strftime('%Y-%m', date)
    `, currentMonth, prevMonth);

    res.json({ insights: { topExpenseCategories, topIncomeCategories, monthComparison } });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to get insights' });
  }
}

module.exports = { getSummary, getCategoryBreakdown, getMonthlyTrends, getWeeklyTrends, getRecentActivity, getInsights };