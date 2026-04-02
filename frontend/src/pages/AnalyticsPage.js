import React from 'react';
import { useAuth } from '../context/AuthContext';
import { useFetch } from '../hooks/useFetch';
import { dashboardApi } from '../services/api';
import { Line } from 'react-chartjs-2';
import 'chart.js/auto';
const AnalyticsPage = () => {
  const { user } = useAuth();
  const { data: trends } = useFetch(() => dashboardApi.monthlyTrends(), []);
  if (!user) return <div>Please login</div>;
  const chartData = {
    labels: trends?.trends?.map(t => t.month),
    datasets: [{
      label: 'Net Amount',
      data: trends?.trends?.map(t => t.net),
      borderColor: 'blue',
      fill: false
    }]
  };
  return (
    <div className="analytics-page">
      <h1>Analytics</h1>
      <Line data={chartData} />
    </div>
  );
};
export default AnalyticsPage;