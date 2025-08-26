import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import HouseholdBookService from '../../services/HouseholdBookService';
import Button from '../ui/Button/Button';
import Card from '../ui/Card/Card';
import './ArchivedBooks.css';

const ArchivedBooks = () => {
  const [archivedBooks, setArchivedBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    if (!user) return;

    const unsubscribe = HouseholdBookService.subscribeToArchivedBooks(
      user.uid,
      (booksData) => {
        setArchivedBooks(booksData);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [user]);

  const handleUnarchiveBook = async (bookId) => {
    if (window.confirm('Weet je zeker dat je dit huishoudboekje wilt herstellen?')) {
      try {
        await HouseholdBookService.unarchiveBook(bookId);
      } catch (error) {
        console.error('Error unarchiving book:', error);
        alert('Er ging iets mis bij het herstellen');
      }
    }
  };

  if (loading) {
    return (
      <div className="archived-books__loading">
        <p>Laden...</p>
      </div>
    );
  }

  return (
    <div className="archived-books">
      <div className="archived-books__header">
        <h1>Gearchiveerde huishoudboekjes</h1>
      </div>

      {archivedBooks.length === 0 ? (
        <Card className="archived-books__empty">
          <div className="archived-books__empty-content">
            <h3>Geen gearchiveerde huishoudboekjes</h3>
            <p>Je hebt nog geen huishoudboekjes gearchiveerd.</p>
          </div>
        </Card>
      ) : (
        <div className="archived-books__grid">
          {archivedBooks.map((book) => (
            <Card key={book.id} className="archived-book-card">
              <div className="archived-book-card__content">
                <h3 className="archived-book-card__title">{book.name}</h3>
                {book.description && (
                  <p className="archived-book-card__description">
                    {book.description}
                  </p>
                )}
                <div className="archived-book-card__meta">
                  <span className="archived-book-card__date">
                    Gearchiveerd: {book.archivedAt?.toDate?.()?.toLocaleDateString() || 'Onbekend'}
                  </span>
                </div>
              </div>
              <div className="archived-book-card__actions">
                <Button 
                  variant="success" 
                  size="small"
                  onClick={() => handleUnarchiveBook(book.id)}
                >
                  Herstellen
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default ArchivedBooks;
