import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import TransactionService from '../../services/TransactionService';
import CategoryService from '../../services/CategoryService';
import Button from '../ui/Button/Button';
import Card from '../ui/Card/Card';
import Modal from '../ui/Modal/Modal';
import TransactionForm from '../Transactions/TransactionForm';
import TransactionList from '../Transactions/TransactionList';
import CategoryList from '../Categories/CategoryList';
import CategoryForm from '../Categories/CategoryForm';
import MonthlyOverview from '../Dashboard/MonthlyOverview';
import Charts from '../Charts/Charts';
import './BookDetail.css';

const BookDetail = () => {
  const { bookId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  
  const [transactions, setTransactions] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');
  const [showTransactionModal, setShowTransactionModal] = useState(false);
  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState(null);
  const [editingCategory, setEditingCategory] = useState(null);

  useEffect(() => {
    if (!user || !bookId) return;

    // Subscribe to transactions
    const unsubscribeTransactions = TransactionService.subscribeToTransactions(
      bookId,
      (transactionsData) => {
        setTransactions(transactionsData);
        setLoading(false);
      }
    );

    // Subscribe to categories
    const unsubscribeCategories = CategoryService.subscribeToCategories(
      bookId,
      (categoriesData) => {
        setCategories(categoriesData);
      }
    );

    return () => {
      unsubscribeTransactions();
      unsubscribeCategories();
    };
  }, [user, bookId]);

  const handleAddTransaction = () => {
    setEditingTransaction(null);
    setShowTransactionModal(true);
  };

  const handleEditTransaction = (transaction) => {
    setEditingTransaction(transaction);
    setShowTransactionModal(true);
  };

  const handleAddCategory = () => {
    setEditingCategory(null);
    setShowCategoryModal(true);
  };

  const handleEditCategory = (category) => {
    setEditingCategory(category);
    setShowCategoryModal(true);
  };

  const tabs = [
    { id: 'overview', label: 'Overzicht', icon: '📊' },
    { id: 'transactions', label: 'Transacties', icon: '💸' },
    { id: 'categories', label: 'Categorieën', icon: '🏷️' },
    { id: 'charts', label: 'Grafieken', icon: '📈' }
  ];

  if (loading) {
    return (
      <div className="book-detail__loading">
        <p>Laden...</p>
      </div>
    );
  }

  return (
    <div className="book-detail">
      <div className="book-detail__header">
        <Button 
          variant="outline" 
          size="small"
          onClick={() => navigate('/')}
        >
          ← Terug naar overzicht
        </Button>
        <h1>Huishoudboekje</h1>
      </div>

      <div className="book-detail__tabs">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            className={`book-detail__tab ${activeTab === tab.id ? 'book-detail__tab--active' : ''}`}
            onClick={() => setActiveTab(tab.id)}
          >
            <span className="book-detail__tab-icon">{tab.icon}</span>
            {tab.label}
          </button>
        ))}
      </div>

      <div className="book-detail__content">
        {activeTab === 'overview' && (
          <div className="book-detail__overview">
            <MonthlyOverview 
              transactions={transactions} 
              categories={categories}
              onAddTransaction={handleAddTransaction}
              onAddCategory={handleAddCategory}
            />
          </div>
        )}

        {activeTab === 'transactions' && (
          <div className="book-detail__transactions">
            <div className="book-detail__section-header">
              <h2>Transacties</h2>
              <Button onClick={handleAddTransaction}>
                Nieuwe transactie
              </Button>
            </div>
            <TransactionList 
              transactions={transactions}
              categories={categories}
              onEdit={handleEditTransaction}
            />
          </div>
        )}

        {activeTab === 'categories' && (
          <div className="book-detail__categories">
            <div className="book-detail__section-header">
              <h2>Categorieën</h2>
              <Button onClick={handleAddCategory}>
                Nieuwe categorie
              </Button>
            </div>
            <CategoryList 
              categories={categories}
              transactions={transactions}
              onEdit={handleEditCategory}
            />
          </div>
        )}

        {activeTab === 'charts' && (
          <div className="book-detail__charts">
            <div className="book-detail__section-header">
              <h2>Grafieken & Statistieken</h2>
            </div>
            <Charts 
              transactions={transactions}
              categories={categories}
            />
          </div>
        )}
      </div>

      {/* Transaction Modal */}
      {showTransactionModal && (
        <Modal
          isOpen={showTransactionModal}
          onClose={() => {
            setShowTransactionModal(false);
            setEditingTransaction(null);
          }}
          title={editingTransaction ? 'Transactie bewerken' : 'Nieuwe transactie'}
        >
          <TransactionForm
            transaction={editingTransaction}
            categories={categories}
            householdBookId={bookId}
            onClose={() => {
              setShowTransactionModal(false);
              setEditingTransaction(null);
            }}
          />
        </Modal>
      )}

      {/* Category Modal */}
      {showCategoryModal && (
        <Modal
          isOpen={showCategoryModal}
          onClose={() => {
            setShowCategoryModal(false);
            setEditingCategory(null);
          }}
          title={editingCategory ? 'Categorie bewerken' : 'Nieuwe categorie'}
        >
          <CategoryForm
            category={editingCategory}
            householdBookId={bookId}
            onClose={() => {
              setShowCategoryModal(false);
              setEditingCategory(null);
            }}
          />
        </Modal>
      )}
    </div>
  );
};

export default BookDetail;
