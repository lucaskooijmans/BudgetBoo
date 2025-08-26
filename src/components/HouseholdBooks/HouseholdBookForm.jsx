import React, { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import HouseholdBookService from '../../services/HouseholdBookService';
import Input from '../ui/Input/Input';
import Button from '../ui/Button/Button';

const HouseholdBookForm = ({ book, onClose }) => {
  const [name, setName] = useState(book?.name || '');
  const [description, setDescription] = useState(book?.description || '');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { user } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!name.trim()) {
      setError('Naam is verplicht');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const bookData = {
        name: name.trim(),
        description: description.trim(),
        ownerId: user.uid
      };

      if (book) {
        await HouseholdBookService.updateBook(book.id, bookData);
      } else {
        await HouseholdBookService.createBook(bookData);
      }

      onClose();
    } catch (error) {
      console.error('Error saving household book:', error);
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
        placeholder="Bijvoorbeeld: Huishouden 2025"
        required
        autoFocus
      />

      <Input
        label="Beschrijving (optioneel)"
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        placeholder="Korte beschrijving van dit huishoudboekje"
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
          {loading ? 'Bezig...' : (book ? 'Bijwerken' : 'Aanmaken')}
        </Button>
      </div>
    </form>
  );
};

export default HouseholdBookForm;
