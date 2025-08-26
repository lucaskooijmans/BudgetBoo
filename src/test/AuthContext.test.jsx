import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AuthProvider, useAuth } from '../contexts/AuthContext';

// Mock Firebase
vi.mock('../services/AuthService', () => ({
  default: {
    onAuthStateChanged: vi.fn((callback) => {
      // Mock immediate call with null user
      callback(null);
      return vi.fn(); // Unsubscribe function
    }),
    signIn: vi.fn(),
    signUp: vi.fn(),
    signOut: vi.fn(),
    getCurrentUser: vi.fn(() => null)
  }
}));

// Test component to access auth context
function TestComponent() {
  const { user, signIn, signUp, signOut, loading } = useAuth();
  
  return (
    <div>
      <div data-testid="loading">{loading ? 'loading' : 'not-loading'}</div>
      <div data-testid="user">{user ? 'logged-in' : 'logged-out'}</div>
      <button onClick={() => signIn('test@test.com', 'password')}>
        Sign In
      </button>
      <button onClick={() => signUp('test@test.com', 'password')}>
        Sign Up
      </button>
      <button onClick={signOut}>Sign Out</button>
    </div>
  );
}

describe('AuthContext', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('provides authentication context', () => {
    render(
      <AuthProvider>
        <TestComponent />
      </AuthProvider>
    );

    expect(screen.getByTestId('loading')).toHaveTextContent('not-loading');
    expect(screen.getByTestId('user')).toHaveTextContent('logged-out');
  });

  it('calls AuthService.signIn when signIn is called', async () => {
    const { default: AuthService } = await import('../services/AuthService');
    AuthService.signIn.mockResolvedValue({ uid: 'test-uid', email: 'test@test.com' });

    render(
      <AuthProvider>
        <TestComponent />
      </AuthProvider>
    );

    const signInButton = screen.getByText('Sign In');
    fireEvent.click(signInButton);

    expect(AuthService.signIn).toHaveBeenCalledWith('test@test.com', 'password');
  });

  it('calls AuthService.signUp when signUp is called', async () => {
    const { default: AuthService } = await import('../services/AuthService');
    AuthService.signUp.mockResolvedValue({ uid: 'test-uid', email: 'test@test.com' });

    render(
      <AuthProvider>
        <TestComponent />
      </AuthProvider>
    );

    const signUpButton = screen.getByText('Sign Up');
    fireEvent.click(signUpButton);

    expect(AuthService.signUp).toHaveBeenCalledWith('test@test.com', 'password');
  });

  it('calls AuthService.signOut when signOut is called', async () => {
    const { default: AuthService } = await import('../services/AuthService');
    AuthService.signOut.mockResolvedValue();

    render(
      <AuthProvider>
        <TestComponent />
      </AuthProvider>
    );

    const signOutButton = screen.getByText('Sign Out');
    fireEvent.click(signOutButton);

    expect(AuthService.signOut).toHaveBeenCalled();
  });

  it('throws error when useAuth is used outside provider', () => {
    // Suppress console.error for this test
    const originalError = console.error;
    console.error = vi.fn();

    expect(() => {
      render(<TestComponent />);
    }).toThrow('useAuth must be used within an AuthProvider');

    console.error = originalError;
  });
});
