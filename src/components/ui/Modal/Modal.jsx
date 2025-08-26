import React from 'react';
import './Modal.css';

const Modal = ({ 
  children, 
  isOpen, 
  onClose, 
  title,
  size = 'medium',
  className = '' 
}) => {
  if (!isOpen) return null;

  const handleBackdropClick = (e) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  return (
    <div className="modal-backdrop" onClick={handleBackdropClick}>
      <div className={`modal modal--${size} ${className}`}>
        <div className="modal__header">
          <h2 className="modal__title">{title}</h2>
          <button 
            className="modal__close"
            onClick={onClose}
            aria-label="Close modal"
          >
            ×
          </button>
        </div>
        <div className="modal__content">
          {children}
        </div>
      </div>
    </div>
  );
};

export default Modal;
