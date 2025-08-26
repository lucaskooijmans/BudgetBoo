import { 
  collection, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  doc, 
  getDocs, 
  query, 
  where, 
  orderBy,
  onSnapshot 
} from 'firebase/firestore';
import { db } from '../firebase/config';

class HouseholdBookService {
  constructor() {
    this.collectionName = 'householdBooks';
  }

  // Create a new household book
  async createBook(bookData) {
    try {
      console.log('Creating book with data:', bookData);
      const dataToSave = {
        ...bookData,
        createdAt: new Date(),
        archived: false
      };
      console.log('Final data to save:', dataToSave);
      
      const docRef = await addDoc(collection(db, this.collectionName), dataToSave);
      console.log('Book created successfully with ID:', docRef.id);
      return { id: docRef.id, ...bookData };
    } catch (error) {
      console.error('Error creating household book:', error);
      console.error('Error code:', error.code);
      console.error('Error message:', error.message);
      throw error;
    }
  }

  // Update a household book
  async updateBook(id, bookData) {
    try {
      const bookRef = doc(db, this.collectionName, id);
      await updateDoc(bookRef, {
        ...bookData,
        updatedAt: new Date()
      });
      return { id, ...bookData };
    } catch (error) {
      console.error('Error updating household book:', error);
      throw error;
    }
  }

  // Archive a household book
  async archiveBook(id) {
    try {
      const bookRef = doc(db, this.collectionName, id);
      await updateDoc(bookRef, {
        archived: true,
        archivedAt: new Date()
      });
    } catch (error) {
      console.error('Error archiving household book:', error);
      throw error;
    }
  }

  // Unarchive a household book
  async unarchiveBook(id) {
    try {
      const bookRef = doc(db, this.collectionName, id);
      await updateDoc(bookRef, {
        archived: false,
        unarchivedAt: new Date()
      });
    } catch (error) {
      console.error('Error unarchiving household book:', error);
      throw error;
    }
  }

  // Get all active household books for a user
  subscribeToActiveBooks(ownerId, callback) {
    console.log('Creating subscription for ownerId:', ownerId);
    
    const q = query(
      collection(db, this.collectionName),
      where('ownerId', '==', ownerId),
      where('archived', '==', false),
      orderBy('createdAt', 'desc')
    );

    console.log('Query created, setting up onSnapshot listener');

    return onSnapshot(q, 
      (querySnapshot) => {
        console.log('onSnapshot callback triggered, docs count:', querySnapshot.size);
        const books = [];
        querySnapshot.forEach((doc) => {
          books.push({ id: doc.id, ...doc.data() });
        });
        console.log('Processed books:', books);
        callback(books);
      },
      (error) => {
        console.error('Error in onSnapshot:', error);
        console.error('Error code:', error.code);
        console.error('Error message:', error.message);
        // Call callback with empty array to stop loading state
        callback([]);
      }
    );
  }

  // Get all archived household books for a user
  subscribeToArchivedBooks(ownerId, callback) {
    const q = query(
      collection(db, this.collectionName),
      where('ownerId', '==', ownerId),
      where('archived', '==', true),
      orderBy('archivedAt', 'desc')
    );

    return onSnapshot(q, (querySnapshot) => {
      const books = [];
      querySnapshot.forEach((doc) => {
        books.push({ id: doc.id, ...doc.data() });
      });
      callback(books);
    });
  }
}

export default new HouseholdBookService();
