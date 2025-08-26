import React from 'react';
import CategoryService from '../../services/CategoryService';
import Button from '../ui/Button/Button';
import Card from '../ui/Card/Card';
import './CategoryList.css';

const CategoryList = ({ categories, transactions, onEdit }) => {
  const handleDeleteCategory = async (categoryId) => {
    const linkedTransactions = transactions.filter(t => t.categoryId === categoryId);
    
    if (linkedTransactions.length > 0) {
      const confirmMessage = `Deze categorie heeft ${linkedTransactions.length} gekoppelde transactie(s). Als je de categorie verwijdert, worden deze transacties ontkoppeld. Weet je het zeker?`;
      if (!window.confirm(confirmMessage)) {
        return;
      }
    } else {
      if (!window.confirm('Weet je zeker dat je deze categorie wilt verwijderen?')) {
        return;
      }
    }

    try {
      await CategoryService.deleteCategory(categoryId);
    } catch (error) {
      console.error('Error deleting category:', error);
      alert('Er ging iets mis bij het verwijderen');
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('nl-NL', {
      style: 'currency',
      currency: 'EUR'
    }).format(amount);
  };

  const getCategoryStats = (categoryId) => {
    const categoryTransactions = transactions.filter(t => t.categoryId === categoryId);
    const totalSpent = categoryTransactions
      .filter(t => t.type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0);
    
    return {
      transactionCount: categoryTransactions.length,
      totalSpent
    };
  };

  const getBudgetStatus = (category, stats) => {
    if (!category.budget) return null;
    
    const percentage = (stats.totalSpent / category.budget) * 100;
    
    if (percentage >= 100) return 'over-budget';
    if (percentage >= 80) return 'near-budget';
    return 'within-budget';
  };

  const isExpired = (category) => {
    if (!category.endDate) return false;
    const endDate = category.endDate instanceof Date ? category.endDate : new Date(category.endDate);
    return endDate < new Date();
  };

  if (categories.length === 0) {
    return (
      <Card className="category-list__empty">
        <div className="category-list__empty-content">
          <h3>Nog geen categorieën</h3>
          <p>Maak categorieën aan om je uitgaven beter te organiseren.</p>
        </div>
      </Card>
    );
  }

  return (
    <div className="category-list">
      <div className="category-list__grid">
        {categories.map((category) => {
          const stats = getCategoryStats(category.id);
          const budgetStatus = getBudgetStatus(category, stats);
          const expired = isExpired(category);

          return (
            <Card 
              key={category.id} 
              className={`category-item ${budgetStatus ? `category-item--${budgetStatus}` : ''} ${expired ? 'category-item--expired' : ''}`}
            >
              <div className="category-item__content">
                <div className="category-item__header">
                  <h3 className="category-item__name">{category.name}</h3>
                  {expired && (
                    <span className="category-item__expired-badge">Verlopen</span>
                  )}
                </div>

                {category.budget && (
                  <div className="category-item__budget">
                    <div className="category-item__budget-info">
                      <span className="category-item__spent">
                        {formatCurrency(stats.totalSpent)}
                      </span>
                      <span className="category-item__budget-total">
                        van {formatCurrency(category.budget)}
                      </span>
                    </div>
                    <div className="category-item__progress">
                      <div 
                        className={`category-item__progress-bar category-item__progress-bar--${budgetStatus || 'within-budget'}`}
                        style={{ 
                          width: `${Math.min(100, (stats.totalSpent / category.budget) * 100)}%` 
                        }}
                      />
                    </div>
                    <div className="category-item__remaining">
                      {stats.totalSpent >= category.budget ? (
                        <span className="category-item__over-budget">
                          {formatCurrency(stats.totalSpent - category.budget)} over budget
                        </span>
                      ) : (
                        <span className="category-item__remaining-amount">
                          {formatCurrency(category.budget - stats.totalSpent)} resterend
                        </span>
                      )}
                    </div>
                  </div>
                )}

                <div className="category-item__stats">
                  <span className="category-item__transaction-count">
                    {stats.transactionCount} transactie{stats.transactionCount !== 1 ? 's' : ''}
                  </span>
                  {category.endDate && (
                    <span className="category-item__end-date">
                      Tot: {(category.endDate instanceof Date ? category.endDate : new Date(category.endDate)).toLocaleDateString()}
                    </span>
                  )}
                </div>

                <div className="category-item__actions">
                  <Button 
                    variant="outline" 
                    size="small"
                    onClick={() => onEdit(category)}
                  >
                    Bewerken
                  </Button>
                  <Button 
                    variant="danger" 
                    size="small"
                    onClick={() => handleDeleteCategory(category.id)}
                  >
                    Verwijderen
                  </Button>
                </div>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
};

export default CategoryList;
