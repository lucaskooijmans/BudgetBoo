import { describe, it, expect, vi, beforeEach } from 'vitest';
import TransactionService from '../services/TransactionService';

// Mock Firebase
vi.mock('../firebase/config', () => ({
  db: {}
}));

vi.mock('firebase/firestore', () => ({
  collection: vi.fn(),
  addDoc: vi.fn(),
  updateDoc: vi.fn(),
  deleteDoc: vi.fn(),
  doc: vi.fn(),
  query: vi.fn(),
  where: vi.fn(),
  orderBy: vi.fn(),
  onSnapshot: vi.fn()
}));

describe('TransactionService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('createTransaction', () => {
    it('should create a new transaction with correct data', async () => {
      const mockAddDoc = vi.fn().mockResolvedValue({ id: 'transaction-id' });
      const { addDoc } = await import('firebase/firestore');
      addDoc.mockImplementation(mockAddDoc);

      const transactionData = {
        amount: 25.50,
        description: 'Coffee shop',
        type: 'expense',
        householdBookId: 'book-123',
        categoryId: 'cat-456'
      };

      const result = await TransactionService.createTransaction(transactionData);

      expect(mockAddDoc).toHaveBeenCalled();
      expect(result).toEqual({
        id: 'transaction-id',
        ...transactionData
      });
    });

    it('should add timestamps when creating transaction', async () => {
      const mockAddDoc = vi.fn().mockResolvedValue({ id: 'transaction-id' });
      const { addDoc } = await import('firebase/firestore');
      addDoc.mockImplementation(mockAddDoc);

      const transactionData = {
        amount: 100,
        description: 'Test transaction',
        type: 'income',
        householdBookId: 'book-123'
      };

      await TransactionService.createTransaction(transactionData);

      const callArgs = mockAddDoc.mock.calls[0][1];
      expect(callArgs).toHaveProperty('createdAt');
      expect(callArgs).toHaveProperty('date');
      expect(callArgs.createdAt).toBeInstanceOf(Date);
    });

    it('should use provided date or default to current date', async () => {
      const mockAddDoc = vi.fn().mockResolvedValue({ id: 'transaction-id' });
      const { addDoc } = await import('firebase/firestore');
      addDoc.mockImplementation(mockAddDoc);

      const customDate = new Date('2023-12-25');
      const transactionData = {
        amount: 50,
        description: 'Christmas gift',
        type: 'expense',
        householdBookId: 'book-123',
        date: customDate
      };

      await TransactionService.createTransaction(transactionData);

      const callArgs = mockAddDoc.mock.calls[0][1];
      expect(callArgs.date).toBe(customDate);
    });
  });

  describe('updateTransaction', () => {
    it('should update a transaction with correct data', async () => {
      const mockUpdateDoc = vi.fn().mockResolvedValue();
      const { updateDoc } = await import('firebase/firestore');
      updateDoc.mockImplementation(mockUpdateDoc);

      const transactionData = {
        amount: 75.25,
        description: 'Updated description',
        type: 'expense'
      };

      const result = await TransactionService.updateTransaction('transaction-id', transactionData);

      expect(mockUpdateDoc).toHaveBeenCalled();
      expect(result).toEqual({
        id: 'transaction-id',
        ...transactionData
      });
    });

    it('should add updatedAt timestamp', async () => {
      const mockUpdateDoc = vi.fn().mockResolvedValue();
      const { updateDoc } = await import('firebase/firestore');
      updateDoc.mockImplementation(mockUpdateDoc);

      await TransactionService.updateTransaction('transaction-id', { amount: 100 });

      const callArgs = mockUpdateDoc.mock.calls[0][1];
      expect(callArgs).toHaveProperty('updatedAt');
      expect(callArgs.updatedAt).toBeInstanceOf(Date);
    });
  });

  describe('deleteTransaction', () => {
    it('should delete a transaction', async () => {
      const mockDeleteDoc = vi.fn().mockResolvedValue();
      const { deleteDoc } = await import('firebase/firestore');
      deleteDoc.mockImplementation(mockDeleteDoc);

      await TransactionService.deleteTransaction('transaction-id');

      expect(mockDeleteDoc).toHaveBeenCalled();
    });
  });

  describe('subscribeToTransactions', () => {
    it('should set up subscription with correct query', async () => {
      const mockOnSnapshot = vi.fn();
      const mockQuery = vi.fn();
      const mockWhere = vi.fn();
      const mockOrderBy = vi.fn();
      
      const { onSnapshot, query, where, orderBy } = await import('firebase/firestore');
      onSnapshot.mockImplementation(mockOnSnapshot);
      query.mockImplementation(mockQuery);
      where.mockImplementation(mockWhere);
      orderBy.mockImplementation(mockOrderBy);

      const callback = vi.fn();
      TransactionService.subscribeToTransactions('book-123', callback);

      expect(mockWhere).toHaveBeenCalledWith('householdBookId', '==', 'book-123');
      expect(mockOrderBy).toHaveBeenCalledWith('date', 'desc');
      expect(mockOnSnapshot).toHaveBeenCalled();
    });
  });
});
