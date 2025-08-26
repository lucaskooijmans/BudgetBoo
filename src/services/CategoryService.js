import { 
  collection, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  doc, 
  query, 
  where, 
  orderBy,
  onSnapshot 
} from 'firebase/firestore';
import { db } from '../firebase/config';

class CategoryService {
  constructor() {
    this.collectionName = 'categories';
  }

  // Create a new category
  async createCategory(categoryData) {
    try {
      const docRef = await addDoc(collection(db, this.collectionName), {
        ...categoryData,
        createdAt: new Date()
      });
      return { id: docRef.id, ...categoryData };
    } catch (error) {
      console.error('Error creating category:', error);
      throw error;
    }
  }

  // Update a category
  async updateCategory(id, categoryData) {
    try {
      const categoryRef = doc(db, this.collectionName, id);
      await updateDoc(categoryRef, {
        ...categoryData,
        updatedAt: new Date()
      });
      return { id, ...categoryData };
    } catch (error) {
      console.error('Error updating category:', error);
      throw error;
    }
  }

  // Delete a category
  async deleteCategory(id) {
    try {
      const categoryRef = doc(db, this.collectionName, id);
      await deleteDoc(categoryRef);
    } catch (error) {
      console.error('Error deleting category:', error);
      throw error;
    }
  }

  // Subscribe to categories for a household book
  subscribeToCategories(householdBookId, callback) {
    const q = query(
      collection(db, this.collectionName),
      where('householdBookId', '==', householdBookId),
      orderBy('name', 'asc')
    );

    return onSnapshot(q, (querySnapshot) => {
      const categories = [];
      querySnapshot.forEach((doc) => {
        const data = doc.data();
        categories.push({ 
          id: doc.id, 
          ...data,
          endDate: data.endDate?.toDate ? data.endDate.toDate() : data.endDate
        });
      });
      callback(categories);
    });
  }
}

export default new CategoryService();
