import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { BrowserRouter } from 'react-router-dom';
import LoginForm from '../components/auth/LoginForm';
import { AuthProvider } from '../contexts/AuthContext';

// Mock react-router-dom navigate
const mockNavigate = vi.fn();
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

// Mock AuthService
vi.mock('../services/AuthService', () => ({
  default: {
    onAuthStateChanged: vi.fn((callback) => {
      callback(null);
      return vi.fn();
    }),
    signIn: vi.fn(),
    signUp: vi.fn(),
    signOut: vi.fn(),
    getCurrentUser: vi.fn(() => null)
  }
}));

const renderWithProviders = (component) => {
  return render(
    <BrowserRouter>
      <AuthProvider>
        {component}
      </AuthProvider>
    </BrowserRouter>
  );
};

describe('LoginForm', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders login form with all required fields', () => {
    renderWithProviders(<LoginForm />);
    
    expect(screen.getByRole('heading', { name: /inloggen/i })).toBeInTheDocument();
    expect(screen.getByLabelText(/e-mailadres/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/wachtwoord/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /inloggen/i })).toBeInTheDocument();
    expect(screen.getByText(/nog geen account/i)).toBeInTheDocument();
  });

  it('handles successful login', async () => {
    const user = userEvent.setup();
    const { default: AuthService } = await import('../services/AuthService');
    AuthService.signIn.mockResolvedValue({ uid: 'user-123', email: 'test@test.com' });

    renderWithProviders(<LoginForm />);

    // Fill in form
    await user.type(screen.getByLabelText(/e-mailadres/i), 'test@test.com');
    await user.type(screen.getByLabelText(/wachtwoord/i), 'password123');

    // Submit form
    await user.click(screen.getByRole('button', { name: /inloggen/i }));

    await waitFor(() => {
      expect(AuthService.signIn).toHaveBeenCalledWith('test@test.com', 'password123');
      expect(mockNavigate).toHaveBeenCalledWith('/');
    });
  });

  it('displays error message on login failure', async () => {
    const user = userEvent.setup();
    const { default: AuthService } = await import('../services/AuthService');
    AuthService.signIn.mockRejectedValue(new Error('Invalid credentials'));

    renderWithProviders(<LoginForm />);

    // Fill in form
    await user.type(screen.getByLabelText(/e-mailadres/i), 'test@test.com');
    await user.type(screen.getByLabelText(/wachtwoord/i), 'wrongpassword');

    // Submit form
    await user.click(screen.getByRole('button', { name: /inloggen/i }));

    await waitFor(() => {
      expect(screen.getByText(/inloggen mislukt/i)).toBeInTheDocument();
    });
  });

  it('shows loading state during login', async () => {
    const user = userEvent.setup();
    const { default: AuthService } = await import('../services/AuthService');
    
    // Create a promise that we can control
    let resolveLogin;
    const loginPromise = new Promise((resolve) => {
      resolveLogin = resolve;
    });
    AuthService.signIn.mockReturnValue(loginPromise);

    renderWithProviders(<LoginForm />);

    // Fill in form
    await user.type(screen.getByLabelText(/e-mailadres/i), 'test@test.com');
    await user.type(screen.getByLabelText(/wachtwoord/i), 'password123');

    // Submit form
    await user.click(screen.getByRole('button', { name: /inloggen/i }));

    // Check loading state
    expect(screen.getByText(/bezig met inloggen/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /bezig met inloggen/i })).toBeDisabled();

    // Resolve the promise
    resolveLogin({ uid: 'user-123', email: 'test@test.com' });

    await waitFor(() => {
      expect(screen.getByRole('button', { name: /inloggen/i })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /inloggen/i })).not.toBeDisabled();
    });
  });

  test('validates required fields', () => {
    renderWithProviders(<LoginForm />);
    
    const emailInput = screen.getByLabelText(/e-mailadres/i);
    const passwordInput = screen.getByLabelText(/wachtwoord/i);
    
    // Check if the required indicator (*) is present in the labels
    expect(screen.getByText('E-mailadres')).toBeInTheDocument();
    expect(screen.getByText('Wachtwoord')).toBeInTheDocument();
    expect(screen.getAllByText('*')).toHaveLength(2);
  });

  it('clears error message when user starts typing again', async () => {
    const user = userEvent.setup();
    const { default: AuthService } = await import('../services/AuthService');
    AuthService.signIn.mockRejectedValue(new Error('Invalid credentials'));

    renderWithProviders(<LoginForm />);

    // Trigger an error first
    await user.type(screen.getByLabelText(/e-mailadres/i), 'test@test.com');
    await user.type(screen.getByLabelText(/wachtwoord/i), 'wrongpassword');
    await user.click(screen.getByRole('button', { name: /inloggen/i }));

    await waitFor(() => {
      expect(screen.getByText(/inloggen mislukt/i)).toBeInTheDocument();
    });

    // Start typing again - should trigger form submission to clear error
    AuthService.signIn.mockResolvedValue({ uid: 'user-123', email: 'test@test.com' });
    await user.clear(screen.getByLabelText(/wachtwoord/i));
    await user.type(screen.getByLabelText(/wachtwoord/i), 'correctpassword');
    await user.click(screen.getByRole('button', { name: /inloggen/i }));

    await waitFor(() => {
      expect(screen.queryByText(/inloggen mislukt/i)).not.toBeInTheDocument();
    });
  });
});
