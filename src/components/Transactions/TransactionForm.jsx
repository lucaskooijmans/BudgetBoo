import React, { useState } from 'react';
import TransactionService from '../../services/TransactionService';
import Input from '../ui/Input/Input';
import Button from '../ui/Button/Button';

const TransactionForm = ({ transaction, categories, householdBookId, onClose }) => {
  const [amount, setAmount] = useState(transaction?.amount || '');
  const [description, setDescription] = useState(transaction?.description || '');
  const [type, setType] = useState(transaction?.type || 'expense');
  const [categoryId, setCategoryId] = useState(transaction?.categoryId || '');
  const [date, setDate] = useState(
    transaction?.date 
      ? transaction.date.toISOString().split('T')[0]
      : new Date().toISOString().split('T')[0]
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!amount || isNaN(amount) || parseFloat(amount) <= 0) {
      setError('Voer een geldig bedrag in');
      return;
    }

    if (!description.trim()) {
      setError('Beschrijving is verplicht');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const transactionData = {
        amount: parseFloat(amount),
        description: description.trim(),
        type,
        categoryId: categoryId || null,
        date: new Date(date),
        householdBookId
      };

      if (transaction) {
        await TransactionService.updateTransaction(transaction.id, transactionData);
      } else {
        await TransactionService.createTransaction(transactionData);
      }

      onClose();
    } catch (error) {
      console.error('Error saving transaction:', error);
      setError('Er ging iets mis bij het opslaan');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      {error && (
        <div style={{ 
          color: '#dc3545', 
          marginBottom: '1rem', 
          padding: '0.75rem',
          backgroundColor: '#f8d7da',
          border: '1px solid #f5c6cb',
          borderRadius: '4px'
        }}>
          {error}
        </div>
      )}

      <div style={{ marginBottom: '1rem' }}>
        <label style={{ 
          display: 'block', 
          marginBottom: '0.5rem', 
          fontWeight: '500',
          color: '#333'
        }}>
          Type *
        </label>
        <div style={{ display: 'flex', gap: '1rem' }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <input
              type="radio"
              value="expense"
              checked={type === 'expense'}
              onChange={(e) => setType(e.target.value)}
            />
            Uitgave
          </label>
          <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <input
              type="radio"
              value="income"
              checked={type === 'income'}
              onChange={(e) => setType(e.target.value)}
            />
            Inkomst
          </label>
        </div>
      </div>

      <Input
        label="Bedrag"
        type="number"
        step="0.01"
        min="0"
        value={amount}
        onChange={(e) => setAmount(e.target.value)}
        placeholder="0.00"
        required
      />

      <Input
        label="Beschrijving"
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        placeholder="Korte omschrijving van deze transactie"
        required
      />

      <Input
        label="Datum"
        type="date"
        value={date}
        onChange={(e) => setDate(e.target.value)}
        required
      />

      <div style={{ marginBottom: '1rem' }}>
        <label style={{ 
          display: 'block', 
          marginBottom: '0.5rem', 
          fontWeight: '500',
          color: '#333'
        }}>
          Categorie (optioneel)
        </label>
        <select
          value={categoryId}
          onChange={(e) => setCategoryId(e.target.value)}
          style={{
            width: '100%',
            padding: '0.75rem',
            border: '2px solid #e9ecef',
            borderRadius: '4px',
            fontSize: '1rem',
            minHeight: '44px'
          }}
        >
          <option value="">Geen categorie</option>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </select>
      </div>

      <div style={{ 
        display: 'flex', 
        gap: '0.5rem', 
        justifyContent: 'flex-end',
        marginTop: '2rem'
      }}>
        <Button
          type="button"
          variant="outline"
          onClick={onClose}
          disabled={loading}
        >
          Annuleren
        </Button>
        <Button
          type="submit"
          disabled={loading}
        >
          {loading ? 'Bezig...' : (transaction ? 'Bijwerken' : 'Toevoegen')}
        </Button>
      </div>
    </form>
  );
};

export default TransactionForm;
