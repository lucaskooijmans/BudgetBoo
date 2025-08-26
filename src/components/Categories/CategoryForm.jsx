import React, { useState } from 'react';
import CategoryService from '../../services/CategoryService';
import Input from '../ui/Input/Input';
import Button from '../ui/Button/Button';

const CategoryForm = ({ category, householdBookId, onClose }) => {
  const [name, setName] = useState(category?.name || '');
  const [budget, setBudget] = useState(category?.budget || '');
  const [endDate, setEndDate] = useState(
    category?.endDate 
      ? (category.endDate instanceof Date 
          ? category.endDate.toISOString().split('T')[0]
          : new Date(category.endDate).toISOString().split('T')[0])
      : ''
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!name.trim()) {
      setError('Naam is verplicht');
      return;
    }

    if (budget && (isNaN(budget) || parseFloat(budget) <= 0)) {
      setError('Voer een geldig budget in');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const categoryData = {
        name: name.trim(),
        budget: budget ? parseFloat(budget) : null,
        endDate: endDate ? new Date(endDate) : null,
        householdBookId
      };

      if (category) {
        await CategoryService.updateCategory(category.id, categoryData);
      } else {
        await CategoryService.createCategory(categoryData);
      }

      onClose();
    } catch (error) {
      console.error('Error saving category:', error);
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

      <Input
        label="Naam"
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="Bijvoorbeeld: Boodschappen, vervoer, uitgaan..."
        required
        autoFocus
      />

      <Input
        label="Budget (optioneel)"
        type="number"
        step="0.01"
        min="0"
        value={budget}
        onChange={(e) => setBudget(e.target.value)}
        placeholder="Maximaal budget voor deze categorie"
      />

      <Input
        label="Einddatum (optioneel)"
        type="date"
        value={endDate}
        onChange={(e) => setEndDate(e.target.value)}
        placeholder="Wanneer loopt deze categorie af?"
      />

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
          {loading ? 'Bezig...' : (category ? 'Bijwerken' : 'Aanmaken')}
        </Button>
      </div>
    </form>
  );
};

export default CategoryForm;
