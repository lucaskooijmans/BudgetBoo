import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import HouseholdBookForm from '../components/HouseholdBooks/HouseholdBookForm';
import { AuthProvider } from '../contexts/AuthContext';

// Mock HouseholdBookService
vi.mock('../services/HouseholdBookService', () => ({
  default: {
    createBook: vi.fn(),
    updateBook: vi.fn(),
  }
}));

// Mock AuthService
vi.mock('../services/AuthService', () => ({
  default: {
    onAuthStateChanged: vi.fn((callback) => {
      callback({ uid: 'user-123', email: 'test@test.com' });
      return vi.fn();
    }),
    signIn: vi.fn(),
    signUp: vi.fn(),
    signOut: vi.fn(),
    getCurrentUser: vi.fn(() => ({ uid: 'user-123', email: 'test@test.com' }))
  }
}));

const renderWithAuth = (component) => {
  return render(
    <AuthProvider>
      {component}
    </AuthProvider>
  );
};

describe('HouseholdBookForm', () => {
  const mockOnClose = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders form for creating new household book', () => {
    renderWithAuth(<HouseholdBookForm onClose={mockOnClose} />);
    
    expect(screen.getByLabelText(/naam/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/beschrijving/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /aanmaken/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /annuleren/i })).toBeInTheDocument();
  });

  it('renders form for editing existing household book', () => {
    const existingBook = {
      id: 'book-123',
      name: 'Existing Book',
      description: 'Existing Description'
    };

    renderWithAuth(<HouseholdBookForm book={existingBook} onClose={mockOnClose} />);
    
    expect(screen.getByDisplayValue('Existing Book')).toBeInTheDocument();
    expect(screen.getByDisplayValue('Existing Description')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /bijwerken/i })).toBeInTheDocument();
  });

  it('successfully creates new household book', async () => {
    const user = userEvent.setup();
    const { default: HouseholdBookService } = await import('../services/HouseholdBookService');
    HouseholdBookService.createBook.mockResolvedValue({ id: 'new-book-123' });

    renderWithAuth(<HouseholdBookForm onClose={mockOnClose} />);

    // Fill in form
    await user.type(screen.getByLabelText(/naam/i), 'New Household Book');
    await user.type(screen.getByLabelText(/beschrijving/i), 'Test description');

    // Submit form
    await user.click(screen.getByRole('button', { name: /aanmaken/i }));

    await waitFor(() => {
      expect(HouseholdBookService.createBook).toHaveBeenCalledWith({
        name: 'New Household Book',
        description: 'Test description',
        ownerId: 'user-123'
      });
      expect(mockOnClose).toHaveBeenCalled();
    });
  });

  it('successfully updates existing household book', async () => {
    const user = userEvent.setup();
    const { default: HouseholdBookService } = await import('../services/HouseholdBookService');
    HouseholdBookService.updateBook.mockResolvedValue({ id: 'book-123' });

    const existingBook = {
      id: 'book-123',
      name: 'Old Name',
      description: 'Old Description'
    };

    renderWithAuth(<HouseholdBookForm book={existingBook} onClose={mockOnClose} />);

    // Update form
    await user.clear(screen.getByLabelText(/naam/i));
    await user.type(screen.getByLabelText(/naam/i), 'Updated Name');
    await user.clear(screen.getByLabelText(/beschrijving/i));
    await user.type(screen.getByLabelText(/beschrijving/i), 'Updated Description');

    // Submit form
    await user.click(screen.getByRole('button', { name: /bijwerken/i }));

    await waitFor(() => {
      expect(HouseholdBookService.updateBook).toHaveBeenCalledWith('book-123', {
        name: 'Updated Name',
        description: 'Updated Description',
        ownerId: 'user-123'
      });
      expect(mockOnClose).toHaveBeenCalled();
    });
  });

  it('validates required name field', async () => {
    const user = userEvent.setup();
    renderWithAuth(<HouseholdBookForm onClose={mockOnClose} />);

    // Try to submit without name
    await user.click(screen.getByRole('button', { name: /aanmaken/i }));

    await waitFor(() => {
      expect(screen.getByText(/naam is verplicht/i)).toBeInTheDocument();
    });
  });

  it('trims whitespace from input fields', async () => {
    const user = userEvent.setup();
    const { default: HouseholdBookService } = await import('../services/HouseholdBookService');
    HouseholdBookService.createBook.mockResolvedValue({ id: 'new-book-123' });

    renderWithAuth(<HouseholdBookForm onClose={mockOnClose} />);

    // Fill in form with whitespace
    await user.type(screen.getByLabelText(/naam/i), '  Trimmed Name  ');
    await user.type(screen.getByLabelText(/beschrijving/i), '  Trimmed Description  ');

    // Submit form
    await user.click(screen.getByRole('button', { name: /aanmaken/i }));

    await waitFor(() => {
      expect(HouseholdBookService.createBook).toHaveBeenCalledWith({
        name: 'Trimmed Name',
        description: 'Trimmed Description',
        ownerId: 'user-123'
      });
    });
  });

  it('handles creation error', async () => {
    const user = userEvent.setup();
    const { default: HouseholdBookService } = await import('../services/HouseholdBookService');
    HouseholdBookService.createBook.mockRejectedValue(new Error('Creation failed'));

    renderWithAuth(<HouseholdBookForm onClose={mockOnClose} />);

    // Fill in form
    await user.type(screen.getByLabelText(/naam/i), 'Test Book');

    // Submit form
    await user.click(screen.getByRole('button', { name: /aanmaken/i }));

    await waitFor(() => {
      expect(screen.getByText(/er ging iets mis bij het opslaan/i)).toBeInTheDocument();
    });
  });

  it('handles update error', async () => {
    const user = userEvent.setup();
    const { default: HouseholdBookService } = await import('../services/HouseholdBookService');
    HouseholdBookService.updateBook.mockRejectedValue(new Error('Update failed'));

    const existingBook = {
      id: 'book-123',
      name: 'Existing Book',
      description: 'Existing Description'
    };

    renderWithAuth(<HouseholdBookForm book={existingBook} onClose={mockOnClose} />);

    // Submit form
    await user.click(screen.getByRole('button', { name: /bijwerken/i }));

    await waitFor(() => {
      expect(screen.getByText(/er ging iets mis bij het opslaan/i)).toBeInTheDocument();
    });
  });

  it('shows loading state during submission', async () => {
    const user = userEvent.setup();
    const { default: HouseholdBookService } = await import('../services/HouseholdBookService');
    
    // Create a promise that we can control
    let resolveCreation;
    const creationPromise = new Promise((resolve) => {
      resolveCreation = resolve;
    });
    HouseholdBookService.createBook.mockReturnValue(creationPromise);

    renderWithAuth(<HouseholdBookForm onClose={mockOnClose} />);

    // Fill in form
    await user.type(screen.getByLabelText(/naam/i), 'Test Book');

    // Submit form
    await user.click(screen.getByRole('button', { name: /aanmaken/i }));

    // Check loading state
    expect(screen.getByText(/bezig/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /bezig/i })).toBeDisabled();
    expect(screen.getByRole('button', { name: /annuleren/i })).toBeDisabled();

    // Resolve the promise
    resolveCreation({ id: 'new-book-123' });

    await waitFor(() => {
      expect(mockOnClose).toHaveBeenCalled();
    });
  });

  it('calls onClose when cancel button is clicked', async () => {
    const user = userEvent.setup();
    renderWithAuth(<HouseholdBookForm onClose={mockOnClose} />);

    await user.click(screen.getByRole('button', { name: /annuleren/i }));

    expect(mockOnClose).toHaveBeenCalled();
  });

  it('validates empty name after trimming whitespace', async () => {
    const user = userEvent.setup();
    renderWithAuth(<HouseholdBookForm onClose={mockOnClose} />);

    // Fill in name with only whitespace
    await user.type(screen.getByLabelText(/naam/i), '   ');

    // Submit form
    await user.click(screen.getByRole('button', { name: /aanmaken/i }));

    await waitFor(() => {
      expect(screen.getByText(/naam is verplicht/i)).toBeInTheDocument();
    });
  });
});
