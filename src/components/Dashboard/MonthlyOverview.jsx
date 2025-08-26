import React, { useState } from 'react';
import Button from '../ui/Button/Button';
import Card from '../ui/Card/Card';
import { format, startOfMonth, endOfMonth } from 'date-fns';
import { nl } from 'date-fns/locale';
import './MonthlyOverview.css';

const MonthlyOverview = ({ transactions, categories, onAddTransaction, onAddCategory }) => {
  const [selectedMonth, setSelectedMonth] = useState(new Date());

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('nl-NL', {
      style: 'currency',
      currency: 'EUR'
    }).format(amount);
  };

  // Filter transactions for selected month
  const monthStart = startOfMonth(selectedMonth);
  const monthEnd = endOfMonth(selectedMonth);
  
  const monthlyTransactions = transactions.filter(transaction => {
    const transactionDate = transaction.date;
    return transactionDate >= monthStart && transactionDate <= monthEnd;
  });

  // Calculate totals
  const totalIncome = monthlyTransactions
    .filter(t => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0);

  const totalExpenses = monthlyTransactions
    .filter(t => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0);

  const balance = totalIncome - totalExpenses;

  // Category spending this month
  const categorySpending = categories.map(category => {
    const spent = monthlyTransactions
      .filter(t => t.type === 'expense' && t.categoryId === category.id)
      .reduce((sum, t) => sum + t.amount, 0);
    
    return {
      ...category,
      spent,
      percentage: category.budget ? (spent / category.budget) * 100 : 0
    };
  }).filter(c => c.spent > 0);

  // Recent transactions (last 5)
  const recentTransactions = monthlyTransactions
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .slice(0, 5);

  const changeMonth = (direction) => {
    const newMonth = new Date(selectedMonth);
    newMonth.setMonth(newMonth.getMonth() + direction);
    setSelectedMonth(newMonth);
  };

  const getCategoryName = (categoryId) => {
    const category = categories.find(c => c.id === categoryId);
    return category ? category.name : 'Geen categorie';
  };

  return (
    <div className="monthly-overview">
      {/* Month Navigation */}
      <div className="monthly-overview__header">
        <button 
          className="monthly-overview__nav-btn"
          onClick={() => changeMonth(-1)}
        >
          ←
        </button>
        <h2 className="monthly-overview__month">
          {format(selectedMonth, 'MMMM yyyy', { locale: nl })}
        </h2>
        <button 
          className="monthly-overview__nav-btn"
          onClick={() => changeMonth(1)}
        >
          →
        </button>
      </div>

      {/* Quick Stats */}
      <div className="monthly-overview__stats">
        <Card className="stat-card stat-card--income">
          <div className="stat-card__content">
            <div className="stat-card__icon">💰</div>
            <div className="stat-card__info">
              <span className="stat-card__label">Inkomsten</span>
              <span className="stat-card__value">{formatCurrency(totalIncome)}</span>
            </div>
          </div>
        </Card>

        <Card className="stat-card stat-card--expense">
          <div className="stat-card__content">
            <div className="stat-card__icon">💸</div>
            <div className="stat-card__info">
              <span className="stat-card__label">Uitgaven</span>
              <span className="stat-card__value">{formatCurrency(totalExpenses)}</span>
            </div>
          </div>
        </Card>

        <Card className={`stat-card stat-card--balance ${balance >= 0 ? 'stat-card--positive' : 'stat-card--negative'}`}>
          <div className="stat-card__content">
            <div className="stat-card__icon">{balance >= 0 ? '📈' : '📉'}</div>
            <div className="stat-card__info">
              <span className="stat-card__label">Balans</span>
              <span className="stat-card__value">{formatCurrency(balance)}</span>
            </div>
          </div>
        </Card>
      </div>

      {/* Quick Actions */}
      <div className="monthly-overview__actions">
        <Card>
          <h3>Snelle acties</h3>
          <div className="quick-actions">
            <Button onClick={onAddTransaction} className="quick-action-btn">
              + Nieuwe transactie
            </Button>
            <Button onClick={onAddCategory} variant="outline" className="quick-action-btn">
              + Nieuwe categorie
            </Button>
          </div>
        </Card>
      </div>

      {/* Category Overview */}
      {categorySpending.length > 0 && (
        <Card className="monthly-overview__categories">
          <h3>Uitgaven per categorie</h3>
          <div className="category-spending">
            {categorySpending
              .sort((a, b) => b.spent - a.spent)
              .map(category => (
                <div key={category.id} className="category-spending-item">
                  <div className="category-spending-item__header">
                    <span className="category-spending-item__name">{category.name}</span>
                    <span className="category-spending-item__amount">
                      {formatCurrency(category.spent)}
                    </span>
                  </div>
                  {category.budget && (
                    <div className="category-spending-item__progress">
                      <div 
                        className={`category-spending-item__progress-bar ${
                          category.percentage >= 100 ? 'over-budget' : 
                          category.percentage >= 80 ? 'near-budget' : 'within-budget'
                        }`}
                        style={{ width: `${Math.min(100, category.percentage)}%` }}
                      />
                      <span className="category-spending-item__percentage">
                        {category.percentage.toFixed(0)}%
                      </span>
                    </div>
                  )}
                </div>
              ))}
          </div>
        </Card>
      )}

      {/* Recent Transactions */}
      {recentTransactions.length > 0 && (
        <Card className="monthly-overview__recent">
          <h3>Recente transacties</h3>
          <div className="recent-transactions">
            {recentTransactions.map(transaction => (
              <div key={transaction.id} className="recent-transaction">
                <div className="recent-transaction__info">
                  <span className="recent-transaction__description">
                    {transaction.description}
                  </span>
                  <span className="recent-transaction__meta">
                    {format(transaction.date, 'd MMM', { locale: nl })}
                    {transaction.categoryId && (
                      <> • {getCategoryName(transaction.categoryId)}</>
                    )}
                  </span>
                </div>
                <span className={`recent-transaction__amount ${transaction.type}`}>
                  {transaction.type === 'income' ? '+' : '-'}{formatCurrency(transaction.amount)}
                </span>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Empty State */}
      {monthlyTransactions.length === 0 && (
        <Card className="monthly-overview__empty">
          <div className="empty-state">
            <h3>Geen transacties deze maand</h3>
            <p>Voeg je eerste transactie toe om te beginnen met budgetteren!</p>
            <Button onClick={onAddTransaction}>
              Mijn eerste transactie toevoegen
            </Button>
          </div>
        </Card>
      )}
    </div>
  );
};

export default MonthlyOverview;
