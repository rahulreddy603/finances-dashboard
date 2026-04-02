import React from 'react';
import { useAuth } from '../context/AuthContext';
import { useFetch } from '../hooks/useFetch';
import { dashboardApi } from '../services/api';
import StatCard from '../components/StatCard';
import { formatCurrency } from '../utils/format';
const DashboardPage = () => {
  const { user } = useAuth();
  const { data: summary } = useFetch(() => dashboardApi.summary(), []);
  if (!user) return <div>Please login</div>;
  return (
    <div>
      <h1>Dashboard</h1>
      {summary?.summary && (
        <div className="stats">
          <StatCard title="Total Income" value={formatCurrency(summary.summary.total_income)} />
          <StatCard title="Total Expense" value={formatCurrency(summary.summary.total_expenses)} />
          <StatCard title="Balance" value={formatCurrency(summary.summary.net_balance)} />
        </div>
      )}
      {/* Recent activity, chart */ }
    </div>
  );
};
export default DashboardPage;