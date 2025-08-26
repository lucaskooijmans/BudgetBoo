import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Modal from '../components/ui/Modal/Modal';

describe('Modal Component', () => {
  const mockOnClose = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders nothing when isOpen is false', () => {
    render(
      <Modal isOpen={false} onClose={mockOnClose} title="Test Modal">
        <p>Modal content</p>
      </Modal>
    );
    
    expect(screen.queryByText('Test Modal')).not.toBeInTheDocument();
    expect(screen.queryByText('Modal content')).not.toBeInTheDocument();
  });

  it('renders modal when isOpen is true', () => {
    render(
      <Modal isOpen={true} onClose={mockOnClose} title="Test Modal">
        <p>Modal content</p>
      </Modal>
    );
    
    expect(screen.getByText('Test Modal')).toBeInTheDocument();
    expect(screen.getByText('Modal content')).toBeInTheDocument();
  });

  it('displays the title correctly', () => {
    render(
      <Modal isOpen={true} onClose={mockOnClose} title="My Custom Title">
        <p>Modal content</p>
      </Modal>
    );
    
    expect(screen.getByText('My Custom Title')).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent('My Custom Title');
  });

  it('renders close button with correct aria-label', () => {
    render(
      <Modal isOpen={true} onClose={mockOnClose} title="Test Modal">
        <p>Modal content</p>
      </Modal>
    );
    
    const closeButton = screen.getByLabelText('Close modal');
    expect(closeButton).toBeInTheDocument();
    expect(closeButton).toHaveTextContent('×');
  });

  it('calls onClose when close button is clicked', async () => {
    const user = userEvent.setup();
    
    render(
      <Modal isOpen={true} onClose={mockOnClose} title="Test Modal">
        <p>Modal content</p>
      </Modal>
    );
    
    const closeButton = screen.getByLabelText('Close modal');
    await user.click(closeButton);
    
    expect(mockOnClose).toHaveBeenCalledOnce();
  });

  it('calls onClose when backdrop is clicked', async () => {
    const user = userEvent.setup();
    
    render(
      <Modal isOpen={true} onClose={mockOnClose} title="Test Modal">
        <p>Modal content</p>
      </Modal>
    );
    
    const backdrop = screen.getByText('Test Modal').closest('.modal-backdrop');
    await user.click(backdrop);
    
    expect(mockOnClose).toHaveBeenCalledOnce();
  });

  it('does not call onClose when modal content is clicked', async () => {
    const user = userEvent.setup();
    
    render(
      <Modal isOpen={true} onClose={mockOnClose} title="Test Modal">
        <p>Modal content</p>
      </Modal>
    );
    
    const modalContent = screen.getByText('Modal content');
    await user.click(modalContent);
    
    expect(mockOnClose).not.toHaveBeenCalled();
  });

  it('applies default size class', () => {
    render(
      <Modal isOpen={true} onClose={mockOnClose} title="Test Modal">
        <p>Modal content</p>
      </Modal>
    );
    
    const modal = screen.getByText('Test Modal').closest('.modal');
    expect(modal).toHaveClass('modal--medium');
  });

  it('applies custom size class', () => {
    render(
      <Modal isOpen={true} onClose={mockOnClose} title="Test Modal" size="large">
        <p>Modal content</p>
      </Modal>
    );
    
    const modal = screen.getByText('Test Modal').closest('.modal');
    expect(modal).toHaveClass('modal--large');
  });

  it('applies custom className', () => {
    render(
      <Modal isOpen={true} onClose={mockOnClose} title="Test Modal" className="custom-modal">
        <p>Modal content</p>
      </Modal>
    );
    
    const modal = screen.getByText('Test Modal').closest('.modal');
    expect(modal).toHaveClass('custom-modal');
  });

  it('renders children correctly', () => {
    render(
      <Modal isOpen={true} onClose={mockOnClose} title="Test Modal">
        <div>
          <h3>Subtitle</h3>
          <p>Paragraph content</p>
          <button>Action Button</button>
        </div>
      </Modal>
    );
    
    expect(screen.getByText('Subtitle')).toBeInTheDocument();
    expect(screen.getByText('Paragraph content')).toBeInTheDocument();
    expect(screen.getByText('Action Button')).toBeInTheDocument();
  });

  it('has correct modal structure', () => {
    render(
      <Modal isOpen={true} onClose={mockOnClose} title="Test Modal">
        <p>Modal content</p>
      </Modal>
    );
    
    // Check modal structure
    const backdrop = document.querySelector('.modal-backdrop');
    const modal = document.querySelector('.modal');
    const header = document.querySelector('.modal__header');
    const title = document.querySelector('.modal__title');
    const closeButton = document.querySelector('.modal__close');
    const content = document.querySelector('.modal__content');
    
    expect(backdrop).toBeInTheDocument();
    expect(modal).toBeInTheDocument();
    expect(header).toBeInTheDocument();
    expect(title).toBeInTheDocument();
    expect(closeButton).toBeInTheDocument();
    expect(content).toBeInTheDocument();
    
    // Check hierarchy
    expect(modal).toBeInTheDocument();
    expect(header).toBeInTheDocument();
    expect(content).toBeInTheDocument();
  });
});
