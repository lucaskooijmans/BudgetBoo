import { describe, it, expect, vi, beforeEach } from 'vitest';

// Mock Firebase Auth completely
const mockSignInWithEmailAndPassword = vi.fn();
const mockCreateUserWithEmailAndPassword = vi.fn();
const mockSignOut = vi.fn();
const mockOnAuthStateChanged = vi.fn();

vi.mock('../firebase/config', () => ({
  auth: {
    currentUser: null
  }
}));

vi.mock('firebase/auth', () => ({
  signInWithEmailAndPassword: mockSignInWithEmailAndPassword,
  createUserWithEmailAndPassword: mockCreateUserWithEmailAndPassword,
  signOut: mockSignOut,
  onAuthStateChanged: mockOnAuthStateChanged
}));

describe('AuthService', () => {
  beforeEach(async () => {
    vi.clearAllMocks();
  });

  describe('signIn', () => {
    it('should sign in user with email and password', async () => {
      const mockUser = { uid: 'user-123', email: 'test@test.com' };
      mockSignInWithEmailAndPassword.mockResolvedValue({ user: mockUser });

      // Import dynamically to ensure mocks are applied
      const AuthService = (await import('../services/AuthService')).default;
      const result = await AuthService.signIn('test@test.com', 'password123');

      expect(mockSignInWithEmailAndPassword).toHaveBeenCalled();
      expect(result).toEqual(mockUser);
    });

    it('should handle sign in errors', async () => {
      const mockError = new Error('Invalid credentials');
      mockSignInWithEmailAndPassword.mockRejectedValue(mockError);

      const AuthService = (await import('../services/AuthService')).default;
      await expect(AuthService.signIn('test@test.com', 'wrongpassword')).rejects.toThrow('Invalid credentials');
    });
  });

  describe('signUp', () => {
    it('should create new user account', async () => {
      const mockUser = { uid: 'user-456', email: 'newuser@test.com' };
      mockCreateUserWithEmailAndPassword.mockResolvedValue({ user: mockUser });

      const AuthService = (await import('../services/AuthService')).default;
      const result = await AuthService.signUp('newuser@test.com', 'password123');

      expect(mockCreateUserWithEmailAndPassword).toHaveBeenCalled();
      expect(result).toEqual(mockUser);
    });

    it('should handle sign up errors', async () => {
      const mockError = new Error('Email already in use');
      mockCreateUserWithEmailAndPassword.mockRejectedValue(mockError);

      const AuthService = (await import('../services/AuthService')).default;
      await expect(AuthService.signUp('existing@test.com', 'password123')).rejects.toThrow('Email already in use');
    });
  });

  describe('signOut', () => {
    it('should sign out current user', async () => {
      mockSignOut.mockResolvedValue();

      const AuthService = (await import('../services/AuthService')).default;
      await AuthService.signOut();

      expect(mockSignOut).toHaveBeenCalled();
    });

    it('should handle sign out errors', async () => {
      const mockError = new Error('Sign out failed');
      mockSignOut.mockRejectedValue(mockError);

      const AuthService = (await import('../services/AuthService')).default;
      await expect(AuthService.signOut()).rejects.toThrow('Sign out failed');
    });
  });

  describe('onAuthStateChanged', () => {
    it('should set up auth state listener', async () => {
      const mockCallback = vi.fn();
      mockOnAuthStateChanged.mockReturnValue(() => {});

      const AuthService = (await import('../services/AuthService')).default;
      const unsubscribe = AuthService.onAuthStateChanged(mockCallback);

      expect(mockOnAuthStateChanged).toHaveBeenCalled();
      expect(typeof unsubscribe).toBe('function');
    });
  });
});
