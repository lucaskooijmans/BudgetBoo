import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import Card from '../components/ui/Card/Card';

describe('Card Component', () => {
  it('renders children correctly', () => {
    render(
      <Card>
        <p>Test content</p>
      </Card>
    );
    
    expect(screen.getByText('Test content')).toBeInTheDocument();
  });

  it('applies default classes', () => {
    render(
      <Card data-testid="card">
        <p>Test content</p>
      </Card>
    );
    
    const card = screen.getByTestId('card');
    expect(card).toHaveClass('card');
    expect(card).toHaveClass('card--default');
    expect(card).toHaveClass('card--medium');
  });

  it('applies custom variant class', () => {
    render(
      <Card variant="primary" data-testid="card">
        <p>Test content</p>
      </Card>
    );
    
    const card = screen.getByTestId('card');
    expect(card).toHaveClass('card--primary');
  });

  it('applies custom padding class', () => {
    render(
      <Card padding="large" data-testid="card">
        <p>Test content</p>
      </Card>
    );
    
    const card = screen.getByTestId('card');
    expect(card).toHaveClass('card--large');
  });

  it('applies custom className', () => {
    render(
      <Card className="custom-class" data-testid="card">
        <p>Test content</p>
      </Card>
    );
    
    const card = screen.getByTestId('card');
    expect(card).toHaveClass('custom-class');
  });

  it('passes through additional props', () => {
    render(
      <Card data-testid="card" id="test-id" aria-label="Test card">
        <p>Test content</p>
      </Card>
    );
    
    const card = screen.getByTestId('card');
    expect(card).toHaveAttribute('id', 'test-id');
    expect(card).toHaveAttribute('aria-label', 'Test card');
  });

  it('combines multiple classes correctly', () => {
    render(
      <Card 
        variant="secondary" 
        padding="small" 
        className="extra-class another-class"
        data-testid="card"
      >
        <p>Test content</p>
      </Card>
    );
    
    const card = screen.getByTestId('card');
    expect(card).toHaveClass('card');
    expect(card).toHaveClass('card--secondary');
    expect(card).toHaveClass('card--small');
    expect(card).toHaveClass('extra-class');
    expect(card).toHaveClass('another-class');
  });
});
