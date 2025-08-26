import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import TransactionForm from '../components/Transactions/TransactionForm';

// Mock TransactionService
vi.mock('../services/TransactionService', () => ({
  default: {
    createTransaction: vi.fn(),
    updateTransaction: vi.fn(),
  }
}));

describe('TransactionForm', () => {
  const mockOnClose = vi.fn();
  const householdBookId = 'book-123';
  const mockCategories = [
    { id: 'cat-1', name: 'Groceries' },
    { id: 'cat-2', name: 'Entertainment' },
    { id: 'cat-3', name: 'Transportation' }
  ];

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders form for creating new transaction', () => {
    render(
      <TransactionForm 
        categories={mockCategories}
        householdBookId={householdBookId} 
        onClose={mockOnClose} 
      />
    );
    
    expect(screen.getByText(/uitgave/i)).toBeInTheDocument();
    expect(screen.getByText(/inkomst/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/bedrag/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/beschrijving/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/datum/i)).toBeInTheDocument();
    expect(screen.getByText(/categorie.*optioneel/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /toevoegen/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /annuleren/i })).toBeInTheDocument();
  });

  it('renders form for editing existing transaction', () => {
    const existingTransaction = {
      id: 'trans-123',
      amount: 25.50,
      description: 'Coffee shop',
      type: 'expense',
      categoryId: 'cat-1',
      date: new Date('2024-01-15')
    };

    render(
      <TransactionForm 
        transaction={existingTransaction}
        categories={mockCategories}
        householdBookId={householdBookId} 
        onClose={mockOnClose} 
      />
    );
    
    expect(screen.getByDisplayValue('25.5')).toBeInTheDocument();
    expect(screen.getByDisplayValue('Coffee shop')).toBeInTheDocument();
    expect(screen.getByDisplayValue('2024-01-15')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /bijwerken/i })).toBeInTheDocument();
  });

  it('successfully creates new expense transaction', async () => {
    const user = userEvent.setup();
    const { default: TransactionService } = await import('../services/TransactionService');
    TransactionService.createTransaction.mockResolvedValue({ id: 'new-trans-123' });

    render(
      <TransactionForm 
        categories={mockCategories}
        householdBookId={householdBookId} 
        onClose={mockOnClose} 
      />
    );

    // Fill in form
    await user.type(screen.getByLabelText(/bedrag/i), '50.75');
    await user.type(screen.getByLabelText(/beschrijving/i), 'Grocery shopping');
    await user.selectOptions(screen.getByRole('combobox'), 'cat-1');

    // Submit form
    await user.click(screen.getByRole('button', { name: /toevoegen/i }));

    await waitFor(() => {
      expect(TransactionService.createTransaction).toHaveBeenCalledWith(
        expect.objectContaining({
          amount: 50.75,
          description: 'Grocery shopping',
          type: 'expense',
          categoryId: 'cat-1',
          householdBookId: householdBookId
        })
      );
      expect(mockOnClose).toHaveBeenCalled();
    });
  });

  it('successfully creates new income transaction', async () => {
    const user = userEvent.setup();
    const { default: TransactionService } = await import('../services/TransactionService');
    TransactionService.createTransaction.mockResolvedValue({ id: 'new-trans-123' });

    render(
      <TransactionForm 
        categories={mockCategories}
        householdBookId={householdBookId} 
        onClose={mockOnClose} 
      />
    );

    // Fill in form
    await user.click(screen.getByLabelText(/inkomst/i));
    await user.type(screen.getByLabelText(/bedrag/i), '2500');
    await user.type(screen.getByLabelText(/beschrijving/i), 'Salary');

    // Submit form
    await user.click(screen.getByRole('button', { name: /toevoegen/i }));

    await waitFor(() => {
      expect(TransactionService.createTransaction).toHaveBeenCalledWith(
        expect.objectContaining({
          amount: 2500,
          description: 'Salary',
          type: 'income',
          categoryId: null,
          householdBookId: householdBookId
        })
      );
      expect(mockOnClose).toHaveBeenCalled();
    });
  });

  it('successfully updates existing transaction', async () => {
    const user = userEvent.setup();
    const { default: TransactionService } = await import('../services/TransactionService');
    TransactionService.updateTransaction.mockResolvedValue({ id: 'trans-123' });

    const existingTransaction = {
      id: 'trans-123',
      amount: 25.50,
      description: 'Old description',
      type: 'expense',
      categoryId: 'cat-1',
      date: new Date('2024-01-15')
    };

    render(
      <TransactionForm 
        transaction={existingTransaction}
        categories={mockCategories}
        householdBookId={householdBookId} 
        onClose={mockOnClose} 
      />
    );

    // Update form
    await user.clear(screen.getByLabelText(/beschrijving/i));
    await user.type(screen.getByLabelText(/beschrijving/i), 'Updated description');

    // Submit form
    await user.click(screen.getByRole('button', { name: /bijwerken/i }));

    await waitFor(() => {
      expect(TransactionService.updateTransaction).toHaveBeenCalledWith('trans-123', {
        amount: 25.5,
        description: 'Updated description',
        type: 'expense',
        categoryId: 'cat-1',
        date: new Date('2024-01-15'),
        householdBookId: householdBookId
      });
      expect(mockOnClose).toHaveBeenCalled();
    });
  });

  it('validates required amount field', async () => {
    const user = userEvent.setup();
    render(
      <TransactionForm 
        categories={mockCategories}
        householdBookId={householdBookId} 
        onClose={mockOnClose} 
      />
    );

    // Fill form without amount
    await user.type(screen.getByLabelText(/beschrijving/i), 'Test transaction');

    // Submit form
    await user.click(screen.getByRole('button', { name: /toevoegen/i }));

    await waitFor(() => {
      expect(screen.getByText(/voer een geldig bedrag in/i)).toBeInTheDocument();
    });
  });

  it('validates positive amount', async () => {
    const user = userEvent.setup();
    render(
      <TransactionForm 
        categories={mockCategories}
        householdBookId={householdBookId} 
        onClose={mockOnClose} 
      />
    );

    // Fill form with zero amount
    await user.type(screen.getByLabelText(/bedrag/i), '0');
    await user.type(screen.getByLabelText(/beschrijving/i), 'Test transaction');

    // Submit form
    await user.click(screen.getByRole('button', { name: /toevoegen/i }));

    await waitFor(() => {
      expect(screen.getByText(/voer een geldig bedrag in/i)).toBeInTheDocument();
    });
  });

  it('validates numeric amount', async () => {
    const user = userEvent.setup();
    render(
      <TransactionForm 
        categories={mockCategories}
        householdBookId={householdBookId} 
        onClose={mockOnClose} 
      />
    );

    // Fill form with non-numeric amount
    await user.type(screen.getByLabelText(/bedrag/i), 'not-a-number');
    await user.type(screen.getByLabelText(/beschrijving/i), 'Test transaction');

    // Submit form
    await user.click(screen.getByRole('button', { name: /toevoegen/i }));

    await waitFor(() => {
      expect(screen.getByText(/voer een geldig bedrag in/i)).toBeInTheDocument();
    });
  });

  it('validates required description field', async () => {
    const user = userEvent.setup();
    render(
      <TransactionForm 
        categories={mockCategories}
        householdBookId={householdBookId} 
        onClose={mockOnClose} 
      />
    );

    // Fill form without description
    await user.type(screen.getByLabelText(/bedrag/i), '50');

    // Submit form
    await user.click(screen.getByRole('button', { name: /toevoegen/i }));

    await waitFor(() => {
      expect(screen.getByText(/beschrijving is verplicht/i)).toBeInTheDocument();
    });
  });

  it('validates empty description after trimming whitespace', async () => {
    const user = userEvent.setup();
    render(
      <TransactionForm 
        categories={mockCategories}
        householdBookId={householdBookId} 
        onClose={mockOnClose} 
      />
    );

    // Fill form with whitespace-only description
    await user.type(screen.getByLabelText(/bedrag/i), '50');
    await user.type(screen.getByLabelText(/beschrijving/i), '   ');

    // Submit form
    await user.click(screen.getByRole('button', { name: /toevoegen/i }));

    await waitFor(() => {
      expect(screen.getByText(/beschrijving is verplicht/i)).toBeInTheDocument();
    });
  });

  it('trims whitespace from description field', async () => {
    const user = userEvent.setup();
    const { default: TransactionService } = await import('../services/TransactionService');
    TransactionService.createTransaction.mockResolvedValue({ id: 'new-trans-123' });

    render(
      <TransactionForm 
        categories={mockCategories}
        householdBookId={householdBookId} 
        onClose={mockOnClose} 
      />
    );

    // Fill form with whitespace in description
    await user.type(screen.getByLabelText(/bedrag/i), '50');
    await user.type(screen.getByLabelText(/beschrijving/i), '  Trimmed Description  ');

    // Submit form
    await user.click(screen.getByRole('button', { name: /toevoegen/i }));

    await waitFor(() => {
      expect(TransactionService.createTransaction).toHaveBeenCalledWith(
        expect.objectContaining({
          description: 'Trimmed Description'
        })
      );
    });
  });

  it('creates transaction without category', async () => {
    const user = userEvent.setup();
    const { default: TransactionService } = await import('../services/TransactionService');
    TransactionService.createTransaction.mockResolvedValue({ id: 'new-trans-123' });

    render(
      <TransactionForm 
        categories={mockCategories}
        householdBookId={householdBookId} 
        onClose={mockOnClose} 
      />
    );

    // Fill form without selecting category
    await user.type(screen.getByLabelText(/bedrag/i), '50');
    await user.type(screen.getByLabelText(/beschrijving/i), 'No category transaction');

    // Submit form
    await user.click(screen.getByRole('button', { name: /toevoegen/i }));

    await waitFor(() => {
      expect(TransactionService.createTransaction).toHaveBeenCalledWith(
        expect.objectContaining({
          categoryId: null
        })
      );
    });
  });

  it('handles creation error', async () => {
    const user = userEvent.setup();
    const { default: TransactionService } = await import('../services/TransactionService');
    TransactionService.createTransaction.mockRejectedValue(new Error('Creation failed'));

    render(
      <TransactionForm 
        categories={mockCategories}
        householdBookId={householdBookId} 
        onClose={mockOnClose} 
      />
    );

    // Fill in form
    await user.type(screen.getByLabelText(/bedrag/i), '50');
    await user.type(screen.getByLabelText(/beschrijving/i), 'Test transaction');

    // Submit form
    await user.click(screen.getByRole('button', { name: /toevoegen/i }));

    await waitFor(() => {
      expect(screen.getByText(/er ging iets mis bij het opslaan/i)).toBeInTheDocument();
    });
  });

  it('shows loading state during submission', async () => {
    const user = userEvent.setup();
    const { default: TransactionService } = await import('../services/TransactionService');
    
    // Create a promise that we can control
    let resolveCreation;
    const creationPromise = new Promise((resolve) => {
      resolveCreation = resolve;
    });
    TransactionService.createTransaction.mockReturnValue(creationPromise);

    render(
      <TransactionForm 
        categories={mockCategories}
        householdBookId={householdBookId} 
        onClose={mockOnClose} 
      />
    );

    // Fill in form
    await user.type(screen.getByLabelText(/bedrag/i), '50');
    await user.type(screen.getByLabelText(/beschrijving/i), 'Test transaction');

    // Submit form
    await user.click(screen.getByRole('button', { name: /toevoegen/i }));

    // Check loading state
    expect(screen.getByText(/bezig/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /bezig/i })).toBeDisabled();
    expect(screen.getByRole('button', { name: /annuleren/i })).toBeDisabled();

    // Resolve the promise
    resolveCreation({ id: 'new-trans-123' });

    await waitFor(() => {
      expect(mockOnClose).toHaveBeenCalled();
    });
  });

  it('calls onClose when cancel button is clicked', async () => {
    const user = userEvent.setup();
    render(
      <TransactionForm 
        categories={mockCategories}
        householdBookId={householdBookId} 
        onClose={mockOnClose} 
      />
    );

    await user.click(screen.getByRole('button', { name: /annuleren/i }));

    expect(mockOnClose).toHaveBeenCalled();
  });

  it('defaults to current date', () => {
    const today = new Date().toISOString().split('T')[0];
    
    render(
      <TransactionForm 
        categories={mockCategories}
        householdBookId={householdBookId} 
        onClose={mockOnClose} 
      />
    );

    expect(screen.getByDisplayValue(today)).toBeInTheDocument();
  });

  it('defaults to expense type', () => {
    render(
      <TransactionForm 
        categories={mockCategories}
        householdBookId={householdBookId} 
        onClose={mockOnClose} 
      />
    );

    expect(screen.getByLabelText(/uitgave/i)).toBeChecked();
    expect(screen.getByLabelText(/inkomst/i)).not.toBeChecked();
  });
});
