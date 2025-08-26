import React from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  PointElement,
  LineElement,
} from 'chart.js';
import { Bar, Pie, Line } from 'react-chartjs-2';
import Card from '../ui/Card/Card';
import { format, eachMonthOfInterval, subMonths } from 'date-fns';
import { nl } from 'date-fns/locale';
import './Charts.css';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  PointElement,
  LineElement
);

const Charts = ({ transactions, categories }) => {
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('nl-NL', {
      style: 'currency',
      currency: 'EUR'
    }).format(amount);
  };

  // Category spending chart data
  const categorySpending = categories.map(category => {
    const spent = transactions
      .filter(t => t.type === 'expense' && t.categoryId === category.id)
      .reduce((sum, t) => sum + t.amount, 0);
    return { name: category.name, spent };
  }).filter(c => c.spent > 0);

  const categoryChartData = {
    labels: categorySpending.map(c => c.name),
    datasets: [
      {
        label: 'Uitgaven per categorie',
        data: categorySpending.map(c => c.spent),
        backgroundColor: [
          '#FF6384',
          '#36A2EB',
          '#FFCE56',
          '#4BC0C0',
          '#9966FF',
          '#FF9F40',
          '#FF6384',
          '#C9CBCF'
        ],
        borderWidth: 2,
        borderColor: '#fff'
      }
    ]
  };

  // Monthly income/expense trend (last 6 months)
  const sixMonthsAgo = subMonths(new Date(), 5);
  const monthsInterval = eachMonthOfInterval({
    start: sixMonthsAgo,
    end: new Date()
  });

  const monthlyData = monthsInterval.map(month => {
    const monthStart = new Date(month.getFullYear(), month.getMonth(), 1);
    const monthEnd = new Date(month.getFullYear(), month.getMonth() + 1, 0);
    
    const monthTransactions = transactions.filter(t => {
      return t.date >= monthStart && t.date <= monthEnd;
    });

    const income = monthTransactions
      .filter(t => t.type === 'income')
      .reduce((sum, t) => sum + t.amount, 0);
    
    const expenses = monthTransactions
      .filter(t => t.type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0);

    return {
      month: format(month, 'MMM yyyy', { locale: nl }),
      income,
      expenses
    };
  });

  const lineChartData = {
    labels: monthlyData.map(d => d.month),
    datasets: [
      {
        label: 'Inkomsten',
        data: monthlyData.map(d => d.income),
        borderColor: '#28a745',
        backgroundColor: 'rgba(40, 167, 69, 0.1)',
        tension: 0.4,
        fill: true
      },
      {
        label: 'Uitgaven',
        data: monthlyData.map(d => d.expenses),
        borderColor: '#dc3545',
        backgroundColor: 'rgba(220, 53, 69, 0.1)',
        tension: 0.4,
        fill: true
      }
    ]
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top'
      },
      tooltip: {
        callbacks: {
          label: function(context) {
            return context.dataset.label + ': ' + formatCurrency(context.parsed.y || context.parsed);
          }
        }
      }
    },
    scales: {
      y: {
        beginAtZero: true,
        ticks: {
          callback: function(value) {
            return formatCurrency(value);
          }
        }
      }
    }
  };

  const pieOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom'
      },
      tooltip: {
        callbacks: {
          label: function(context) {
            const total = context.dataset.data.reduce((sum, value) => sum + value, 0);
            const percentage = ((context.parsed / total) * 100).toFixed(1);
            return context.label + ': ' + formatCurrency(context.parsed) + ' (' + percentage + '%)';
          }
        }
      }
    }
  };

  if (transactions.length === 0) {
    return (
      <Card className="charts__empty">
        <div className="charts__empty-content">
          <h3>Geen data beschikbaar</h3>
          <p>Voeg transacties toe om grafieken te kunnen bekijken.</p>
        </div>
      </Card>
    );
  }

  return (
    <div className="charts">
      <div className="charts__grid">
        {/* Monthly Trend */}
        <Card className="charts__card">
          <h3>Inkomsten vs. uitgaven (6 maanden)</h3>
          <div className="charts__container">
            <Line data={lineChartData} options={chartOptions} />
          </div>
        </Card>

        {/* Category Spending */}
        {categorySpending.length > 0 && (
          <Card className="charts__card">
            <h3>Uitgaven per categorie</h3>
            <div className="charts__container">
              <Pie data={categoryChartData} options={pieOptions} />
            </div>
          </Card>
        )}

        {/* Category Bar Chart */}
        {categorySpending.length > 0 && (
          <Card className="charts__card charts__card--wide">
            <h3>Categorieën overzicht</h3>
            <div className="charts__container">
              <Bar 
                data={{
                  labels: categorySpending.map(c => c.name),
                  datasets: [
                    {
                      label: 'Uitgegeven',
                      data: categorySpending.map(c => c.spent),
                      backgroundColor: '#dc3545',
                    }
                  ]
                }} 
                options={chartOptions} 
              />
            </div>
          </Card>
        )}
      </div>
    </div>
  );
};

export default Charts;
