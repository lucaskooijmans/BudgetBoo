import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import HouseholdBookService from '../../services/HouseholdBookService';
import Button from '../ui/Button/Button';
import Card from '../ui/Card/Card';
import Modal from '../ui/Modal/Modal';
import HouseholdBookForm from './HouseholdBookForm';
import './HouseholdBookList.css';

const HouseholdBookList = () => {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingBook, setEditingBook] = useState(null);
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!user) {
      console.log('No user found, not subscribing to books');
      return;
    }

    console.log('User found, subscribing to books for user:', user.uid);
    setLoading(true);

    const unsubscribe = HouseholdBookService.subscribeToActiveBooks(
      user.uid,
      (booksData) => {
        console.log('Received books data:', booksData);
        setBooks(booksData);
        setLoading(false);
      }
    );

    return () => {
      console.log('Unsubscribing from books');
      unsubscribe();
    };
  }, [user]);

  const handleCreateBook = () => {
    setEditingBook(null);
    setShowModal(true);
  };

  const handleEditBook = (book) => {
    setEditingBook(book);
    setShowModal(true);
  };

  const handleOpenBook = (bookId) => {
    navigate(`/books/${bookId}`);
  };

  const handleArchiveBook = async (bookId) => {
    if (window.confirm('Weet je zeker dat je dit huishoudboekje wilt archiveren?')) {
      try {
        await HouseholdBookService.archiveBook(bookId);
      } catch (error) {
        console.error('Error archiving book:', error);
        alert('Er ging iets mis bij het archiveren');
      }
    }
  };

  const handleModalClose = () => {
    setShowModal(false);
    setEditingBook(null);
  };

  if (loading) {
    return (
      <div className="household-books__loading">
        <p>Laden...</p>
      </div>
    );
  }

  return (
    <div className="household-books">
      <div className="household-books__header">
        <h1>Mijn huishoudboekjes</h1>
        <Button onClick={handleCreateBook}>
          Nieuw huishoudboekje
        </Button>
      </div>

      {books.length === 0 ? (
        <Card className="household-books__empty">
          <div className="household-books__empty-content">
            <h3>Nog geen huishoudboekjes</h3>
            <p>Maak je eerste huishoudboekje aan om te beginnen met budgetteren!</p>
            <Button onClick={handleCreateBook}>
              Mijn eerste huishoudboekje maken
            </Button>
          </div>
        </Card>
      ) : (
        <div className="household-books__grid">
          {books.map((book) => (
            <Card key={book.id} className="household-book-card">
              <div className="household-book-card__content">
                <h3 className="household-book-card__title">{book.name}</h3>
                {book.description && (
                  <p className="household-book-card__description">
                    {book.description}
                  </p>
                )}
                <div className="household-book-card__meta">
                  <span className="household-book-card__date">
                    Aangemaakt: {book.createdAt?.toDate?.()?.toLocaleDateString() || 'Onbekend'}
                  </span>
                </div>
              </div>
              <div className="household-book-card__actions">
                <Button 
                  variant="primary" 
                  size="small"
                  onClick={() => handleOpenBook(book.id)}
                >
                  Openen
                </Button>
                <Button 
                  variant="outline" 
                  size="small"
                  onClick={() => handleEditBook(book)}
                >
                  Bewerken
                </Button>
                <Button 
                  variant="danger" 
                  size="small"
                  onClick={() => handleArchiveBook(book.id)}
                >
                  Archiveren
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      {showModal && (
        <Modal
          isOpen={showModal}
          onClose={handleModalClose}
          title={editingBook ? 'Huishoudboekje bewerken' : 'Nieuw huishoudboekje'}
        >
          <HouseholdBookForm
            book={editingBook}
            onClose={handleModalClose}
          />
        </Modal>
      )}
    </div>
  );
};

export default HouseholdBookList;
