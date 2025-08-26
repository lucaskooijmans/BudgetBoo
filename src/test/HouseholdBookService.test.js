import { describe, it, expect, vi, beforeEach } from 'vitest';
import HouseholdBookService from '../services/HouseholdBookService';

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

describe('HouseholdBookService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('createBook', () => {
    it('should create a new household book with correct data', async () => {
      const mockAddDoc = vi.fn().mockResolvedValue({ id: 'test-id' });
      const { addDoc } = await import('firebase/firestore');
      addDoc.mockImplementation(mockAddDoc);

      const bookData = {
        name: 'Test Book',
        description: 'Test Description',
        ownerId: 'user-123'
      };

      const result = await HouseholdBookService.createBook(bookData);

      expect(mockAddDoc).toHaveBeenCalled();
      expect(result).toEqual({
        id: 'test-id',
        ...bookData
      });
    });

    it('should add timestamp and archived flag', async () => {
      const mockAddDoc = vi.fn().mockResolvedValue({ id: 'test-id' });
      const { addDoc } = await import('firebase/firestore');
      addDoc.mockImplementation(mockAddDoc);

      const bookData = {
        name: 'Test Book',
        ownerId: 'user-123'
      };

      await HouseholdBookService.createBook(bookData);

      const callArgs = mockAddDoc.mock.calls[0][1];
      expect(callArgs).toHaveProperty('createdAt');
      expect(callArgs).toHaveProperty('archived', false);
      expect(callArgs.createdAt).toBeInstanceOf(Date);
    });
  });

  describe('updateBook', () => {
    it('should update a household book with correct data', async () => {
      const mockUpdateDoc = vi.fn().mockResolvedValue();
      const { updateDoc } = await import('firebase/firestore');
      updateDoc.mockImplementation(mockUpdateDoc);

      const bookData = {
        name: 'Updated Book',
        description: 'Updated Description'
      };

      const result = await HouseholdBookService.updateBook('test-id', bookData);

      expect(mockUpdateDoc).toHaveBeenCalled();
      expect(result).toEqual({
        id: 'test-id',
        ...bookData
      });
    });

    it('should add updatedAt timestamp', async () => {
      const mockUpdateDoc = vi.fn().mockResolvedValue();
      const { updateDoc } = await import('firebase/firestore');
      updateDoc.mockImplementation(mockUpdateDoc);

      await HouseholdBookService.updateBook('test-id', { name: 'Test' });

      const callArgs = mockUpdateDoc.mock.calls[0][1];
      expect(callArgs).toHaveProperty('updatedAt');
      expect(callArgs.updatedAt).toBeInstanceOf(Date);
    });
  });

  describe('archiveBook', () => {
    it('should archive a household book', async () => {
      const mockUpdateDoc = vi.fn().mockResolvedValue();
      const { updateDoc } = await import('firebase/firestore');
      updateDoc.mockImplementation(mockUpdateDoc);

      await HouseholdBookService.archiveBook('test-id');

      expect(mockUpdateDoc).toHaveBeenCalled();
      const callArgs = mockUpdateDoc.mock.calls[0][1];
      expect(callArgs).toHaveProperty('archived', true);
      expect(callArgs).toHaveProperty('archivedAt');
      expect(callArgs.archivedAt).toBeInstanceOf(Date);
    });
  });

  describe('unarchiveBook', () => {
    it('should unarchive a household book', async () => {
      const mockUpdateDoc = vi.fn().mockResolvedValue();
      const { updateDoc } = await import('firebase/firestore');
      updateDoc.mockImplementation(mockUpdateDoc);

      await HouseholdBookService.unarchiveBook('test-id');

      expect(mockUpdateDoc).toHaveBeenCalled();
      const callArgs = mockUpdateDoc.mock.calls[0][1];
      expect(callArgs).toHaveProperty('archived', false);
      expect(callArgs).toHaveProperty('unarchivedAt');
      expect(callArgs.unarchivedAt).toBeInstanceOf(Date);
    });
  });
});
