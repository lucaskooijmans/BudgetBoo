import React, { useState } from 'react';
import TransactionService from '../../services/TransactionService';
import Button from '../ui/Button/Button';
import Card from '../ui/Card/Card';
import { format } from 'date-fns';
import { nl } from 'date-fns/locale';
import './TransactionList.css';

const TransactionList = ({ transactions, categories, onEdit }) => {
  const [currentMonth, setCurrentMonth] = useState(new Date());

  const handleDeleteTransaction = async (transactionId) => {
    if (window.confirm('Weet je zeker dat je deze transactie wilt verwijderen?')) {
      try {
        await TransactionService.deleteTransaction(transactionId);
      } catch (error) {
        console.error('Error deleting transaction:', error);
        alert('Er ging iets mis bij het verwijderen');
      }
    }
  };

  const getCategoryName = (categoryId) => {
    const category = categories.find(c => c.id === categoryId);
    return category ? category.name : 'Geen categorie';
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('nl-NL', {
      style: 'currency',
      currency: 'EUR'
    }).format(amount);
  };

  const groupedTransactions = transactions.reduce((groups, transaction) => {
    const monthKey = format(transaction.date, 'yyyy-MM');
    if (!groups[monthKey]) {
      groups[monthKey] = [];
    }
    groups[monthKey].push(transaction);
    return groups;
  }, {});

  const sortedMonths = Object.keys(groupedTransactions).sort().reverse();

  if (transactions.length === 0) {
    return (
      <Card className="transaction-list__empty">
        <div className="transaction-list__empty-content">
          <h3>Nog geen transacties</h3>
          <p>Voeg je eerste uitgave of inkomst toe om te beginnen.</p>
        </div>
      </Card>
    );
  }

  return (
    <div className="transaction-list">
      {sortedMonths.map((monthKey) => {
        const monthTransactions = groupedTransactions[monthKey];
        const monthDate = new Date(monthKey + '-01');
        const monthTotal = monthTransactions.reduce((sum, t) => {
          return sum + (t.type === 'income' ? t.amount : -t.amount);
        }, 0);

        return (
          <div key={monthKey} className="transaction-list__month">
            <div className="transaction-list__month-header">
              <h3>
                {format(monthDate, 'MMMM yyyy', { locale: nl })}
              </h3>
              <span className={`transaction-list__month-total ${monthTotal >= 0 ? 'positive' : 'negative'}`}>
                {formatCurrency(monthTotal)}
              </span>
            </div>

            <div className="transaction-list__items">
              {monthTransactions
                .sort((a, b) => new Date(b.date) - new Date(a.date))
                .map((transaction) => (
                <Card key={transaction.id} className="transaction-item">
                  <div className="transaction-item__content">
                    <div className="transaction-item__main">
                      <div className="transaction-item__info">
                        <h4 className="transaction-item__description">
                          {transaction.description}
                        </h4>
                        <div className="transaction-item__meta">
                          <span className="transaction-item__date">
                            {format(transaction.date, 'd MMMM yyyy', { locale: nl })}
                          </span>
                          {transaction.categoryId && (
                            <span className="transaction-item__category">
                              {getCategoryName(transaction.categoryId)}
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="transaction-item__amount-section">
                        <span className={`transaction-item__amount ${transaction.type === 'income' ? 'income' : 'expense'}`}>
                          {transaction.type === 'income' ? '+' : '-'}{formatCurrency(transaction.amount)}
                        </span>
                        <span className={`transaction-item__type ${transaction.type}`}>
                          {transaction.type === 'income' ? 'Inkomst' : 'Uitgave'}
                        </span>
                      </div>
                    </div>
                    <div className="transaction-item__actions">
                      <Button 
                        variant="outline" 
                        size="small"
                        onClick={() => onEdit(transaction)}
                      >
                        Bewerken
                      </Button>
                      <Button 
                        variant="danger" 
                        size="small"
                        onClick={() => handleDeleteTransaction(transaction.id)}
                      >
                        Verwijderen
                      </Button>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default TransactionList;
