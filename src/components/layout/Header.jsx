import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import Button from '../ui/Button/Button';
import './Header.css';

const Header = () => {
  const { user, signOut } = useAuth();
  const location = useLocation();

  const handleSignOut = async () => {
    try {
      await signOut();
    } catch (error) {
      console.error('Error signing out:', error);
    }
  };

  const isActive = (path) => location.pathname === path;

  return (
    <header className="header">
      <div className="header__container">
        <Link to="/" className="header__logo">
          💰 BudgetBook
        </Link>
        
        {user && (
          <nav className="header__nav">
            <Link 
              to="/" 
              className={`header__nav-link ${isActive('/') ? 'header__nav-link--active' : ''}`}
            >
              Overzicht
            </Link>
            <Link 
              to="/archived" 
              className={`header__nav-link ${isActive('/archived') ? 'header__nav-link--active' : ''}`}
            >
              Archief
            </Link>
          </nav>
        )}

        <div className="header__actions">
          {user ? (
            <div className="header__user">
              <span className="header__user-email">{user.email}</span>
              <Button 
                variant="outline" 
                size="small" 
                onClick={handleSignOut}
              >
                Uitloggen
              </Button>
            </div>
          ) : (
            <div className="header__auth">
              <Link to="/login">
                <Button variant="outline" size="small">
                  Inloggen
                </Button>
              </Link>
              <Link to="/register">
                <Button variant="primary" size="small">
                  Registreren
                </Button>
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;
