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

class TransactionService {
  constructor() {
    this.collectionName = 'transactions';
  }

  // Create a new transaction (expense or income)
  async createTransaction(transactionData) {
    try {
      const docRef = await addDoc(collection(db, this.collectionName), {
        ...transactionData,
        createdAt: new Date(),
        date: transactionData.date || new Date()
      });
      return { id: docRef.id, ...transactionData };
    } catch (error) {
      console.error('Error creating transaction:', error);
      throw error;
    }
  }

  // Update a transaction
  async updateTransaction(id, transactionData) {
    try {
      const transactionRef = doc(db, this.collectionName, id);
      await updateDoc(transactionRef, {
        ...transactionData,
        updatedAt: new Date()
      });
      return { id, ...transactionData };
    } catch (error) {
      console.error('Error updating transaction:', error);
      throw error;
    }
  }

  // Delete a transaction
  async deleteTransaction(id) {
    try {
      const transactionRef = doc(db, this.collectionName, id);
      await deleteDoc(transactionRef);
    } catch (error) {
      console.error('Error deleting transaction:', error);
      throw error;
    }
  }

  // Subscribe to transactions for a household book
  subscribeToTransactions(householdBookId, callback) {
    const q = query(
      collection(db, this.collectionName),
      where('householdBookId', '==', householdBookId),
      orderBy('date', 'desc')
    );

    return onSnapshot(q, (querySnapshot) => {
      const transactions = [];
      querySnapshot.forEach((doc) => {
        const data = doc.data();
        transactions.push({ 
          id: doc.id, 
          ...data,
          date: data.date?.toDate ? data.date.toDate() : new Date(data.date)
        });
      });
      callback(transactions);
    });
  }

  // Subscribe to transactions for a specific month
  subscribeToMonthlyTransactions(householdBookId, year, month, callback) {
    const startDate = new Date(year, month - 1, 1);
    const endDate = new Date(year, month, 0);

    const q = query(
      collection(db, this.collectionName),
      where('householdBookId', '==', householdBookId),
      where('date', '>=', startDate),
      where('date', '<=', endDate),
      orderBy('date', 'desc')
    );

    return onSnapshot(q, (querySnapshot) => {
      const transactions = [];
      querySnapshot.forEach((doc) => {
        const data = doc.data();
        transactions.push({ 
          id: doc.id, 
          ...data,
          date: data.date?.toDate ? data.date.toDate() : new Date(data.date)
        });
      });
      callback(transactions);
    });
  }
}

export default new TransactionService();
