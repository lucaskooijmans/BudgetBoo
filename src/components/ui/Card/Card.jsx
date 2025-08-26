import React from 'react';
import './Card.css';

const Card = ({ 
  children, 
  className = '',
  variant = 'default',
  padding = 'medium',
  ...props 
}) => {
  const classes = `card card--${variant} card--${padding} ${className}`.trim();

  return (
    <div className={classes} {...props}>
      {children}
    </div>
  );
};

export default Card;
