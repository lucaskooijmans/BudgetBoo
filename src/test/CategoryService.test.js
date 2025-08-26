import { describe, it, expect, vi, beforeEach } from 'vitest';
import CategoryService from '../services/CategoryService';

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

describe('CategoryService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('createCategory', () => {
    it('should create a new category with correct data', async () => {
      const mockAddDoc = vi.fn().mockResolvedValue({ id: 'category-id' });
      const { addDoc } = await import('firebase/firestore');
      addDoc.mockImplementation(mockAddDoc);

      const categoryData = {
        name: 'Groceries',
        budget: 500,
        householdBookId: 'book-123'
      };

      const result = await CategoryService.createCategory(categoryData);

      expect(mockAddDoc).toHaveBeenCalled();
      expect(result).toEqual({
        id: 'category-id',
        ...categoryData
      });
    });

    it('should add timestamps when creating category', async () => {
      const mockAddDoc = vi.fn().mockResolvedValue({ id: 'category-id' });
      const { addDoc } = await import('firebase/firestore');
      addDoc.mockImplementation(mockAddDoc);

      const categoryData = {
        name: 'Entertainment',
        budget: 200,
        householdBookId: 'book-123'
      };

      await CategoryService.createCategory(categoryData);

      const callArgs = mockAddDoc.mock.calls[0][1];
      expect(callArgs).toHaveProperty('createdAt');
      expect(callArgs.createdAt).toBeInstanceOf(Date);
    });
  });

  describe('updateCategory', () => {
    it('should update a category with correct data', async () => {
      const mockUpdateDoc = vi.fn().mockResolvedValue();
      const { updateDoc } = await import('firebase/firestore');
      updateDoc.mockImplementation(mockUpdateDoc);

      const categoryData = {
        name: 'Updated Category',
        budget: 600
      };

      const result = await CategoryService.updateCategory('category-id', categoryData);

      expect(mockUpdateDoc).toHaveBeenCalled();
      expect(result).toEqual({
        id: 'category-id',
        ...categoryData
      });
    });

    it('should add updatedAt timestamp', async () => {
      const mockUpdateDoc = vi.fn().mockResolvedValue();
      const { updateDoc } = await import('firebase/firestore');
      updateDoc.mockImplementation(mockUpdateDoc);

      await CategoryService.updateCategory('category-id', { name: 'Test Category' });

      const callArgs = mockUpdateDoc.mock.calls[0][1];
      expect(callArgs).toHaveProperty('updatedAt');
      expect(callArgs.updatedAt).toBeInstanceOf(Date);
    });
  });

  describe('deleteCategory', () => {
    it('should delete a category', async () => {
      const mockDeleteDoc = vi.fn().mockResolvedValue();
      const { deleteDoc, doc } = await import('firebase/firestore');
      deleteDoc.mockImplementation(mockDeleteDoc);
      doc.mockReturnValue('doc-ref');

      await CategoryService.deleteCategory('category-id');

      expect(deleteDoc).toHaveBeenCalledWith('doc-ref');
    });
  });

  describe('subscribeToCategories', () => {
    it('should set up subscription for categories', async () => {
      const mockOnSnapshot = vi.fn();
      const mockQuery = vi.fn();
      const mockWhere = vi.fn();
      const mockOrderBy = vi.fn();
      const mockCollection = vi.fn();

      const { onSnapshot, query, where, orderBy, collection } = await import('firebase/firestore');
      onSnapshot.mockImplementation(mockOnSnapshot);
      query.mockImplementation(mockQuery);
      where.mockImplementation(mockWhere);
      orderBy.mockImplementation(mockOrderBy);
      collection.mockImplementation(mockCollection);

      const callback = vi.fn();
      CategoryService.subscribeToCategories('book-123', callback);

      expect(collection).toHaveBeenCalledWith({}, 'categories');
      expect(where).toHaveBeenCalledWith('householdBookId', '==', 'book-123');
      expect(orderBy).toHaveBeenCalledWith('name', 'asc');
      expect(onSnapshot).toHaveBeenCalled();
    });
  });
});
